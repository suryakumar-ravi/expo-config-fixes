# Changelog

## 1.0.0 (2026-12-20)

The API is now stable: from here on, breaking changes only come with a new major version.

- Tested on the config plugin helpers of Expo SDK 52, 57 and 58 (`npm run test:sdks`), and checked against `npx expo prebuild` output on SDK 57.
- Every options type is documented. The plugins are idempotent and need no run-once guard.
- The README starts from the problems each plugin solves, with the error text and symptoms to search for.
- `package.json` links to the repository and issue tracker.

### Breaking changes from 0.1

- Needs Node 20 or later (Node 18 is past its end of life). Tested on Node 20, 22 and 24.
- `withMlkitDependencies.checkModels`, `withoutPermissions.checkPermissions`, `withoutPermissions.envMatches` and `withoutPermissions.fullName` are no longer exported. They only checked options; pass the options to the plugin or to its `apply…`/`removePermissions` function, which check them the same way. App configs need no change.

## 0.1.0 (2026-12-20)

First release.

- `expo-config-fixes/advance-line-breaks`: a default TextView style that breaks lines on glyph advances on Android 15 and later.
- `expo-config-fixes/picture-in-picture`: picture-in-picture on the main activity, with size and layout changes handled in place.
- `expo-config-fixes/mlkit-dependencies`: one ML Kit model list that replaces the ones libraries declare.
- `expo-config-fixes/without-permissions`: permissions removed from the merged manifest, always or when an environment variable matches.
- Each plugin's change is a pure function on the parsed file, exported for your own plugins.
