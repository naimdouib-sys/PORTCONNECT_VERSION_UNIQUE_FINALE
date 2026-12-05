import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

/**
 * Extract a human-readable error message from a DRF validation error response.
 */
const extractError = (payload) => {
  if (!payload) return 'An unknown error occurred'
  if (typeof payload === 'string') return payload
  if (payload.detail) return payload.detail
  if (payload.non_field_errors) return payload.non_field_errors.join('; ')
  const parts = Object.entries(payload).map(([key, msgs]) => {
    const msg = Array.isArray(msgs) ? msgs.join(', ') : String(msgs)
    return `${key}: ${msg}`
  })
  return parts.join('; ') || 'Validation error'
}

// ── Voyages ───────────────────────────────────────────────────────────

export const fetchVoyages = createAsyncThunk('operations/fetchVoyages', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/voyages/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const createVoyage = createAsyncThunk('operations/createVoyage', async (voyageData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/operations/voyages/', voyageData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const updateVoyage = createAsyncThunk('operations/updateVoyage', async ({ id, ...data }, thunkAPI) => {
  try {
    const { data: res } = await axiosInstance.patch(`/api/operations/voyages/${id}/`, data)
    return res
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const deleteVoyage = createAsyncThunk('operations/deleteVoyage', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/operations/voyages/${id}/`)
    return id
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Arrivals ──────────────────────────────────────────────────────────

export const fetchArrivals = createAsyncThunk('operations/fetchArrivals', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/arrivals/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const planArrival = createAsyncThunk('operations/planArrival', async (arrivalData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/operations/arrivals/', arrivalData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const updateArrival = createAsyncThunk('operations/updateArrival', async ({ id, ...data }, thunkAPI) => {
  try {
    const { data: res } = await axiosInstance.patch(`/api/operations/arrivals/${id}/`, data)
    return res
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const deleteArrival = createAsyncThunk('operations/deleteArrival', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/operations/arrivals/${id}/`)
    return id
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Stopovers ─────────────────────────────────────────────────────────

export const fetchStopovers = createAsyncThunk('operations/fetchStopovers', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/stopovers/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const createStopover = createAsyncThunk('operations/createStopover', async (stopoverData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/operations/stopovers/', stopoverData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Berth Slots ───────────────────────────────────────────────────────

export const fetchBerthSlots = createAsyncThunk('operations/fetchBerthSlots', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/berth-slots/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Reservations (liées à BerthSlot) ────────────────────────────────

export const fetchReservations = createAsyncThunk('operations/fetchReservations', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/reservations/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const createReservation = createAsyncThunk('operations/createReservation', async (reservationData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/operations/reservations/', reservationData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const updateReservation = createAsyncThunk('operations/updateReservation', async ({ id, ...data }, thunkAPI) => {
  try {
    const { data: res } = await axiosInstance.patch(`/api/operations/reservations/${id}/`, data)
    return res
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const deleteReservation = createAsyncThunk('operations/deleteReservation', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/operations/reservations/${id}/`)
    return id
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Docks ────────────────────────────────────────────────────────────

export const fetchDocks = createAsyncThunk('operations/fetchDocks', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/docks/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ── Slice ─────────────────────────────────────────────────────────────

const operationsSlice = createSlice({
  name: 'operations',
  initialState: {
    voyages: [],
    arrivals: [],
    stopovers: [],
    reservations: [],
    berthSlots: [],
    docks: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearOperationsError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Voyages ──────────────────────────────────────────────────
      .addCase(fetchVoyages.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchVoyages.fulfilled, (state, action) => {
        state.loading = false
        state.voyages = action.payload
      })
      .addCase(fetchVoyages.rejected, (state, action) => {
        state.loading = false
        state.error = extractError(action.payload)
      })
      .addCase(createVoyage.fulfilled, (state, action) => {
        state.voyages.push(action.payload)
      })
      .addCase(createVoyage.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(updateVoyage.fulfilled, (state, action) => {
        const idx = state.voyages.findIndex((v) => v.id === action.payload.id)
        if (idx !== -1) state.voyages[idx] = action.payload
      })
      .addCase(updateVoyage.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(deleteVoyage.fulfilled, (state, action) => {
        state.voyages = state.voyages.filter((v) => v.id !== action.payload)
      })
      .addCase(deleteVoyage.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      // ── Arrivals ─────────────────────────────────────────────────
      .addCase(fetchArrivals.fulfilled, (state, action) => {
        state.arrivals = action.payload
      })
      .addCase(planArrival.fulfilled, (state, action) => {
        state.arrivals.push(action.payload)
      })
      .addCase(planArrival.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(updateArrival.fulfilled, (state, action) => {
        const idx = state.arrivals.findIndex((a) => a.id === action.payload.id)
        if (idx !== -1) state.arrivals[idx] = action.payload
      })
      .addCase(updateArrival.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(deleteArrival.fulfilled, (state, action) => {
        state.arrivals = state.arrivals.filter((a) => a.id !== action.payload)
      })
      .addCase(deleteArrival.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      // ── Stopovers ────────────────────────────────────────────────
      .addCase(fetchStopovers.fulfilled, (state, action) => {
        state.stopovers = action.payload
      })
      .addCase(createStopover.fulfilled, (state, action) => {
        state.stopovers.push(action.payload)
      })
      .addCase(createStopover.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      // ── Berth Slots ──────────────────────────────────────────────
      .addCase(fetchBerthSlots.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchBerthSlots.fulfilled, (state, action) => {
        state.loading = false
        state.berthSlots = action.payload
      })
      .addCase(fetchBerthSlots.rejected, (state, action) => {
        state.loading = false
        state.error = extractError(action.payload)
      })
      // ── Reservations ─────────────────────────────────────────────
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.reservations = action.payload
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.reservations.push(action.payload)
      })
      .addCase(updateReservation.fulfilled, (state, action) => {
        const idx = state.reservations.findIndex((r) => r.id === action.payload.id)
        if (idx !== -1) state.reservations[idx] = action.payload
      })
      .addCase(deleteReservation.fulfilled, (state, action) => {
        state.reservations = state.reservations.filter((r) => r.id !== action.payload)
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(updateReservation.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      .addCase(deleteReservation.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
      // ── Docks ────────────────────────────────────────────────────
      .addCase(fetchDocks.fulfilled, (state, action) => {
        state.docks = action.payload
      })
      .addCase(fetchDocks.rejected, (state, action) => {
        state.error = extractError(action.payload)
      })
  },
})

export const { clearOperationsError } = operationsSlice.actions
export default operationsSlice.reducer