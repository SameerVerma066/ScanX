/**
 * API client and RTK Query base setup (later steps).
 */

import {
	createApi,
	fakeBaseQuery,
} from '@reduxjs/toolkit/query/react';
import ReactNativeBlobUtil from 'react-native-blob-util';

import { env } from '@/config/env';

export type AnalysisCategory =
	| 'receipt'
	| 'document'
	| 'object'
	| 'food'
	| 'other';

export type VisionAnalysis = {
	summary: string;
	category: AnalysisCategory;
	confidence: number;
	extractedText: string[];
	keyData: Record<string, string>;
	insights: string[];
	suggestedActions: string[];
};

export type AnalyzeImageArgs = {
	imageUri: string;
};

type AnalyzeImageError = {
	status: number;
	data: {
		message: string;
	};
};

type OpenAIChatResponse = {
	choices?: Array<{
		message?: {
			content?: string | Array<{ type?: string; text?: string }>;
		};
	}>;
	error?: {
		message?: string;
	};
};

type ProxyVisionResponse = {
	summary?: unknown;
	category?: unknown;
	confidence?: unknown;
	extractedText?: unknown;
	keyData?: unknown;
	insights?: unknown;
	suggestedActions?: unknown;
	error?: {
		message?: string;
	};
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function asRecord(value: unknown): Record<string, unknown> | null {
	if (value != null && typeof value === 'object' && !Array.isArray(value)) {
		return value as Record<string, unknown>;
	}
	return null;
}

function toStringArray(value: unknown): string[] {
	if (!Array.isArray(value)) {
		return [];
	}

	return value
		.map(item => (typeof item === 'string' ? item.trim() : ''))
		.filter(Boolean)
		.slice(0, 20);
}

function toClampedConfidence(value: unknown): number {
	const num = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(num)) {
		return 0.5;
	}
	return Math.min(1, Math.max(0, num));
}

function toCategory(value: unknown): AnalysisCategory {
	const normalized = typeof value === 'string' ? value.toLowerCase().trim() : '';
	if (
		normalized === 'receipt' ||
		normalized === 'document' ||
		normalized === 'object' ||
		normalized === 'food'
	) {
		return normalized;
	}
	return 'other';
}

function toKeyData(value: unknown): Record<string, string> {
	const record = asRecord(value);
	if (record == null) {
		return {};
	}

	const pairs = Object.entries(record)
		.map(([key, v]) => [key, typeof v === 'string' ? v : String(v)] as const)
		.slice(0, 24);

	return Object.fromEntries(pairs);
}

function parseAnalysisPayload(content: string): VisionAnalysis {
	let parsedJson: unknown;

	try {
		parsedJson = JSON.parse(content);
	} catch {
		return {
			summary: content.trim() || 'No analysis summary returned.',
			category: 'other',
			confidence: 0.3,
			extractedText: [],
			keyData: {},
			insights: [],
			suggestedActions: [],
		};
	}

	const root = asRecord(parsedJson);
	if (root == null) {
		return {
			summary: 'Unable to parse analysis payload.',
			category: 'other',
			confidence: 0.3,
			extractedText: [],
			keyData: {},
			insights: [],
			suggestedActions: [],
		};
	}

	return {
		summary:
			typeof root.summary === 'string' && root.summary.trim().length > 0
				? root.summary.trim()
				: 'No summary returned.',
		category: toCategory(root.category),
		confidence: toClampedConfidence(root.confidence),
		extractedText: toStringArray(root.extractedText),
		keyData: toKeyData(root.keyData),
		insights: toStringArray(root.insights),
		suggestedActions: toStringArray(root.suggestedActions),
	};
}

function toApiError(status: number, message: string): AnalyzeImageError {
	return {
		status,
		data: { message },
	};
}

