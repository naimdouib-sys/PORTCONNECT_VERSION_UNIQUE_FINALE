import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchEmployeeStats = createAsyncThunk('employeeStats/fetch', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/operations/employee-stats/')
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

const employeeStatsSlice = createSlice({
  name: 'employeeStats',
  initialState: { stats: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployeeStats.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchEmployeeStats.fulfilled, (state, action) => {
        state.loading = false
        state.stats = action.payload
      })
      .addCase(fetchEmployeeStats.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export default employeeStatsSlice.reducer