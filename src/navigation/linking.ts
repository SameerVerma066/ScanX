import type { LinkingOptions } from '@react-navigation/native';

import type { RootStackParamList } from '@/navigation/types';

export const linkingPrefixes = ['scanx://'];

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: linkingPrefixes,
  config: {
    screens: {
      Auth: {
        screens: {
          Login: 'login',
          SignUp: 'sign-up',
        },
      },
      Main: {
        screens: {
          MainTabs: {
            screens: {
              Camera: 'camera',
              History: 'history',
              Settings: 'settings',
            },
          },
          Results: 'results/:scanId',
        },
      },
    },
  },
};
