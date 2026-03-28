/**
 * Redux store configuration and RTK slices (later steps).
 */

import { configureStore } from '@reduxjs/toolkit';

import { historyUiReducer } from '@/features/history';
import { settingsReducer } from '@/features/settings';
import { visionApi } from '@/services/api';

export const store = configureStore({
	reducer: {
		historyUi: historyUiReducer,
		settings: settingsReducer,
		[visionApi.reducerPath]: visionApi.reducer,
	},
	middleware: getDefaultMiddleware =>
		getDefaultMiddleware({
			serializableCheck: {
				ignoredActions: [
					'persist/PERSIST',
					'persist/REHYDRATE',
					'persist/PAUSE',
					'persist/FLUSH',
					'persist/PURGE',
					'persist/REGISTER',
				],
			},
		}).concat(visionApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export * from './hooks';
