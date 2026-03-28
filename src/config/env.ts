import Config from 'react-native-config';

/**
 * Typed, centralized access to native env (react-native-config / .env).
 * Add new keys to `src/types/react-native-config.d.ts` when you add variables.
 */
export const env = {
  APP_NAME: Config.APP_NAME ?? 'ScanX',
  APP_ENV: Config.APP_ENV ?? 'development',
  API_BASE_URL: Config.API_BASE_URL ?? '',
  AI_PROVIDER: Config.AI_PROVIDER ?? 'openai',
  OPENAI_API_KEY: Config.OPENAI_API_KEY ?? '',
  OPENAI_VISION_MODEL: Config.OPENAI_VISION_MODEL ?? 'gpt-4.1-mini',
  OPENAI_BASE_URL: Config.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
} as const;
