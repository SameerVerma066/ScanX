declare module 'react-native-config' {
  export interface NativeConfig {
    APP_NAME?: string;
    APP_ENV?: string;
    API_BASE_URL?: string;
    AI_PROVIDER?: string;
    OPENAI_API_KEY?: string;
    OPENAI_VISION_MODEL?: string;
    OPENAI_BASE_URL?: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
