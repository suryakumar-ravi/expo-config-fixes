import { afterEach, describe, expect, it } from 'vitest';
import withoutPermissions from './withoutPermissions.js';
import { config, manifest, runMod, xml } from './testkit/index.js';

import { checkPermissions, envMatches, fullName } from './checks.js';

const { removePermissions } = withoutPermissions;

function permissions(m: Awaited<ReturnType<typeof manifest>>) {
  return (m.manifest['uses-permission'] ?? []).map((p) => p.$ as Record<string, string>);
}

describe('removePermissions', () => {
  it('marks each permission for removal and drops the app\'s own request for it', async () => {
    const m = removePermissions(await manifest(), ['android.permission.CAMERA', 'com.example.permission.SYNC']);
    expect(permissions(m)).toEqual([
      { 'android:name': 'android.permission.INTERNET' },
      { 'android:name': 'android.permission.CAMERA', 'tools:node': 'remove' },
      { 'android:name': 'com.example.permission.SYNC', 'tools:node': 'remove' },
    ]);
    expect(m.manifest.$['xmlns:tools']).toBe('http://schemas.android.com/tools');
  });

  it('writes tools:node="remove" in the manifest', async () => {
    const out = xml(removePermissions(await manifest(), ['CAMERA']));
    expect(out).toContain('<uses-permission android:name="android.permission.CAMERA" tools:node="remove"/>');
  });

  it('changes nothing when run twice', async () => {
    const once = xml(removePermissions(await manifest(), ['CAMERA']));
    expect(xml(removePermissions(removePermissions(await manifest(), ['CAMERA']), ['CAMERA']))).toBe(once);
  });

  it('works on a manifest with no permissions', async () => {
    const m = await manifest('<manifest xmlns:android="http://schemas.android.com/apk/res/android"/>');
    expect(permissions(removePermissions(m, ['CAMERA']))).toEqual([{ 'android:name': 'android.permission.CAMERA', 'tools:node': 'remove' }]);
  });
});

describe('names', () => {
  it('gives short names the Android prefix', () => {
    expect(fullName('CAMERA')).toBe('android.permission.CAMERA');
    expect(fullName('com.example.permission.SYNC')).toBe('com.example.permission.SYNC');
  });

  it('drops repeats and refuses bad lists', () => {
    expect(checkPermissions(['CAMERA', 'android.permission.CAMERA'])).toEqual(['android.permission.CAMERA']);
    expect(() => checkPermissions([])).toThrow(/at least one permission/);
    expect(() => checkPermissions(['two words'])).toThrow(/not a permission name/);
  });
});

describe('envMatches', () => {
  it('matches any set, non-empty value when no value is given', () => {
    expect(envMatches({ env: 'STORE' }, { STORE: 'a' })).toBe(true);
    expect(envMatches({ env: 'STORE' }, { STORE: '' })).toBe(false);
    expect(envMatches({ env: 'STORE' }, {})).toBe(false);
  });

  it('matches a value or one of several', () => {
    expect(envMatches({ env: 'STORE', equals: 'a' }, { STORE: 'a' })).toBe(true);
    expect(envMatches({ env: 'STORE', equals: 'a' }, { STORE: 'b' })).toBe(false);
    expect(envMatches({ env: 'STORE', equals: ['a', 'b'] }, { STORE: 'b' })).toBe(true);
    expect(envMatches({ env: 'STORE', equals: ['a'] }, {})).toBe(false);
  });

  it('needs a variable name', () => {
    expect(() => envMatches({ env: '' }, {})).toThrow(/must name an environment variable/);
  });
});

describe('withoutPermissions', () => {
  const VAR = 'EXPO_CONFIG_FIXES_TEST_STORE';
  afterEach(() => {
    delete process.env[VAR];
  });

  it('adds a manifest mod that removes the permissions', async () => {
    const out = await runMod(withoutPermissions(config(), { permissions: ['CAMERA'] }), 'manifest', await manifest());
    expect(permissions(out)).toContainEqual({ 'android:name': 'android.permission.CAMERA', 'tools:node': 'remove' });
  });

  it('leaves the config alone when the environment does not match', () => {
    process.env[VAR] = 'other';
    const cfg = config();
    expect(withoutPermissions(cfg, { permissions: ['CAMERA'], when: { env: VAR, equals: 'store' } })).toBe(cfg);
  });

  it('removes them when the environment matches', async () => {
    process.env[VAR] = 'store';
    const cfg = withoutPermissions(config(), { permissions: ['CAMERA'], when: { env: VAR, equals: 'store' } });
    const out = await runMod(cfg, 'manifest', await manifest());
    expect(permissions(out)).toContainEqual({ 'android:name': 'android.permission.CAMERA', 'tools:node': 'remove' });
  });

  it('checks the permission list even when the environment does not match', () => {
    expect(() => withoutPermissions(config(), { permissions: [], when: { env: VAR } })).toThrow(/at least one permission/);
  });
});
