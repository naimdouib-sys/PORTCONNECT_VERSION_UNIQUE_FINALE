import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchAgencies = createAsyncThunk('companies/fetchAgencies', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/companies/agencies/')
    return data.results || data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const createAgency = createAsyncThunk('companies/createAgency', async (agencyData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/companies/agencies/', agencyData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const updateAgency = createAsyncThunk('companies/updateAgency', async ({ id, ...data }, thunkAPI) => {
  try {
    const { data: res } = await axiosInstance.patch(`/api/companies/agencies/${id}/`, data)
    return res
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const deleteAgency = createAsyncThunk('companies/deleteAgency', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/companies/agencies/${id}/`)
    return id
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

const companiesSlice = createSlice({
  name: 'companies',
  initialState: {
    agencies: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCompaniesError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAgencies.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchAgencies.fulfilled, (state, action) => {
        state.loading = false
        state.agencies = action.payload
      })
      .addCase(fetchAgencies.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createAgency.fulfilled, (state, action) => {
        state.agencies.push(action.payload)
      })
      .addCase(updateAgency.fulfilled, (state, action) => {
        const idx = state.agencies.findIndex((a) => a.id === action.payload.id)
        if (idx !== -1) state.agencies[idx] = action.payload
      })
      .addCase(deleteAgency.fulfilled, (state, action) => {
        state.agencies = state.agencies.filter((a) => a.id !== action.payload)
      })
  },
})

export const { clearCompaniesError } = companiesSlice.actions
export default companiesSlice.reducer