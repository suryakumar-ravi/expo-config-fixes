import { AndroidConfig, withAndroidStyles } from 'expo/config-plugins';
import type { ExpoConfig } from 'expo/config';

type ResourceXML = AndroidConfig.Resources.ResourceXML;

/**
 * Android 15 (API 35) and later break a TextView's lines on glyph bounds when
 * the app targets API 35 or later. React Native measures `<Text>` on glyph
 * advances, so where a glyph's ink reaches past its advance (emoji, some
 * italic or decorated characters), a line that fit when measured wraps when
 * drawn and its last word lands below the box, out of sight.
 *
 * This plugin gives every TextView in the app a default style that breaks on
 * advances again (`android:useBoundsForWidth="false"`, API 35 and later), so
 * drawing matches measuring.
 */
function withAdvanceLineBreaks(config: ExpoConfig, options?: withAdvanceLineBreaks.Options | void): ExpoConfig {
  const opts = options ?? {};
  return withAndroidStyles(config, (c) => {
    c.modResults = withAdvanceLineBreaks.applyAdvanceLineBreaks(c.modResults, opts);
    return c;
  });
}

namespace withAdvanceLineBreaks {
  /** Options of the advance-line-breaks plugin. */
  export interface Options {
    /** Name of the TextView style the plugin adds. Default: `TextViewAdvanceLineBreaks`. */
    styleName?: string;
    /** Parent of that style. Default: `Widget.AppCompat.TextView`. */
    parentStyle?: string;
    /** Name of the app theme that gets the default TextView style. Default: Expo's app theme, `AppTheme`. */
    themeName?: string;
  }

  /** The style name used when no `styleName` is given. */
  export const DEFAULT_STYLE_NAME = 'TextViewAdvanceLineBreaks';
  /** The parent style used when no `parentStyle` is given. */
  export const DEFAULT_PARENT_STYLE = 'Widget.AppCompat.TextView';

  /**
   * Adds the TextView style to parsed `styles.xml` and makes it the app
   * theme's `android:textViewStyle`. Running it again changes nothing.
   */
  export function applyAdvanceLineBreaks(styles: ResourceXML, options: Options = {}): ResourceXML {
    const styleName = options.styleName ?? DEFAULT_STYLE_NAME;
    const parentStyle = options.parentStyle ?? DEFAULT_PARENT_STYLE;
    if (!/^[A-Za-z_][\w.]*$/.test(styleName)) throw new Error(`withAdvanceLineBreaks: "${styleName}" is not a valid style name`);
    const theme = options.themeName ? { name: options.themeName } : AndroidConfig.Styles.getAppThemeGroup();
    let xml = AndroidConfig.Styles.assignStylesValue(styles, {
      add: true,
      parent: theme,
      name: 'android:textViewStyle',
      value: `@style/${styleName}`,
    });
    xml = AndroidConfig.Styles.assignStylesValue(xml, {
      add: true,
      parent: { name: styleName, parent: parentStyle },
      name: 'android:useBoundsForWidth',
      value: 'false',
      targetApi: '35',
    });
    return xml;
  }
}

export = withAdvanceLineBreaks;
