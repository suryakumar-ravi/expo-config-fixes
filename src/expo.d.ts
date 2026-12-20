// Apps get these modules from the `expo` package, which re-exports Expo's
// config packages. They are declared here so the package builds without
// installing all of Expo; the declarations are not shipped.
declare module 'expo/config-plugins' {
  export * from '@expo/config-plugins';
}

declare module 'expo/config' {
  export type { ExpoConfig } from '@expo/config-types';
}
