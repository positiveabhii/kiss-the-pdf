/**
 * Bundled .gitignore templates, written for this tool (patterns follow the
 * conventions of each ecosystem's own tooling). Blank lines separate blocks;
 * a block's leading comment describes the patterns under it.
 */

export type GitignoreGroup = "Language" | "Framework" | "Platform" | "Editor" | "Tooling";

export type GitignoreTemplate = { id: string; name: string; group: GitignoreGroup; description: string; aliases?: string[]; body: string };

export const GITIGNORE_TEMPLATES: GitignoreTemplate[] = [
  {
    id: "node",
    name: "Node",
    description: "npm, Yarn and pnpm installs, logs, coverage and build output.",
    group: "Language",
    aliases: ["javascript", "npm", "yarn", "pnpm", "typescript"],
    body: `# Dependencies
node_modules/
jspm_packages/
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/sdks
!.yarn/versions

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage and test output
coverage/
.nyc_output/
*.lcov

# Build output
dist/
build/
*.tsbuildinfo

# Caches
.npm/
.eslintcache
.stylelintcache
.cache/
.parcel-cache/
.turbo/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "python",
    name: "Python",
    description: "Virtualenvs, bytecode, packaging and test caches.",
    group: "Language",
    aliases: ["pip", "poetry", "jupyter", "conda"],
    body: `# Byte-compiled files
__pycache__/
*.py[cod]
*$py.class

# C extensions
*.so

# Packaging
build/
dist/
eggs/
.eggs/
*.egg-info/
*.egg
wheels/
pip-wheel-metadata/
MANIFEST

# Virtual environments
.venv/
venv/
env/
ENV/
.python-version

# Test and coverage
.pytest_cache/
.tox/
.nox/
.coverage
.coverage.*
htmlcov/
coverage.xml
.hypothesis/

# Type checkers and linters
.mypy_cache/
.pyre/
.pytype/
.ruff_cache/

# Jupyter
.ipynb_checkpoints/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "java",
    name: "Java",
    description: "Compiled classes, Maven target and Gradle build folders.",
    group: "Language",
    aliases: ["maven", "gradle", "jvm"],
    body: `# Compiled classes
*.class

# Packages
*.jar
*.war
*.ear
*.nar
!gradle/wrapper/gradle-wrapper.jar

# Logs and crash files
*.log
hs_err_pid*
replay_pid*

# Maven
target/
pom.xml.tag
pom.xml.releaseBackup
pom.xml.versionsBackup
release.properties

# Gradle
.gradle/
build/
!**/src/main/**/build/
!**/src/test/**/build/`,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    description: "Kotlin and Gradle build output for JVM projects.",
    group: "Language",
    body: `# Compiled classes
*.class

# Packages
*.jar
*.war
!gradle/wrapper/gradle-wrapper.jar

# Kotlin
.kotlin/
*.kotlin_module

# Gradle
.gradle/
build/

# Logs
*.log
hs_err_pid*`,
  },
  {
    id: "go",
    name: "Go",
    description: "Binaries, test output and the vendor folder for Go modules.",
    group: "Language",
    aliases: ["golang"],
    body: `# Binaries
*.exe
*.exe~
*.dll
*.so
*.dylib
bin/

# Test binaries and coverage
*.test
*.out
coverage.txt

# Dependency directory (if you vendor, remove this line)
vendor/

# Workspace file
go.work
go.work.sum

# Environment files
.env`,
  },
  {
    id: "rust",
    name: "Rust",
    description: "Cargo target directory and backup files.",
    group: "Language",
    aliases: ["cargo"],
    body: `# Build output
target/
debug/

# Backup files from rustfmt
**/*.rs.bk

# Debug symbols
*.pdb

# Libraries: Cargo.lock is usually not committed (keep it for binaries)
# Cargo.lock`,
  },
  {
    id: "c-cpp",
    name: "C / C++",
    description: "Object files, libraries and CMake build trees.",
    group: "Language",
    aliases: ["c", "cpp", "c++", "cmake"],
    body: `# Object files
*.o
*.ko
*.obj
*.elf

# Precompiled headers
*.gch
*.pch

# Libraries
*.lib
*.a
*.la
*.lo
*.dll
*.so
*.so.*
*.dylib

# Executables
*.exe
*.out
*.app

# Debug files
*.dSYM/
*.su
*.idb
*.pdb

# CMake
CMakeFiles/
CMakeCache.txt
cmake_install.cmake
CMakeUserPresets.json
build/
cmake-build-*/

# Dependency files
*.d`,
  },
  {
    id: "dotnet",
    name: ".NET / C#",
    description: "bin, obj, NuGet packages and Visual Studio user files.",
    group: "Language",
    aliases: ["csharp", "c#", "visual studio", "asp.net", "dotnet"],
    body: `# Build output
[Bb]in/
[Oo]bj/
[Dd]ebug/
[Rr]elease/
x64/
x86/
[Ll]og/
[Ll]ogs/

# User-specific files
*.user
*.suo
*.userosscache
*.sln.docstates

# Visual Studio
.vs/
*.vspscc
*.vssscc
_ReSharper*/
*.DotSettings.user

# NuGet
*.nupkg
*.snupkg
packages/
!**/packages/build/
project.lock.json
project.fragment.lock.json

# Test results
TestResults/
[Tt]est[Rr]esult*/
*.trx
coverage*.json
coverage*.xml

# Publish output
publish/
*.pubxml
*.publishproj

# Secrets
appsettings.*.local.json`,
  },
  {
    id: "ruby",
    name: "Ruby",
    description: "Bundler, gems, logs and Rails tmp folders.",
    group: "Language",
    aliases: ["rails", "bundler"],
    body: `# Gems and bundler
*.gem
.bundle/
vendor/bundle/
.ruby-version
.ruby-gemset

# Rails
log/*
!log/.keep
tmp/*
!tmp/.keep
storage/*
!storage/.keep
public/assets/
public/packs/
config/master.key
config/credentials/*.key

# Test and coverage
coverage/
spec/reports/
.rspec_status

# Documentation
.yardoc/
_yardoc/
doc/
rdoc/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "php",
    name: "PHP / Laravel",
    description: "Composer vendor, Laravel storage and cache files.",
    group: "Language",
    aliases: ["laravel", "composer", "symfony"],
    body: `# Composer
vendor/
composer.phar

# Laravel
/public/hot
/public/storage
/storage/*.key
/storage/pail
.phpunit.result.cache
.phpunit.cache/
Homestead.json
Homestead.yaml
auth.json

# Symfony
/var/
/public/bundles/

# Logs
*.log

# Environment files
.env
.env.backup
.env.production
.env.*.local`,
  },
  {
    id: "swift",
    name: "Swift",
    description: "Swift Package Manager builds plus Xcode user data.",
    group: "Language",
    aliases: ["spm", "swift package manager"],
    body: `# Swift Package Manager
.build/
.swiftpm/
Packages/
Package.resolved
*.xcodeproj

# Xcode user data
xcuserdata/
DerivedData/`,
  },
  {
    id: "dart",
    name: "Flutter / Dart",
    description: "Flutter and Dart tool caches and platform build output.",
    group: "Framework",
    aliases: ["flutter", "dart"],
    body: `# Dart and Flutter tooling
.dart_tool/
.packages
.pub-cache/
.pub/
build/
.flutter-plugins
.flutter-plugins-dependencies

# Generated files
*.g.dart
*.freezed.dart
*.mocks.dart

# Android parts of a Flutter app
android/.gradle/
android/local.properties
android/app/debug/
android/app/profile/
android/app/release/

# iOS parts of a Flutter app
ios/Pods/
ios/.symlinks/
ios/Flutter/Flutter.framework
ios/Flutter/Flutter.podspec
ios/Flutter/Generated.xcconfig
ios/Flutter/flutter_export_environment.sh

# Coverage
coverage/`,
  },
  {
    id: "nextjs",
    name: "Next.js",
    description: "Next.js .next, out and Vercel folders.",
    group: "Framework",
    aliases: ["next", "react", "vercel"],
    body: `# Dependencies
node_modules/
.pnp.*

# Next.js build output
.next/
out/
build/

# Vercel
.vercel/

# TypeScript
*.tsbuildinfo
next-env.d.ts

# Testing
coverage/

# Debug logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "vite",
    name: "React / Vite",
    description: "Vite and React build output and local env files.",
    group: "Framework",
    aliases: ["react", "vue", "svelte", "vite"],
    body: `# Dependencies
node_modules/

# Build output
dist/
dist-ssr/
*.local

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Vite cache
.vite/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "angular",
    name: "Angular",
    description: "Angular CLI dist, cache and test output.",
    group: "Framework",
    body: `# Dependencies
node_modules/

# Build output
dist/
tmp/
out-tsc/
bazel-out/

# Angular cache
.angular/cache/
.sass-cache/

# Testing
coverage/
/libpeerconnection.log
testem.log
/typings

# Logs
npm-debug.log
yarn-error.log`,
  },
  {
    id: "django",
    name: "Django",
    description: "Django media, collected static files, SQLite and local settings.",
    group: "Framework",
    body: `# Django
*.log
*.pot
local_settings.py
db.sqlite3
db.sqlite3-journal
media/
staticfiles/

# Python
__pycache__/
*.py[cod]
.venv/
venv/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "android",
    name: "Android",
    description: "Gradle, local.properties, APKs and keystores.",
    group: "Platform",
    body: `# Gradle
.gradle/
build/
local.properties

# Android Studio
.idea/
*.iml
captures/
.externalNativeBuild/
.cxx/
.navigation/

# APK and bundles
*.apk
*.aab
*.ap_
output.json

# Signing keys (never commit)
*.jks
*.keystore

# Google services (contains keys in some setups)
# google-services.json

# Logs
*.log`,
  },
  {
    id: "ios",
    name: "iOS / Xcode",
    description: "Xcode DerivedData, user data and CocoaPods.",
    group: "Platform",
    aliases: ["xcode", "cocoapods", "macos app"],
    body: `# Xcode user data
xcuserdata/
DerivedData/
*.xccheckout
*.xcscmblueprint
*.moved-aside
*.hmap
*.ipa
*.dSYM.zip
*.dSYM

# CocoaPods (remove this if you commit Pods)
Pods/

# Carthage
Carthage/Build/

# Swift Package Manager
.build/
.swiftpm/

# fastlane
fastlane/report.xml
fastlane/Preview.html
fastlane/screenshots/**/*.png
fastlane/test_output/`,
  },
  {
    id: "unity",
    name: "Unity",
    description: "Unity Library, Temp and generated project files.",
    group: "Platform",
    aliases: ["game"],
    body: `# Unity generated folders
/[Ll]ibrary/
/[Tt]emp/
/[Oo]bj/
/[Bb]uild/
/[Bb]uilds/
/[Ll]ogs/
/[Uu]ser[Ss]ettings/
/[Mm]emoryCaptures/
/[Rr]ecordings/

# Generated project files
*.csproj
*.unityproj
*.sln
*.suo
*.user
*.pidb
*.booproj
.consulo/

# Crash reports and builds
sysinfo.txt
*.apk
*.aab
*.unitypackage
crashlytics-build.properties`,
  },
  {
    id: "terraform",
    name: "Terraform",
    description: "Terraform state, plans and provider caches.",
    group: "Tooling",
    aliases: ["hcl", "opentofu"],
    body: `# Local provider and module cache
.terraform/
.terraform.lock.hcl.bak

# State files (contain secrets; keep state in a remote backend)
*.tfstate
*.tfstate.*

# Crash logs
crash.log
crash.*.log

# Variable files often contain secrets
*.tfvars
*.tfvars.json

# Local overrides
override.tf
override.tf.json
*_override.tf
*_override.tf.json

# CLI configuration
.terraformrc
terraform.rc`,
  },
  {
    id: "docker",
    name: "Docker",
    description: "Compose override files, local .docker data and env files.",
    group: "Tooling",
    body: `# Local compose overrides and data
docker-compose.override.yml
compose.override.yaml
.docker/

# Environment files
.env
.env.*
!.env.example`,
  },
  {
    id: "env",
    name: "Env files & secrets",
    description: "Keep .env files and private keys out of git.",
    group: "Tooling",
    aliases: ["dotenv", "secrets", "keys"],
    body: `# Environment files
.env
.env.*
!.env.example
!.env.sample

# Keys and certificates
*.pem
*.key
*.p12
*.pfx
id_rsa*
!*.pub

# Cloud credentials
.aws/
gcloud-service-key.json
*-service-account.json`,
  },
  {
    id: "macos",
    name: "macOS",
    description: "Finder .DS_Store, resource forks and Spotlight files.",
    group: "Platform",
    aliases: ["mac", "osx", "apple"],
    body: `# macOS system files
.DS_Store
.AppleDouble
.LSOverride
Icon?
._*

# Volume root files
.DocumentRevisions-V100
.fseventsd
.Spotlight-V100
.TemporaryItems
.Trashes
.VolumeIcon.icns
.com.apple.timemachine.donotpresent
.AppleDB
.AppleDesktop
Network Trash Folder
Temporary Items
.apdisk`,
  },
  {
    id: "windows",
    name: "Windows",
    description: "Thumbs.db, desktop.ini and shortcut files.",
    group: "Platform",
    body: `# Windows thumbnail caches
Thumbs.db
Thumbs.db:encryptable
ehthumbs.db
ehthumbs_vista.db

# Folder config
[Dd]esktop.ini

# Recycle Bin
$RECYCLE.BIN/

# Installer files
*.cab
*.msi
*.msix
*.msm
*.msp

# Shortcuts
*.lnk`,
  },
  {
    id: "linux",
    name: "Linux",
    description: "Backup files, KDE .directory, trash and NFS temp files.",
    group: "Platform",
    body: `# Editor backup files
*~

# Temporary files from closed handles
.fuse_hidden*

# KDE folder settings
.directory

# Trash folders
.Trash-*

# NFS temporary files
.nfs*`,
  },
  {
    id: "jetbrains",
    name: "JetBrains IDEs",
    description: "IntelliJ, PyCharm and WebStorm .idea user files.",
    group: "Editor",
    aliases: ["intellij", "webstorm", "pycharm", "android studio", "rider", "goland", "idea"],
    body: `# JetBrains project settings (commit shared run configs if you want them)
.idea/
*.iml
*.ipr
*.iws
out/

# Plugins
.idea_modules/
atlassian-ide-plugin.xml
com_crashlytics_export_strings.xml
crashlytics.properties
fabric.properties
.fleet/`,
  },
  {
    id: "vscode",
    name: "VS Code",
    description: "Ignores personal VS Code files, keeps shared settings and tasks.",
    group: "Editor",
    aliases: ["visual studio code", "code", "cursor"],
    body: `# VS Code: ignore personal settings, keep shared ones
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
!.vscode/*.code-snippets

# Local history
.history/

# Packaged extensions
*.vsix`,
  },
  {
    id: "vim",
    name: "Vim",
    description: "Swap, undo and session files from Vim.",
    group: "Editor",
    aliases: ["neovim", "nvim"],
    body: `# Swap files
[._]*.s[a-v][a-z]
!*.svg
[._]*.sw[a-p]
[._]s[a-rt-v][a-z]
[._]ss[a-gi-z]
[._]sw[a-p]

# Session and persistent undo
Session.vim
Sessionx.vim
.netrwhist
*~
[._]*.un~
tags`,
  },
  {
    id: "emacs",
    name: "Emacs",
    description: "Emacs backups, autosaves and lock files.",
    group: "Editor",
    body: `# Backup and auto-save files
*~
\\#*\\#
/.emacs.desktop
/.emacs.desktop.lock
*.elc
auto-save-list
tramp
.\\#*

# Project and package files
.projectile
.dir-locals-2.el
/elpa/
/eln-cache/
/server/`,
  },
  {
    id: "eclipse",
    name: "Eclipse",
    description: "Eclipse metadata, launch configs and settings.",
    group: "Editor",
    body: `# Eclipse workspace and project metadata
.metadata/
bin/
tmp/
*.tmp
*.bak
*.swp
*~.nib
local.properties
.settings/
.loadpath
.recommenders/
.classpath
.project
.factorypath
.externalToolBuilders/
*.launch`,
  },
  {
    id: "sublime",
    name: "Sublime Text",
    description: "Sublime Text workspaces and SFTP config.",
    group: "Editor",
    body: `# Sublime Text workspace and cache
*.tmlanguage.cache
*.tmPreferences.cache
*.stTheme.cache
*.sublime-workspace
sftp-config.json
sftp-config-alt*.json`,
  },
];
