import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchAdminStats = createAsyncThunk('adminStats/fetch', async () => {
const { data } = await axiosInstance.get('/api/monitoring/audit-logs/?page_size=8')
  return data
})

export const fetchAuditLogsRecent = createAsyncThunk(
  'adminStats/fetchAuditLogsRecent',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/monitoring/audit-logs/?page_size=8');
      return response.data;
    } catch (error) {
      // Intercepter le 403 proprement pour éviter de faire planter l'application
      return rejectWithValue(error.response?.data || 'Accès refusé');
    }
  }
);

const adminStatsSlice = createSlice({
  name: 'adminStats',
  initialState: { stats: null, recentLogs: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminStats.pending, (state) => { state.loading = true })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false
        state.stats = action.payload
      })
      .addCase(fetchAuditLogsRecent.fulfilled, (state, action) => {
        state.recentLogs = action.payload
      })
  },
})

export default adminStatsSlice.reducer