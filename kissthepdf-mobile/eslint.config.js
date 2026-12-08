// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    // src/web is copied verbatim from kissthepdf-web (scripts/sync-from-web.mjs) and linted there.
    ignores: ["dist/*", "ios/*", "android/*", ".expo/*", "modules/*/build/*", "coverage/*", "src/web/**"],
  },
  {
    rules: {
      // Guards against HTML entity mistakes in web JSX; React Native <Text> renders apostrophes and quotes as typed.
      "react/no-unescaped-entities": "off",
    },
  },
]);
