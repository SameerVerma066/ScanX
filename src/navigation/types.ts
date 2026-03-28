import type { NavigatorScreenParams } from '@react-navigation/native';
import type { VisionAnalysis } from '@/services/api';

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Camera: undefined;
  History: undefined;
  Settings: undefined;
};

export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Results: {
    scanId: string;
    title?: string;
    imageUri?: string;
    initialAnalysis?: VisionAnalysis;
    savedAt?: number;
  };
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
