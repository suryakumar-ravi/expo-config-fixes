import { AndroidConfig, XML } from 'expo/config-plugins';
import type { ExpoConfig } from 'expo/config';

export const MANIFEST = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.CAMERA"/>
  <application android:name=".MainApplication" android:label="@string/app_name">
    <meta-data android:name="example.setting" android:value="on"/>
    <activity android:name=".MainActivity" android:configChanges="keyboard|keyboardHidden|orientation|screenSize|uiMode" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
      </intent-filter>
    </activity>
  </application>
</manifest>`;

export const STYLES = `<resources>
  <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
    <item name="android:editTextBackground">@drawable/rn_edit_text_material</item>
  </style>
</resources>`;

export async function manifest(xml = MANIFEST): Promise<AndroidConfig.Manifest.AndroidManifest> {
  return (await XML.parseXMLAsync(xml)) as unknown as AndroidConfig.Manifest.AndroidManifest;
}

export async function styles(xml = STYLES): Promise<AndroidConfig.Resources.ResourceXML> {
  return (await XML.parseXMLAsync(xml)) as unknown as AndroidConfig.Resources.ResourceXML;
}

export function xml(obj: unknown): string {
  return XML.format(obj);
}

export function config(): ExpoConfig {
  return { name: 'example', slug: 'example' };
}

/** Runs the Android mod a plugin added, on the given file contents. */
export async function runMod<T>(cfg: ExpoConfig, mod: 'manifest' | 'styles', modResults: T): Promise<T> {
  const fn = (cfg as { mods?: { android?: Record<string, (c: unknown) => Promise<{ modResults: T }>> } }).mods?.android?.[mod];
  if (!fn) throw new Error(`no android ${mod} mod`);
  const out = await fn({
    ...cfg,
    modResults,
    modRequest: {
      platform: 'android',
      modName: mod,
      projectRoot: '/project',
      platformProjectRoot: '/project/android',
      introspect: false,
      nextMod: async (c: unknown) => c,
    },
  });
  return out.modResults;
}
