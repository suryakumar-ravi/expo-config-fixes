import { AndroidConfig, withAndroidManifest } from 'expo/config-plugins';
import type { ExpoConfig } from 'expo/config';

type AndroidManifest = AndroidConfig.Manifest.AndroidManifest;

/**
 * Sets the ML Kit models Google Play services downloads when the app is
 * installed.
 *
 * ML Kit reads the list from one `<meta-data>` entry in the application,
 * `com.google.mlkit.vision.DEPENDENCIES`. When two libraries each declare it
 * with their own value, the manifest merger fails the build. This plugin
 * writes the whole list in the app's own manifest and marks it to replace the
 * libraries' values, so list every model the app and its libraries need.
 */
function withMlkitDependencies(config: ExpoConfig, options: withMlkitDependencies.Options): ExpoConfig {
  const models = withMlkitDependencies.checkModels(options?.models);
  return withAndroidManifest(config, (c) => {
    c.modResults = withMlkitDependencies.applyMlkitDependencies(c.modResults, models);
    return c;
  });
}

namespace withMlkitDependencies {
  export interface Options {
    /** The ML Kit model names, such as `barcode_ui` or `ocr`. At least one. */
    models: string[];
  }

  /** The meta-data name ML Kit reads. */
  export const META_DATA_NAME = 'com.google.mlkit.vision.DEPENDENCIES';

  const TOOLS = 'http://schemas.android.com/tools';

  /** Checks model names and returns them without repeats. */
  export function checkModels(models: unknown): string[] {
    if (!Array.isArray(models) || models.length === 0) {
      throw new Error('withMlkitDependencies: give at least one model in `models`');
    }
    for (const m of models) {
      if (typeof m !== 'string' || !/^[A-Za-z0-9_]+$/.test(m)) {
        throw new Error(`withMlkitDependencies: ${JSON.stringify(m)} is not a model name`);
      }
    }
    return [...new Set(models as string[])];
  }

  /**
   * Puts one `<meta-data>` entry with the given models in the application of
   * a parsed manifest, replacing any the app already had, with
   * `tools:replace="android:value"`. Running it again changes nothing.
   */
  export function applyMlkitDependencies(manifest: AndroidManifest, models: string[]): AndroidManifest {
    const list = checkModels(models);
    manifest.manifest.$['xmlns:tools'] = manifest.manifest.$['xmlns:tools'] ?? TOOLS;
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    const rest = (app['meta-data'] ?? []).filter((m) => m.$['android:name'] !== META_DATA_NAME);
    // Expo's manifest types don't list `tools:` attributes.
    const entry = { $: { 'android:name': META_DATA_NAME, 'android:value': list.join(','), 'tools:replace': 'android:value' } };
    rest.push(entry as (typeof rest)[number]);
    app['meta-data'] = rest;
    return manifest;
  }
}

export = withMlkitDependencies;
