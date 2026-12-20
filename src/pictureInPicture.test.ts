import { describe, expect, it } from 'vitest';
import withPictureInPicture from './pictureInPicture.js';
import { config, manifest, runMod, xml } from './testkit/index.js';

const { applyPictureInPicture, CONFIG_CHANGES } = withPictureInPicture;

function mainActivity(m: Awaited<ReturnType<typeof manifest>>) {
  return m.manifest.application![0].activity![0].$;
}

describe('applyPictureInPicture', () => {
  it('lets the main activity enter picture-in-picture', async () => {
    const m = applyPictureInPicture(await manifest());
    expect(mainActivity(m)['android:supportsPictureInPicture']).toBe('true');
  });

  it('adds the size and layout changes, keeping the ones already there in order', async () => {
    const m = applyPictureInPicture(await manifest());
    expect(mainActivity(m)['android:configChanges']).toBe(
      'keyboard|keyboardHidden|orientation|screenSize|uiMode|smallestScreenSize|screenLayout',
    );
    for (const change of CONFIG_CHANGES) expect(mainActivity(m)['android:configChanges']!.split('|')).toContain(change);
  });

  it('works on an activity with no configChanges', async () => {
    const m = await manifest(`<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application>
      <activity android:name=".MainActivity"/></application></manifest>`);
    expect(mainActivity(applyPictureInPicture(m))['android:configChanges']).toBe(CONFIG_CHANGES.join('|'));
  });

  it('changes nothing when run twice', async () => {
    const once = xml(applyPictureInPicture(await manifest()));
    expect(xml(applyPictureInPicture(applyPictureInPicture(await manifest())))).toBe(once);
  });

  it('adds the changes it is given', async () => {
    const m = applyPictureInPicture(await manifest(), { configChanges: ['screenSize', 'density'] });
    expect(mainActivity(m)['android:configChanges']).toBe('keyboard|keyboardHidden|orientation|screenSize|uiMode|density');
  });

  it('refuses a change that is not a name', async () => {
    await expect(async () => applyPictureInPicture(await manifest(), { configChanges: ['screen|size'] })).rejects.toThrow(/not a configuration change/);
  });

  it('fails when there is no main activity', async () => {
    const m = await manifest('<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application/></manifest>');
    expect(() => applyPictureInPicture(m)).toThrow();
  });
});

describe('withPictureInPicture', () => {
  it('adds a manifest mod that applies the change', async () => {
    const out = await runMod(withPictureInPicture(config()), 'manifest', await manifest());
    expect(mainActivity(out)['android:supportsPictureInPicture']).toBe('true');
  });
});
