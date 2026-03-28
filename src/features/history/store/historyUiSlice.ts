import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AnalysisCategory } from '@/services/api';

export type HistorySort = 'newest' | 'oldest' | 'highestConfidence';
export type HistoryCategory = 'all' | AnalysisCategory;

type HistoryUiState = {
  query: string;
  category: HistoryCategory;
  sort: HistorySort;
};

const initialState: HistoryUiState = {
  query: '',
  category: 'all',
  sort: 'newest',
};

const historyUiSlice = createSlice({
  name: 'historyUi',
  initialState,
  reducers: {
    setHistoryQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    setHistoryCategory(state, action: PayloadAction<HistoryCategory>) {
      state.category = action.payload;
    },
    setHistorySort(state, action: PayloadAction<HistorySort>) {
      state.sort = action.payload;
    },
    resetHistoryFilters() {
      return initialState;
    },
  },
});

export const {
  setHistoryQuery,
  setHistoryCategory,
  setHistorySort,
  resetHistoryFilters,
} = historyUiSlice.actions;

export const historyUiReducer = historyUiSlice.reducer;
