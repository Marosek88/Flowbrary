// Which stage this build is for (ADR 0016). The dev deploy builds with EXPO_PUBLIC_STAGE=dev;
// every other build, prod included, is prod. Expo inlines EXPO_PUBLIC_ variables at build time,
// and only when written out in full as process.env.EXPO_PUBLIC_..., so keep it that way.
export const STAGE: 'dev' | 'prod' = process.env.EXPO_PUBLIC_STAGE === 'dev' ? 'dev' : 'prod';

export const isDevStage = STAGE === 'dev';

/** The name in the browser tab. Only the dev build sets one, so prod is unchanged. */
export const devAppTitle = 'Flowbrary Dev';
