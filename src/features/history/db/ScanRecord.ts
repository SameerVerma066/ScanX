import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export class ScanRecord extends Model {
  static table = 'scans';

  @field('scan_id') scanId!: string;
  @field('title') title!: string;
  @field('image_uri') imageUri!: string | null;
  @field('summary') summary!: string;
  @field('category') category!: string;
  @field('confidence') confidence!: number;
  @field('extracted_text_json') extractedTextJson!: string;
  @field('key_data_json') keyDataJson!: string;
  @field('insights_json') insightsJson!: string;
  @field('suggested_actions_json') suggestedActionsJson!: string;
  @field('created_at') createdAt!: number;
}
