# Changelog

## 0.1.0 (2026-12-20)

First release.

- `expo-config-fixes/advance-line-breaks`: a default TextView style that breaks lines on glyph advances on Android 15 and later.
- `expo-config-fixes/picture-in-picture`: picture-in-picture on the main activity, with size and layout changes handled in place.
- `expo-config-fixes/mlkit-dependencies`: one ML Kit model list that replaces the ones libraries declare.
- `expo-config-fixes/without-permissions`: permissions removed from the merged manifest, always or when an environment variable matches.
- Each plugin's change is a pure function on the parsed file, exported for your own plugins.
