import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json holds the config; this only changes what differs on the dev stage (ADR 0016). The dev
// deploy builds with EXPO_PUBLIC_STAGE=dev, which gives the web app an orange favicon so its
// browser tab can't be mistaken for prod. The phone apps' dev name and icon come with FLO-36.
export default ({ config }: ConfigContext): ExpoConfig => {
  const base = config as ExpoConfig;
  if (process.env.EXPO_PUBLIC_STAGE !== 'dev') return base;

  return {
    ...base,
    web: { ...base.web, favicon: './assets/images/favicon-dev.png' },
  };
};
