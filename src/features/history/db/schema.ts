import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const HISTORY_SCHEMA_VERSION = 1;

export const historySchema = appSchema({
  version: HISTORY_SCHEMA_VERSION,
  tables: [
    tableSchema({
      name: 'scans',
      columns: [
        { name: 'scan_id', type: 'string', isIndexed: true },
        { name: 'title', type: 'string' },
        { name: 'image_uri', type: 'string', isOptional: true },
        { name: 'summary', type: 'string' },
        { name: 'category', type: 'string' },
        { name: 'confidence', type: 'number' },
        { name: 'extracted_text_json', type: 'string' },
        { name: 'key_data_json', type: 'string' },
        { name: 'insights_json', type: 'string' },
        { name: 'suggested_actions_json', type: 'string' },
        { name: 'created_at', type: 'number', isIndexed: true },
      ],
    }),
  ],
});
