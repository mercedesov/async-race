
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { carsApi } from '../../api/carsApi';
import type { Winner } from './types';
import { WINNERS_PER_PAGE } from '../../utils/constants';

interface WinnersState {
  winners: Winner[];
  totalCount: number;
  page: number;
  loading: boolean;
  error: string | null;
  sortBy: 'wins' | 'time' | null;
  order: 'asc' | 'desc' | null;
}

const initialState: WinnersState = {
  winners: [],
  totalCount: 0,
  page: 1,
  loading: false,
  error: null,
  sortBy: null,
  order: null,
};

export const fetchWinners = createAsyncThunk(
  'winners/fetchWinners',
  async (params: { page: number; sortBy: 'wins' | 'time' | null; order: 'asc' | 'desc' | null }) => {
    const { page, sortBy, order } = params;
    return carsApi.getWinners(page, WINNERS_PER_PAGE, sortBy, order);
  },
);

const winnersSlice = createSlice({
  name: 'winners',
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setSort(state, action: PayloadAction<{ sortBy: 'wins' | 'time' | null; order: 'asc' | 'desc' | null }>) {
      state.sortBy = action.payload.sortBy;
      state.order = action.payload.order;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWinners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWinners.fulfilled, (state, action) => {
        state.loading = false;
        state.winners = action.payload.items;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchWinners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch winners';
      });
  },
});

export const { setPage, setSort } = winnersSlice.actions;
export default winnersSlice.reducer;