async function imageFileToDataUrl(imageUri: string): Promise<string> {
	const normalizedPath = imageUri.startsWith('file://')
		? imageUri.replace('file://', '')
		: imageUri;

	const stat = await ReactNativeBlobUtil.fs.stat(normalizedPath);
	const fileSize = Number(stat.size);

	if (Number.isFinite(fileSize) && fileSize > MAX_IMAGE_SIZE_BYTES) {
		throw new Error('Captured image is too large. Please retry with a smaller scan.');
	}

	const base64 = await ReactNativeBlobUtil.fs.readFile(normalizedPath, 'base64');
	return `data:image/jpeg;base64,${base64}`;
}

export const visionApi = createApi({
	reducerPath: 'visionApi',
	baseQuery: fakeBaseQuery<AnalyzeImageError>(),
	endpoints: build => ({
		analyzeImage: build.mutation<VisionAnalysis, AnalyzeImageArgs>({
			async queryFn({ imageUri }) {
				try {
					const imageDataUrl = await imageFileToDataUrl(imageUri);

					if (env.AI_PROVIDER === 'proxy') {
						if (!env.API_BASE_URL) {
							return {
								error: toApiError(
									500,
									'Missing API_BASE_URL. Set it when AI_PROVIDER=proxy.',
								),
							};
						}

						const proxyRes = await fetch(`${env.API_BASE_URL}/vision/analyze`, {
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({ imageDataUrl }),
						});

						const proxyRaw = (await proxyRes.json()) as ProxyVisionResponse;

						if (!proxyRes.ok) {
							return {
								error: toApiError(
									proxyRes.status,
									proxyRaw.error?.message ?? 'Proxy vision request failed.',
								),
							};
						}

						const analysis = parseAnalysisPayload(JSON.stringify(proxyRaw));
						return { data: analysis };
					}

					if (env.AI_PROVIDER !== 'openai') {
						return {
							error: toApiError(
								400,
								`Unsupported AI_PROVIDER: ${env.AI_PROVIDER}. Use openai or proxy.`,
							),
						};
					}

					if (!env.OPENAI_API_KEY) {
						return {
							error: toApiError(
								500,
								'Missing OPENAI_API_KEY. Add it to your .env and rebuild the app.',
							),
						};
					}

					const res = await fetch(`${env.OPENAI_BASE_URL}/chat/completions`, {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${env.OPENAI_API_KEY}`,
						},
						body: JSON.stringify({
							model: env.OPENAI_VISION_MODEL,
							temperature: 0.1,
							response_format: { type: 'json_object' },
							messages: [
								{
									role: 'system',
									content:
										'You analyze camera scans. Return strict JSON with fields: summary, category(receipt|document|object|food|other), confidence(0..1), extractedText(string[]), keyData(object<string,string>), insights(string[]), suggestedActions(string[]). Keep it concise and factual.',
								},
								{
									role: 'user',
									content: [
										{
											type: 'text',
											text: 'Analyze this scan image and return the JSON schema exactly.',
										},
										{
											type: 'image_url',
											image_url: { url: imageDataUrl },
										},
									],
								},
							],
						}),
					});

					const raw = (await res.json()) as OpenAIChatResponse;

					if (!res.ok) {
						return {
							error: toApiError(
								res.status,
								raw.error?.message ?? 'Vision API request failed.',
							),
						};
					}

					const messageContent = raw.choices?.[0]?.message?.content;
					const finalContent = Array.isArray(messageContent)
						? messageContent
								.map(chunk => (chunk.type === 'text' ? chunk.text ?? '' : ''))
								.join('\n')
						: messageContent;

					if (typeof finalContent !== 'string' || !finalContent.trim()) {
						return {
							error: toApiError(502, 'Vision API returned an empty response.'),
						};
					}

					const analysis = parseAnalysisPayload(finalContent);

					return { data: analysis };
				} catch (error) {
					const message =
						error instanceof Error
							? error.message
							: 'Unexpected error while analyzing scan.';

					return {
						error: toApiError(500, message),
					};
				}
			},
		}),
	}),
});

export const { useAnalyzeImageMutation } = visionApi;
