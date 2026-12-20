import { describe, expect, it } from 'vitest';
import withMlkitDependencies from './mlkitDependencies.js';
import { config, manifest, runMod, xml } from './testkit/index.js';

import { checkModels } from './checks.js';

const { applyMlkitDependencies, META_DATA_NAME } = withMlkitDependencies;

function metaData(m: Awaited<ReturnType<typeof manifest>>) {
  return m.manifest.application![0]['meta-data']!.map((e) => e.$ as Record<string, string>);
}

describe('applyMlkitDependencies', () => {
  it('writes the models as one entry that replaces the libraries\' values', async () => {
    const m = applyMlkitDependencies(await manifest(), ['barcode_ui', 'ocr']);
    expect(metaData(m)).toContainEqual({
      'android:name': META_DATA_NAME,
      'android:value': 'barcode_ui,ocr',
      'tools:replace': 'android:value',
    });
    expect(m.manifest.$['xmlns:tools']).toBe('http://schemas.android.com/tools');
  });

  it('keeps other meta-data', async () => {
    const m = applyMlkitDependencies(await manifest(), ['ocr']);
    expect(metaData(m)).toContainEqual({ 'android:name': 'example.setting', 'android:value': 'on' });
  });

  it('replaces an entry the app already had', async () => {
    const m = applyMlkitDependencies(applyMlkitDependencies(await manifest(), ['ocr']), ['face', 'ocr']);
    const entries = metaData(m).filter((e) => e['android:name'] === META_DATA_NAME);
    expect(entries).toHaveLength(1);
    expect(entries[0]['android:value']).toBe('face,ocr');
  });

  it('changes nothing when run twice', async () => {
    const once = xml(applyMlkitDependencies(await manifest(), ['ocr']));
    expect(xml(applyMlkitDependencies(applyMlkitDependencies(await manifest(), ['ocr']), ['ocr']))).toBe(once);
  });

  it('keeps an existing tools namespace', async () => {
    const m = await manifest();
    m.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    expect(applyMlkitDependencies(m, ['ocr']).manifest.$['xmlns:tools']).toBe('http://schemas.android.com/tools');
  });
});

describe('checkModels', () => {
  it('drops repeats', () => {
    expect(checkModels(['ocr', 'face', 'ocr'])).toEqual(['ocr', 'face']);
  });

  it('refuses an empty or missing list and odd names', () => {
    expect(() => checkModels([])).toThrow(/at least one model/);
    expect(() => checkModels(undefined)).toThrow(/at least one model/);
    expect(() => checkModels(['ocr,face'])).toThrow(/not a model name/);
    expect(() => checkModels([3])).toThrow(/not a model name/);
  });
});

describe('withMlkitDependencies', () => {
  it('adds a manifest mod that applies the change', async () => {
    const out = await runMod(withMlkitDependencies(config(), { models: ['ocr'] }), 'manifest', await manifest());
    expect(metaData(out).some((e) => e['android:name'] === META_DATA_NAME)).toBe(true);
  });

  it('checks its options when the plugin is applied', () => {
    expect(() => withMlkitDependencies(config(), { models: [] })).toThrow(/at least one model/);
    expect(() => withMlkitDependencies(config(), undefined as never)).toThrow(/at least one model/);
  });
});
