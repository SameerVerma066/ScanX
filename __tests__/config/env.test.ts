/**
 * @format
 */

import { env } from '@/config/env';

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    APP_NAME: 'ScanX',
    APP_ENV: 'development',
    API_BASE_URL: 'https://example.test',
  },
}));

describe('env', () => {
  it('exposes typed config from react-native-config', () => {
    expect(env.APP_NAME).toBe('ScanX');
    expect(env.APP_ENV).toBe('development');
    expect(env.API_BASE_URL).toBe('https://example.test');
  });
});
