import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { ScanRecord } from './ScanRecord';
import { historySchema } from './schema';

const adapter = new SQLiteAdapter({
  schema: historySchema,
  jsi: true,
  onSetUpError: error => {
    console.error('Failed to initialize WatermelonDB', error);
  },
});

export const historyDatabase = new Database({
  adapter,
  modelClasses: [ScanRecord],
});
