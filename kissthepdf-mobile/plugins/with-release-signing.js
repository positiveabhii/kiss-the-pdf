// @ts-check
/**
 * Adds a `release` signingConfig to android/app/build.gradle and uses it for
 * release builds. The keystore and passwords never live in the repo: they are
 * read from Gradle properties, normally set in ~/.gradle/gradle.properties:
 *
 *   KISSTHEPDF_UPLOAD_STORE_FILE=/absolute/path/to/upload-keystore.jks
 *   KISSTHEPDF_UPLOAD_KEY_ALIAS=...
 *   KISSTHEPDF_UPLOAD_STORE_PASSWORD=...
 *   KISSTHEPDF_UPLOAD_KEY_PASSWORD=...
 *
 * When they are missing (other contributors, CI), release builds fall back to
 * the debug keystore so the project still builds.
 */
const { withAppBuildGradle } = require("expo/config-plugins");

const MARKER = "// kissthepdf: release signing";

const SIGNING_CONFIG = `
        ${MARKER}
        if (findProperty('KISSTHEPDF_UPLOAD_STORE_FILE')) {
            release {
                storeFile file(findProperty('KISSTHEPDF_UPLOAD_STORE_FILE'))
                storePassword findProperty('KISSTHEPDF_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('KISSTHEPDF_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('KISSTHEPDF_UPLOAD_KEY_PASSWORD')
            }
        }`;

/** @param {string} gradle */
function addReleaseSigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  // 1. Add the release signingConfig after the debug one.
  const debugBlock = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/;
  if (!debugBlock.test(gradle)) {
    throw new Error("with-release-signing: could not find signingConfigs { debug { ... } } in app/build.gradle");
  }
  gradle = gradle.replace(debugBlock, `$1${SIGNING_CONFIG}`);

  // 2. Point the release build type at it, falling back to debug signing.
  const releaseSigning = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
  if (!releaseSigning.test(gradle)) {
    throw new Error("with-release-signing: could not find the release build type's signingConfig in app/build.gradle");
  }
  return gradle.replace(
    releaseSigning,
    "$1signingConfig findProperty('KISSTHEPDF_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
  );
}

/** @type {import("expo/config-plugins").ConfigPlugin} */
const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== "groovy") {
      throw new Error("with-release-signing: expected a Groovy app/build.gradle");
    }
    cfg.modResults.contents = addReleaseSigning(cfg.modResults.contents);
    return cfg;
  });

module.exports = withReleaseSigning;
