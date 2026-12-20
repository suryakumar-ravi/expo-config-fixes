import { describe, expect, it } from 'vitest';
import withAdvanceLineBreaks from './advanceLineBreaks.js';
import { config, runMod, styles, xml } from './testkit/index.js';

const { applyAdvanceLineBreaks } = withAdvanceLineBreaks;

describe('applyAdvanceLineBreaks', () => {
  it('gives the app theme a TextView style that breaks on advances from API 35', async () => {
    const out = xml(applyAdvanceLineBreaks(await styles()));
    expect(out).toContain('<item name="android:textViewStyle">@style/TextViewAdvanceLineBreaks</item>');
    expect(out).toContain('<style name="TextViewAdvanceLineBreaks" parent="Widget.AppCompat.TextView">');
    expect(out).toContain('<item name="android:useBoundsForWidth" tools:targetApi="35">false</item>');
  });

  it('keeps the theme items already there', async () => {
    const out = xml(applyAdvanceLineBreaks(await styles()));
    expect(out).toContain('<item name="android:editTextBackground">@drawable/rn_edit_text_material</item>');
    expect(out).toContain('<style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">');
  });

  it('changes nothing when run twice', async () => {
    const once = xml(applyAdvanceLineBreaks(await styles()));
    const twice = xml(applyAdvanceLineBreaks(applyAdvanceLineBreaks(await styles())));
    expect(twice).toBe(once);
  });

  it('uses the names it is given', async () => {
    const out = xml(applyAdvanceLineBreaks(await styles(), { styleName: 'BodyText', parentStyle: 'Widget.Material3.TextView' }));
    expect(out).toContain('@style/BodyText</item>');
    expect(out).toContain('<style name="BodyText" parent="Widget.Material3.TextView">');
  });

  it('sets the style on another theme', async () => {
    const src = await styles('<resources><style name="MainTheme" parent="Theme.AppCompat"/></resources>');
    const out = xml(applyAdvanceLineBreaks(src, { themeName: 'MainTheme' }));
    expect(out).toMatch(/<style name="MainTheme"[^>]*>\s*<item name="android:textViewStyle">@style\/TextViewAdvanceLineBreaks<\/item>/);
  });

  it('refuses a style name Android would not accept', async () => {
    expect(() => applyAdvanceLineBreaks({ resources: {} }, { styleName: 'two words' })).toThrow(/not a valid style name/);
  });
});

describe('withAdvanceLineBreaks', () => {
  it('adds a styles mod that applies the change', async () => {
    const out = await runMod(withAdvanceLineBreaks(config()), 'styles', await styles());
    expect(xml(out)).toContain('android:useBoundsForWidth');
  });

  it('passes its options on', async () => {
    const out = await runMod(withAdvanceLineBreaks(config(), { styleName: 'BodyText' }), 'styles', await styles());
    expect(xml(out)).toContain('@style/BodyText');
  });
});
