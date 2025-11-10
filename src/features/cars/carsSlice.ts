
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Car, EngineResponse, RaceState } from './types';
import { carsApi } from '../../api/carsApi';
import { CARS_PER_PAGE } from '../../utils/constants';

interface CarsState {
  cars: Car[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  page: number;
  race: RaceState;
  raceActive: boolean;
  winnerId: number | null;
  winnerTime: number | null;
  editingCar: Car | null;
  createName: string;
  createColor: string;
  editName: string;
  editColor: string;
}

const initialState: CarsState = {
  cars: [],
  totalCount: 0,
  loading: false,
  error: null,
  page: 1,
  race: {},
  raceActive: false,
  winnerId: null,
  winnerTime: null,
  editingCar: null,
  createName: '',
  createColor: '#000000',
  editName: '',
  editColor: '#000000',
};

export const fetchCars = createAsyncThunk('cars/fetchCars', async (page: number) => {
  const data = await carsApi.getCars(page, CARS_PER_PAGE);
  return data;
});

export const createCar = createAsyncThunk('cars/createCar', async (car: Omit<Car, 'id'>) => {
  const created = await carsApi.createCar(car);
  return created;
});

export const updateCar = createAsyncThunk('cars/updateCar', async ({ id, car }: { id: number; car: Omit<Car, 'id'> }) => {
  const updated = await carsApi.updateCar(id, car);
  return updated;
});

export const deleteCar = createAsyncThunk('cars/deleteCar', async (id: number) => {
  await carsApi.deleteCar(id);
  return id;
});

export const startEngine = createAsyncThunk<{ id: number; response: EngineResponse }, number, { rejectValue: string }>(
  'cars/startEngine',
  async (id, { rejectWithValue }) => {
    try {
      const response = await carsApi.startEngine(id);
      return { id, response };
    } catch {
      return rejectWithValue('Failed to start engine');
    }
  },
);

export const stopEngine = createAsyncThunk<{ id: number; response: EngineResponse }, number, { rejectValue: string }>(
  'cars/stopEngine',
  async (id, { rejectWithValue }) => {
    try {
      const response = await carsApi.stopEngine(id);
      return { id, response };
    } catch {
      return rejectWithValue('Failed to stop engine');
    }
  },
);

export const driveEngine = createAsyncThunk<{ id: number }, number, { rejectValue: string }>(
  'cars/driveEngine',
  async (id, { rejectWithValue }) => {
    try {
      await carsApi.drive(id);
      return { id };
    } catch {
      return rejectWithValue('Drive failed');
    }
  },
);

const carsSlice = createSlice({
  name: 'cars',
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setCreateName(state, action: PayloadAction<string>) {
      state.createName = action.payload;
    },
    setCreateColor(state, action: PayloadAction<string>) {
      state.createColor = action.payload;
    },
    setEditName(state, action: PayloadAction<string>) {
      state.editName = action.payload;
    },
    setEditColor(state, action: PayloadAction<string>) {
      state.editColor = action.payload;
    },
    setEditingCar(state, action: PayloadAction<Car | null>) {
      state.editingCar = action.payload;
      if (action.payload) {
        state.editName = action.payload.name;
        state.editColor = action.payload.color;
      } else {
        state.editName = '';
        state.editColor = '#000000';
      }
    },
    setRaceActive(state, action: PayloadAction<boolean>) {
      state.raceActive = action.payload;
      if (!action.payload) {
        state.race = {};
        state.winnerId = null;
        state.winnerTime = null;
      }
    },
    setWinner(state, action: PayloadAction<{ id: number; time: number }>) {
      state.winnerId = action.payload.id;
      state.winnerTime = action.payload.time;
    },
    updateRaceStatus(
      state,
      action: PayloadAction<{
        id: number;
        status: 'stopped' | 'started' | 'driving';
        velocity?: number;
      }>,
    ) {
      state.race[action.payload.id] = {
        status: action.payload.status,
        velocity: action.payload.velocity,
        stopped: action.payload.status === 'stopped',
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.items;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch cars';
      })
      .addCase(createCar.fulfilled, (state, action) => {
        state.cars.push(action.payload);
        state.totalCount += 1;
      })
      .addCase(updateCar.fulfilled, (state, action) => {
        const idx = state.cars.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.cars[idx] = action.payload;
        state.editingCar = null;
      })
      .addCase(deleteCar.fulfilled, (state, action) => {
        state.cars = state.cars.filter((c) => c.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
      })
      .addCase(startEngine.fulfilled, (state, action) => {
        state.race[action.payload.id] = {
          status: 'started',
          velocity: action.payload.response.velocity,
          stopped: false,
        };
      })
      .addCase(stopEngine.fulfilled, (state, action) => {
        state.race[action.payload.id] = {
          status: 'stopped',
          stopped: true,
        };
      })
      .addCase(driveEngine.fulfilled, (state, action) => {
        if (state.race[action.payload.id]) state.race[action.payload.id]!.status = 'driving';
      });
  },
});

export const {
  setPage,
  setCreateName,
  setCreateColor,
  setEditName,
  setEditColor,
  setEditingCar,
  setRaceActive,
  setWinner,
  updateRaceStatus,
} = carsSlice.actions;

export default carsSlice.reducer;
