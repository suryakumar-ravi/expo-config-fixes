import { defineConfig } from 'vitest/config';

// The plugins import Expo's helpers through the `expo` package, as apps do.
// Tests use the same helpers from their own package, without all of Expo.
// EXPO_SDK picks the helpers of another Expo SDK: 52 or 58 (default: 57).
const helpers: Record<string, string> = {
  '52': 'config-plugins-sdk52',
  '57': '@expo/config-plugins',
  '58': 'config-plugins-sdk58',
};
const sdk = process.env.EXPO_SDK ?? '57';
if (!helpers[sdk]) throw new Error(`EXPO_SDK must be one of ${Object.keys(helpers).join(', ')}`);

export default defineConfig({
  resolve: { alias: { 'expo/config-plugins': helpers[sdk] } },
});
