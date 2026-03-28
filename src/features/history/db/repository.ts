import { Q } from '@nozbe/watermelondb';

import type { AnalysisCategory, VisionAnalysis } from '@/services/api';

import { historyDatabase } from './database';
import { ScanRecord } from './ScanRecord';

export type StoredScan = {
  id: string;
  scanId: string;
  title: string;
  imageUri?: string;
  createdAt: number;
  analysis: VisionAnalysis;
};

export type HistoryCategoryFilter = 'all' | AnalysisCategory;
export type HistorySort = 'newest' | 'oldest' | 'highestConfidence';

export type ListHistoryOptions = {
  query?: string;
  category?: HistoryCategoryFilter;
  sort?: HistorySort;
};

type SaveScanInput = {
  scanId: string;
  title?: string;
  imageUri?: string;
  createdAt?: number;
  analysis: VisionAnalysis;
};

function safeParseObject(raw: string): Record<string, string> {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>).map(([key, value]) => [
          key,
          typeof value === 'string' ? value : String(value),
        ]),
      );
    }
  } catch {
    // no-op
  }
  return {};
}

function safeParseArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    // no-op
  }
  return [];
}

function toStoredScan(model: ScanRecord): StoredScan {
  return {
    id: model.id,
    scanId: model.scanId,
    title: model.title,
    imageUri: model.imageUri ?? undefined,
    createdAt: model.createdAt,
    analysis: {
      summary: model.summary,
      category: (model.category as AnalysisCategory) ?? 'other',
      confidence: model.confidence,
      extractedText: safeParseArray(model.extractedTextJson),
      keyData: safeParseObject(model.keyDataJson),
      insights: safeParseArray(model.insightsJson),
      suggestedActions: safeParseArray(model.suggestedActionsJson),
    },
  };
}

export async function saveScanToHistory(input: SaveScanInput): Promise<void> {
  const scansCollection = historyDatabase.get<ScanRecord>('scans');

  const existing = await scansCollection
    .query(Q.where('scan_id', input.scanId), Q.take(1))
    .fetch();

  await historyDatabase.write(async () => {
    if (existing.length > 0) {
      await existing[0].update(record => {
        record.title = input.title ?? record.title;
        record.imageUri = input.imageUri ?? record.imageUri;
        record.summary = input.analysis.summary;
        record.category = input.analysis.category;
        record.confidence = input.analysis.confidence;
        record.extractedTextJson = JSON.stringify(input.analysis.extractedText);
        record.keyDataJson = JSON.stringify(input.analysis.keyData);
        record.insightsJson = JSON.stringify(input.analysis.insights);
        record.suggestedActionsJson = JSON.stringify(
          input.analysis.suggestedActions,
        );
        record.createdAt = input.createdAt ?? Date.now();
      });
      return;
    }

    await scansCollection.create(record => {
      record.scanId = input.scanId;
      record.title = input.title ?? 'Scan result';
      record.imageUri = input.imageUri ?? null;
      record.summary = input.analysis.summary;
      record.category = input.analysis.category;
      record.confidence = input.analysis.confidence;
      record.extractedTextJson = JSON.stringify(input.analysis.extractedText);
      record.keyDataJson = JSON.stringify(input.analysis.keyData);
      record.insightsJson = JSON.stringify(input.analysis.insights);
      record.suggestedActionsJson = JSON.stringify(input.analysis.suggestedActions);
      record.createdAt = input.createdAt ?? Date.now();
    });
  });
}

export async function listHistoryScans(
  options: ListHistoryOptions = {},
): Promise<StoredScan[]> {
  const scansCollection = historyDatabase.get<ScanRecord>('scans');
  const models = await scansCollection
    .query(Q.sortBy('created_at', Q.desc), Q.take(300))
    .fetch();

  let rows = models.map(toStoredScan);

  if (options.category && options.category !== 'all') {
    rows = rows.filter(row => row.analysis.category === options.category);
  }

  if (options.query) {
    const q = options.query.trim().toLowerCase();
    if (q.length > 0) {
      rows = rows.filter(row => {
        return (
          row.scanId.toLowerCase().includes(q) ||
          row.title.toLowerCase().includes(q) ||
          row.analysis.summary.toLowerCase().includes(q)
        );
      });
    }
  }

  const sort = options.sort ?? 'newest';
  if (sort === 'oldest') {
    rows = [...rows].sort((a, b) => a.createdAt - b.createdAt);
  }
  if (sort === 'highestConfidence') {
    rows = [...rows].sort(
      (a, b) => b.analysis.confidence - a.analysis.confidence,
    );
  }

  return rows;
}
