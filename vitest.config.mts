import { defineConfig } from 'vitest/config';

// The plugins import Expo's helpers through the `expo` package, as apps do.
// Tests use the same helpers from their own package, without all of Expo.
export default defineConfig({
  resolve: { alias: { 'expo/config-plugins': '@expo/config-plugins' } },
});
