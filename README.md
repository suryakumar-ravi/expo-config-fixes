# expo-config-fixes

Small [Expo config plugins](https://docs.expo.dev/config-plugins/introduction/) for Android builds made with `npx expo prebuild` or EAS Build. Each plugin is its own entry point, so you add only the ones you need.

| Plugin | What it does |
|---|---|
| [`expo-config-fixes/advance-line-breaks`](#advance-line-breaks) | Stops the last word of a `<Text>` from dropping out of sight on Android 15 and later. |
| [`expo-config-fixes/picture-in-picture`](#picture-in-picture) | Lets the main activity enter picture-in-picture without being recreated. |
| [`expo-config-fixes/mlkit-dependencies`](#mlkit-dependencies) | Sets the ML Kit models to download, when more than one library declares them. |
| [`expo-config-fixes/without-permissions`](#without-permissions) | Removes permissions from the merged manifest, optionally only in some builds. |

## Install

```sh
npx expo install expo-config-fixes
```

Needs `expo` 52 or later. The plugins change native files, so they take effect in a development or release build, not in Expo Go. Run `npx expo prebuild --clean` (or a new EAS build) after changing them.

## Use

Add the entry points to `plugins` in `app.json`, with options where a plugin takes them:

```json
{
  "expo": {
    "plugins": [
      "expo-config-fixes/advance-line-breaks",
      "expo-config-fixes/picture-in-picture",
      ["expo-config-fixes/mlkit-dependencies", { "models": ["barcode_ui", "ocr"] }],
      ["expo-config-fixes/without-permissions", {
        "permissions": ["REQUEST_INSTALL_PACKAGES"],
        "when": { "env": "APP_STORE", "equals": "play" }
      }]
    ]
  }
}
```

In `app.config.js` or `app.config.ts` you can also import them:

```ts
import { withAdvanceLineBreaks, withoutPermissions } from 'expo-config-fixes';

export default ({ config }) =>
  withoutPermissions(withAdvanceLineBreaks(config), { permissions: ['CAMERA'] });
```

Each plugin also exposes the function that makes its change, which takes and returns the parsed file (`applyAdvanceLineBreaks`, `applyPictureInPicture`, `applyMlkitDependencies`, `removePermissions`), for use in plugins of your own. Running any plugin twice changes nothing the second time.

## advance-line-breaks

On Android 15 (API 35) and later, an app that targets API 35 or later breaks the lines of a TextView on glyph bounds. React Native measures `<Text>` on glyph advances. Where a glyph's ink reaches past its advance (emoji, some italic or decorated characters), a line that fit when measured wraps when drawn, and its last word lands below the text's box, out of sight.

The plugin adds a TextView style with `android:useBoundsForWidth="false"` (from API 35) to `styles.xml` and makes it the app theme's default `android:textViewStyle`, so lines break on advances again and drawing matches measuring.

| Option | Default | |
|---|---|---|
| `styleName` | `TextViewAdvanceLineBreaks` | Name of the style it adds. |
| `parentStyle` | `Widget.AppCompat.TextView` | Parent of that style. |
| `themeName` | `AppTheme` | The theme that gets the default TextView style. |

If your theme already sets `android:textViewStyle`, the plugin replaces it; give your own style `android:useBoundsForWidth="false"` instead and leave this plugin out. Once your React Native version sets this itself, the plugin is no longer needed.

## picture-in-picture

Sets `android:supportsPictureInPicture="true"` on the main activity and adds `screenSize`, `smallestScreenSize`, `screenLayout` and `orientation` to its `android:configChanges`, keeping the ones already there.

Going in and out of picture-in-picture changes the activity's size and layout. Unless the activity handles those changes itself, Android destroys and recreates it, which restarts the React Native screen that was showing (a video or call stops). With the changes declared as handled, the activity stays and React Native lays out again at the new size.

| Option | Default | |
|---|---|---|
| `configChanges` | the four above | Configuration changes to add instead. |

The plugin only **allows** picture-in-picture. Entering it (`enterPictureInPictureMode`, or auto-enter when the user leaves the app) is up to your native code or a library.

## mlkit-dependencies

Google Play services downloads the ML Kit models named in the application's `com.google.mlkit.vision.DEPENDENCIES` meta-data when the app is installed. When two libraries each declare that entry with their own value, the manifest merger fails the build.

The plugin writes one entry in the app's own manifest with `tools:replace="android:value"`, so it wins over the libraries' entries.

| Option | Default | |
|---|---|---|
| `models` | (required) | Model names, such as `barcode_ui`, `ocr`, `face`, `ica` or `subject_segment`. |

List **every** model the app and its libraries need: the libraries' own values are replaced, not merged. To see what each library asks for, look for `com.google.mlkit.vision.DEPENDENCIES` in its `AndroidManifest.xml`.

## without-permissions

Adds a `<uses-permission android:name="…" tools:node="remove"/>` entry for each permission, so the manifest merger leaves it out, even when a library asks for it.

| Option | Default | |
|---|---|---|
| `permissions` | (required) | Permission names. A name without a dot is an Android permission: `CAMERA` means `android.permission.CAMERA`. |
| `when` | always | `{ "env": "NAME" }` removes them only when the environment variable `NAME` is set and not empty during prebuild; add `"equals": "value"` or `"equals": ["a", "b"]` to match particular values. |

When a permission should be gone from **every** build, Expo's own `android.blockedPermissions` in the app config does the same, with no plugin. This plugin is for builds that differ, such as one for a store that forbids a permission: set the variable in that build's environment (with EAS Build, the profile's `env` in `eas.json`).

Removing a permission that a library needs makes the calls that rely on it fail at run time. Check the app still works in the builds without it.

## Animated WebP

Not included: Expo SDK 58 and later turn it on with `expo-build-properties`:

```json
["expo-build-properties", { "android": { "webpAnimated": true } }]
```

On earlier SDKs, the Android template reads `expo.webp.animated` from `gradle.properties`. A plugin of your own can set it:

```js
const { withGradleProperties } = require('expo/config-plugins');

module.exports = (config) =>
  withGradleProperties(config, (c) => {
    c.modResults = c.modResults.filter((i) => !(i.type === 'property' && i.key === 'expo.webp.animated'));
    c.modResults.push({ type: 'property', key: 'expo.webp.animated', value: 'true' });
    return c;
  });
```

## Limits

- Android only. None of the plugins changes iOS.
- They edit the files Expo's Android template makes. A project whose `android/` folder is not generated by prebuild does not run config plugins; make the same changes by hand there.
- Tested with Expo SDK 57.

## License

MIT
