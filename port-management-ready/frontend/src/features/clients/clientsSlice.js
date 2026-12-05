import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getClients as fetchClientsApi,
  createClient as createClientApi,
  updateClient as updateClientApi,
  deleteClient as deleteClientApi,
} from '../../admin/api/clientsApi';

// ---- Thunks ----
export const fetchClients = createAsyncThunk(
  'clients/fetchClients',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchClientsApi();
      return data.results ?? data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load clients.');
    }
  }
);

export const createClient = createAsyncThunk(
  'clients/createClient',
  async (clientData, { rejectWithValue }) => {
    try {
      const data = await createClientApi(clientData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to create client.');
    }
  }
);

export const updateClient = createAsyncThunk(
  'clients/updateClient',
  async ({ id, ...clientData }, { rejectWithValue }) => {
    try {
      const data = await updateClientApi(id, clientData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to update client.');
    }
  }
);

export const deleteClient = createAsyncThunk(
  'clients/deleteClient',
  async (id, { rejectWithValue }) => {
    try {
      await deleteClientApi(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete client.');
    }
  }
);

// ---- Slice ----
const clientsSlice = createSlice({
  name: 'clients',
  initialState: {
    clients: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearClientsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.loading = false;
        state.clients = action.payload;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createClient.fulfilled, (state, action) => {
        state.clients.push(action.payload);
      })
      .addCase(updateClient.fulfilled, (state, action) => {
        const idx = state.clients.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.clients[idx] = action.payload;
      })
      .addCase(deleteClient.fulfilled, (state, action) => {
        state.clients = state.clients.filter((c) => c.id !== action.payload);
      });
  },
});

export const { clearClientsError } = clientsSlice.actions;
export default clientsSlice.reducer;
