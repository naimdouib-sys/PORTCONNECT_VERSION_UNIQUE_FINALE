import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getOwners as fetchOwnersApi,
  createOwner as createOwnerApi,
  updateOwner as updateOwnerApi,
  deleteOwner as deleteOwnerApi,
  getShippingCompanies as fetchShippingCompaniesApi,
  createShippingCompany as createShippingCompanyApi,
  updateShippingCompany as updateShippingCompanyApi,
  deleteShippingCompany as deleteShippingCompanyApi,
} from '../../admin/api/partnersApi';

// Helper pour convertir n'importe quel retour d'erreur backend en texte (string)
const extractErrorMessage = (err, fallback) => {
  const data = err.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.message) return data.message;
  if (typeof data === 'object') {
    return Object.entries(data)
      .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
      .join(' | ');
  }
  return fallback;
};

// ---- Owner Thunks ----
export const fetchOwners = createAsyncThunk(
  'partners/fetchOwners',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchOwnersApi();
      return data.results ?? data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Impossible de charger les propriétaires.'));
    }
  }
);

export const createOwner = createAsyncThunk(
  'partners/createOwner',
  async (ownerData, { rejectWithValue }) => {
    try {
      const data = await createOwnerApi(ownerData);
      return data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la création du propriétaire.'));
    }
  }
);

export const updateOwner = createAsyncThunk(
  'partners/updateOwner',
  async ({ id, ...ownerData }, { rejectWithValue }) => {
    try {
      const data = await updateOwnerApi(id, ownerData);
      return data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la mise à jour du propriétaire.'));
    }
  }
);

export const deleteOwner = createAsyncThunk(
  'partners/deleteOwner',
  async (id, { rejectWithValue }) => {
    try {
      await deleteOwnerApi(id);
      return id;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la suppression du propriétaire.'));
    }
  }
);

// ---- ShippingCompany Thunks ----
export const fetchShippingCompanies = createAsyncThunk(
  'partners/fetchShippingCompanies',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchShippingCompaniesApi();
      return data.results ?? data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Impossible de charger les compagnies.'));
    }
  }
);

export const createShippingCompany = createAsyncThunk(
  'partners/createShippingCompany',
  async (companyData, { rejectWithValue }) => {
    try {
      const data = await createShippingCompanyApi(companyData);
      return data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la création de la compagnie.'));
    }
  }
);

export const updateShippingCompany = createAsyncThunk(
  'partners/updateShippingCompany',
  async ({ id, ...companyData }, { rejectWithValue }) => {
    try {
      const data = await updateShippingCompanyApi(id, companyData);
      return data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la mise à jour de la compagnie.'));
    }
  }
);

export const deleteShippingCompany = createAsyncThunk(
  'partners/deleteShippingCompany',
  async (id, { rejectWithValue }) => {
    try {
      await deleteShippingCompanyApi(id);
      return id;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Échec de la suppression de la compagnie.'));
    }
  }
);

// ---- Slice ----
const partnersSlice = createSlice({
  name: 'partners',
  initialState: {
    owners: [],
    shippingCompanies: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearPartnersError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Owners ---
      .addCase(fetchOwners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOwners.fulfilled, (state, action) => {
        state.loading = false;
        state.owners = action.payload;
      })
      .addCase(fetchOwners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createOwner.fulfilled, (state, action) => {
        state.owners.push(action.payload);
        state.error = null;
      })
      .addCase(createOwner.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateOwner.fulfilled, (state, action) => {
        const idx = state.owners.findIndex((o) => o.id === action.payload.id);
        if (idx !== -1) state.owners[idx] = action.payload;
        state.error = null;
      })
      .addCase(updateOwner.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteOwner.fulfilled, (state, action) => {
        state.owners = state.owners.filter((o) => o.id !== action.payload);
      })

      // --- Shipping Companies ---
      .addCase(fetchShippingCompanies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShippingCompanies.fulfilled, (state, action) => {
        state.loading = false;
        state.shippingCompanies = action.payload;
      })
      .addCase(fetchShippingCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createShippingCompany.fulfilled, (state, action) => {
        state.shippingCompanies.push(action.payload);
        state.error = null;
      })
      .addCase(createShippingCompany.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateShippingCompany.fulfilled, (state, action) => {
        const idx = state.shippingCompanies.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) state.shippingCompanies[idx] = action.payload;
        state.error = null;
      })
      .addCase(updateShippingCompany.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteShippingCompany.fulfilled, (state, action) => {
        state.shippingCompanies = state.shippingCompanies.filter((s) => s.id !== action.payload);
      });
  },
});

export const { clearPartnersError } = partnersSlice.actions;
export default partnersSlice.reducer;