import { AndroidConfig, withAndroidManifest } from 'expo/config-plugins';
import type { ExpoConfig } from 'expo/config';

type AndroidManifest = AndroidConfig.Manifest.AndroidManifest;

/**
 * Lets the main activity enter picture-in-picture.
 *
 * Going in and out of picture-in-picture changes the activity's size, smallest
 * width and layout. Unless the activity handles those changes itself, Android
 * destroys and recreates it, which restarts the React Native screen that was
 * showing (and anything it was playing). The plugin declares those changes as
 * handled, so the activity stays as it is and React Native just lays out again.
 *
 * Entering picture-in-picture is still up to the app's native code or a
 * library; this plugin only allows it.
 */
function withPictureInPicture(config: ExpoConfig, options?: withPictureInPicture.Options | void): ExpoConfig {
  const opts = options ?? {};
  return withAndroidManifest(config, (c) => {
    c.modResults = withPictureInPicture.applyPictureInPicture(c.modResults, opts);
    return c;
  });
}

namespace withPictureInPicture {
  /** Options of the picture-in-picture plugin. */
  export interface Options {
    /**
     * Configuration changes the activity handles itself, added to any it
     * already lists. Default: `CONFIG_CHANGES`.
     */
    configChanges?: string[];
  }

  /** The changes picture-in-picture causes: size, smallest width, layout and orientation. */
  export const CONFIG_CHANGES: readonly string[] = ['screenSize', 'smallestScreenSize', 'screenLayout', 'orientation'];

  /**
   * Sets `android:supportsPictureInPicture="true"` on the main activity of a
   * parsed manifest and adds the given changes to its `android:configChanges`,
   * keeping the ones already there. Running it again changes nothing.
   */
  export function applyPictureInPicture(manifest: AndroidManifest, options: Options = {}): AndroidManifest {
    const changes = options.configChanges ?? CONFIG_CHANGES;
    for (const change of changes) {
      if (!/^[A-Za-z]+$/.test(change)) throw new Error(`withPictureInPicture: "${change}" is not a configuration change`);
    }
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(manifest);
    main.$['android:supportsPictureInPicture'] = 'true';
    const have = (main.$['android:configChanges'] ?? '').split('|').filter(Boolean);
    for (const change of changes) if (!have.includes(change)) have.push(change);
    main.$['android:configChanges'] = have.join('|');
    return manifest;
  }
}

export = withPictureInPicture;
