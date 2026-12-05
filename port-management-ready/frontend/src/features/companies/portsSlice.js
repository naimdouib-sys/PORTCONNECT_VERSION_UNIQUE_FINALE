import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchPorts = createAsyncThunk('ports/fetchPorts', async (_, thunkAPI) => {
  try {
    // Load every page so the existing grid and country filters see all ports.
    const ports = []
    let page = 1
    while (true) {
      const { data } = await axiosInstance.get('/api/companies/ports/', {
        params: { page, page_size: 250 },
      })
      if (Array.isArray(data)) return data
      ports.push(...(data.results || []))
      if (!data.next) break
      page += 1
    }
    return ports
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data || 'Failed to fetch ports')
  }
})

export const fetchPortInfrastructure = createAsyncThunk(
  'ports/fetchPortInfrastructure',
  async (portId, thunkAPI) => {
    try {
      const { data } = await axiosInstance.get(
        `/api/companies/ports/${portId}/infrastructure/`
      )
      return data
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to fetch infrastructure')
    }
  }
)

// ── Port CRUD (create) ─────────────────────────────────────────
export const createPort = createAsyncThunk(
  'ports/createPort',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/api/companies/ports/', formData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Erreur réseau')
    }
  }
)
// ── BerthSlot CRUD ─────────────────────────────────────────────────────

export const createBerthSlot = createAsyncThunk(
  'ports/createBerthSlot',
  async (slotData, thunkAPI) => {
    try {
      const { data } = await axiosInstance.post('/api/operations/berth-slots/', slotData)
      return data
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to create berth slot')
    }
  }
)

export const updateBerthSlot = createAsyncThunk(
  'ports/updateBerthSlot',
  async ({ id, ...slotData }, thunkAPI) => {
    try {
      const { data } = await axiosInstance.patch(`/api/operations/berth-slots/${id}/`, slotData)
      return data
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to update berth slot')
    }
  }
)

export const deleteBerthSlot = createAsyncThunk(
  'ports/deleteBerthSlot',
  async (id, thunkAPI) => {
    try {
      await axiosInstance.delete(`/api/operations/berth-slots/${id}/`)
      return id
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to delete berth slot')
    }
  }
)

// ── Dock CRUD ─────────────────────────────────────────────────────

export const createDock = createAsyncThunk(
  'ports/createDock',
  async (dockData, thunkAPI) => {
    try {
      const { data } = await axiosInstance.post('/api/operations/docks/', dockData)
      return data
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to create dock')
    }
  }
)

export const deleteDock = createAsyncThunk(
  'ports/deleteDock',
  async (id, thunkAPI) => {
    try {
      await axiosInstance.delete(`/api/operations/docks/${id}/`)
      return id
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Failed to delete dock')
    }
  }
)

// ── Slice ──────────────────────────────────────────────────────────────

const portsSlice = createSlice({
  name: 'ports',
  initialState: {
    ports: [],
    infrastructure: null,
    loading: false,
    error: null,
    slotLoading: false,
    dockLoading: false,
  },
  reducers: {
    clearPortsError(state) {
      state.error = null
    },
    clearInfrastructure(state) {
      state.infrastructure = null
    },
  },
  extraReducers: (builder) => {
    builder
      // ── fetchPorts ─────────────────────────────────────────────────
      .addCase(fetchPorts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPorts.fulfilled, (state, action) => {
        state.loading = false
        state.ports = action.payload
      })
      .addCase(fetchPorts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // ── createPort ──────────────────────────────────────────────
      .addCase(createPort.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createPort.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(createPort.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // ── fetchPortInfrastructure ────────────────────────────────────
      .addCase(fetchPortInfrastructure.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPortInfrastructure.fulfilled, (state, action) => {
        state.loading = false
        state.infrastructure = action.payload
      })
      .addCase(fetchPortInfrastructure.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // ── createBerthSlot ────────────────────────────────────────────
      .addCase(createBerthSlot.pending, (state) => {
        state.slotLoading = true
        state.error = null
      })
      .addCase(createBerthSlot.fulfilled, (state) => {
        state.slotLoading = false
      })
      .addCase(createBerthSlot.rejected, (state, action) => {
        state.slotLoading = false
        state.error = action.payload
      })
      // ── updateBerthSlot ────────────────────────────────────────────
      .addCase(updateBerthSlot.pending, (state) => {
        state.slotLoading = true
        state.error = null
      })
      .addCase(updateBerthSlot.fulfilled, (state) => {
        state.slotLoading = false
      })
      .addCase(updateBerthSlot.rejected, (state, action) => {
        state.slotLoading = false
        state.error = action.payload
      })
      // ── deleteBerthSlot ────────────────────────────────────────────
      .addCase(deleteBerthSlot.pending, (state) => {
        state.slotLoading = true
        state.error = null
      })
      .addCase(deleteBerthSlot.fulfilled, (state) => {
        state.slotLoading = false
      })
      .addCase(deleteBerthSlot.rejected, (state, action) => {
        state.slotLoading = false
        state.error = action.payload
      })
      // ── createDock ───────────────────────────────────────────────
      .addCase(createDock.pending, (state) => {
        state.dockLoading = true
        state.error = null
      })
      .addCase(createDock.fulfilled, (state) => {
        state.dockLoading = false
      })
      .addCase(createDock.rejected, (state, action) => {
        state.dockLoading = false
        state.error = action.payload
      })
      // ── deleteDock ───────────────────────────────────────────────
      .addCase(deleteDock.pending, (state) => {
        state.dockLoading = true
        state.error = null
      })
      .addCase(deleteDock.fulfilled, (state) => {
        state.dockLoading = false
      })
      .addCase(deleteDock.rejected, (state, action) => {
        state.dockLoading = false
        state.error = action.payload
      })
  },
})

export const { clearPortsError, clearInfrastructure } = portsSlice.actions
export default portsSlice.reducer
