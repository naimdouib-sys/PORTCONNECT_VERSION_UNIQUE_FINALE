import axiosInstance from '../../api/axiosInstance';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getBoats as fetchBoatsApi,
  createBoat as createBoatApi,
  updateBoat as updateBoatApi,
  deleteBoat as deleteBoatApi,
} from '../../admin/api/fleetApi';

// ---- Thunks ----
export const fetchBoats = createAsyncThunk(
  'fleet/fetchBoats',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchBoatsApi();
      return data.results ?? data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load boats.');
    }
  }
);

export const createBoat = createAsyncThunk(
  'fleet/createBoat',
  async (boatData, { rejectWithValue }) => {
    try {
      const data = await createBoatApi(boatData);
      return data;
    } catch (err) {
      console.log('STATUS:', err.response?.status);
      console.log('DATA COMPLETE:', JSON.stringify(err.response?.data, null, 2));
      return rejectWithValue(err.response?.data || 'Failed to create boat.');
    }
  }
);

export const updateBoat = createAsyncThunk(
  'fleet/updateBoat',
  async ({ id, ...boatData }, { rejectWithValue }) => {
    try {
      const data = await updateBoatApi(id, boatData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to update boat.');
    }
  }
);

export const deleteBoat = createAsyncThunk(
  'fleet/deleteBoat',
  async (id, { rejectWithValue }) => {
    try {
      await deleteBoatApi(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete boat.');
    }
  }
);
export const fetchBoatsAtSea = createAsyncThunk('fleet/fetchBoatsAtSea', async () => {
  const { data } = await axiosInstance.get('/api/fleet/boats/at-sea/')
  return data
})

// ---- Slice ----
const fleetSlice = createSlice({
  name: 'fleet',
  initialState: {
    boats: [],
    loading: false,
    error: null,
    operationLoading: false,
    operationError: null,
    boatsAtSea: [],
  },
  reducers: {
    clearFleetError(state) {
      state.error = null;
      state.operationError = null;
    },
    // dans les reducers du slice
    removeBoatFromTracking: (state, action) => {
    state.boatsAtSea = state.boatsAtSea.filter((b) => b.boat_id !== action.payload)
},
  },
  extraReducers: (builder) => {
    builder
      // fetchBoats
      .addCase(fetchBoats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBoats.fulfilled, (state, action) => {
        state.loading = false;
        state.boats = action.payload;
      })
      .addCase(fetchBoats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // createBoat
      .addCase(createBoat.pending, (state) => {
        state.operationLoading = true;
        state.operationError = null;
      })
      .addCase(createBoat.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.boats.unshift(action.payload);
      })
      .addCase(createBoat.rejected, (state, action) => {
        state.operationLoading = false;
        state.operationError = action.payload;
      })
      // updateBoat
      .addCase(updateBoat.pending, (state) => {
        state.operationLoading = true;
        state.operationError = null;
      })
      .addCase(updateBoat.fulfilled, (state, action) => {
        state.operationLoading = false;
        const idx = state.boats.findIndex((b) => b.id === action.payload.id);
        if (idx !== -1) state.boats[idx] = action.payload;
      })
      .addCase(updateBoat.rejected, (state, action) => {
        state.operationLoading = false;
        state.operationError = action.payload;
      })
      // deleteBoat
      .addCase(deleteBoat.pending, (state) => {
        state.operationLoading = true;
        state.operationError = null;
      })
      .addCase(deleteBoat.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.boats = state.boats.filter((b) => b.id !== action.payload);
      })
      .addCase(deleteBoat.rejected, (state, action) => {
        state.operationLoading = false;
        state.operationError = action.payload;
      })
      // fetchBoatsAtSea
      .addCase(fetchBoatsAtSea.fulfilled, (state, action) => {
      state.boatsAtSea = Array.isArray(action.payload) ? action.payload : [];
      })
  },
})

export const { clearFleetError, removeBoatFromTracking } = fleetSlice.actions;
export default fleetSlice.reducer;
