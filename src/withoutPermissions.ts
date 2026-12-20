import { AndroidConfig, withAndroidManifest } from 'expo/config-plugins';
import type { ExpoConfig } from 'expo/config';

type AndroidManifest = AndroidConfig.Manifest.AndroidManifest;

/**
 * Removes Android permissions from the merged manifest, including ones that
 * libraries ask for, optionally only in some builds.
 *
 * Each permission gets a `<uses-permission tools:node="remove">` entry in the
 * app's own manifest, so the manifest merger leaves it out wherever it comes
 * from. With `when`, the plugin does this only when an environment variable
 * matches at prebuild time, for example to leave out a permission that one
 * app store forbids while keeping it in other builds.
 */
function withoutPermissions(config: ExpoConfig, options: withoutPermissions.Options): ExpoConfig {
  const permissions = withoutPermissions.checkPermissions(options?.permissions);
  if (options.when && !withoutPermissions.envMatches(options.when, process.env)) return config;
  return withAndroidManifest(config, (c) => {
    c.modResults = withoutPermissions.removePermissions(c.modResults, permissions);
    return c;
  });
}

namespace withoutPermissions {
  export interface When {
    /** The environment variable to read. */
    env: string;
    /**
     * The value, or one of the values, it must have. Default: any value that
     * is set and not empty.
     */
    equals?: string | string[];
  }

  export interface Options {
    /**
     * Permissions to remove. A name without a dot is an Android permission:
     * `CAMERA` means `android.permission.CAMERA`.
     */
    permissions: string[];
    /** Remove them only when this environment variable matches. Default: always. */
    when?: When;
  }

  const TOOLS = 'http://schemas.android.com/tools';

  /** Gives a permission its full name: `CAMERA` becomes `android.permission.CAMERA`. */
  export function fullName(permission: string): string {
    return permission.includes('.') ? permission : `android.permission.${permission}`;
  }

  /** Checks permission names and returns their full names without repeats. */
  export function checkPermissions(permissions: unknown): string[] {
    if (!Array.isArray(permissions) || permissions.length === 0) {
      throw new Error('withoutPermissions: give at least one permission in `permissions`');
    }
    for (const p of permissions) {
      if (typeof p !== 'string' || !/^[A-Za-z_][\w.]*$/.test(p)) {
        throw new Error(`withoutPermissions: ${JSON.stringify(p)} is not a permission name`);
      }
    }
    return [...new Set((permissions as string[]).map(fullName))];
  }

  /** Whether the environment matches `when`. */
  export function envMatches(when: When, env: Record<string, string | undefined>): boolean {
    if (!when || typeof when.env !== 'string' || !when.env) {
      throw new Error('withoutPermissions: `when.env` must name an environment variable');
    }
    const value = env[when.env];
    if (when.equals === undefined) return value !== undefined && value !== '';
    const allowed = Array.isArray(when.equals) ? when.equals : [when.equals];
    return value !== undefined && allowed.includes(value);
  }

  /**
   * Replaces any `<uses-permission>` entries for the given permissions in a
   * parsed manifest with `tools:node="remove"` entries. Running it again
   * changes nothing.
   */
  export function removePermissions(manifest: AndroidManifest, permissions: string[]): AndroidManifest {
    const names = checkPermissions(permissions);
    const root = manifest.manifest;
    root.$['xmlns:tools'] = root.$['xmlns:tools'] ?? TOOLS;
    const kept = (root['uses-permission'] ?? []).filter((p) => !names.includes(p.$['android:name']));
    for (const name of names) kept.push({ $: { 'android:name': name, 'tools:node': 'remove' } });
    root['uses-permission'] = kept;
    return manifest;
  }
}

export = withoutPermissions;
