// src/features/company/companySlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchCompany = createAsyncThunk('company/fetch', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/companies/current/')
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

export const updateCompany = createAsyncThunk('company/update', async (formData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.patch('/api/companies/current/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

const companySlice = createSlice({
  name: 'company',
  initialState: { company: null, loading: false, revision: 0, pendingFetchId: null, fetchRevision: 0 },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompany.pending, (state, action) => {
        state.loading = true
        state.pendingFetchId = action.meta.requestId
        state.fetchRevision = state.revision
      })
      .addCase(fetchCompany.fulfilled, (state, action) => {
        // Ignore a GET response started before the last successful PATCH.
        if (action.meta.requestId !== state.pendingFetchId || state.fetchRevision !== state.revision) return
        state.loading = false
        state.company = action.payload
      })
      .addCase(fetchCompany.rejected, (state, action) => {
        if (action.meta.requestId === state.pendingFetchId) state.loading = false
      })
      .addCase(updateCompany.pending, (state) => { state.loading = true })
      .addCase(updateCompany.fulfilled, (state, action) => {
        state.loading = false
        state.revision += 1
        state.company = action.payload
      })
      .addCase(updateCompany.rejected, (state) => { state.loading = false })
  },
})

export default companySlice.reducer