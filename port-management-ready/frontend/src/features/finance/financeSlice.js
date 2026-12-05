import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

const message = (err) => {
  const payload = err?.response?.data
  return typeof payload?.detail === 'string' ? payload.detail
    : payload ? JSON.stringify(payload) : 'Une erreur est survenue.'
}

export const fetchInvoices = createAsyncThunk('finance/fetchInvoices', async (params = {}, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/finance/invoices/', { params })
    return { results: data.results || data, count: data.count ?? data.length, next: data.next }
  } catch (err) { return thunkAPI.rejectWithValue(message(err)) }
})
export const fetchFinanceSummary = createAsyncThunk('finance/summary', async (_, thunkAPI) => {
  try { return (await axiosInstance.get('/api/finance/invoices/summary/')).data }
  catch (err) { return thunkAPI.rejectWithValue(message(err)) }
})
export const generateInvoice = createAsyncThunk('finance/generateInvoice', async (payload, thunkAPI) => {
  try { return (await axiosInstance.post('/api/finance/invoices/', payload)).data }
  catch (err) { return thunkAPI.rejectWithValue(message(err)) }
})
export const validateInvoice = createAsyncThunk('finance/validateInvoice', async (id, thunkAPI) => {
  try { return (await axiosInstance.post(`/api/finance/invoices/${id}/validate_invoice/`)).data }
  catch (err) { return thunkAPI.rejectWithValue(message(err)) }
})
const slice = createSlice({
  name: 'finance',
  initialState: { invoices: [], total: 0, summary: null, loading: false, error: null },
  reducers: { clearFinanceError(state) { state.error = null } },
  extraReducers: (builder) => {
    builder.addCase(fetchInvoices.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.loading = false; state.invoices = action.payload.results; state.total = action.payload.count
      })
      .addCase(fetchInvoices.rejected, (state, action) => { state.loading = false; state.error = action.payload })
      .addCase(fetchFinanceSummary.fulfilled, (state, action) => { state.summary = action.payload })
      .addCase(fetchFinanceSummary.rejected, (state, action) => { state.error = action.payload })
      .addCase(generateInvoice.pending, (state) => { state.loading = true; state.error = null })
      .addCase(generateInvoice.fulfilled, (state, action) => { state.loading = false; state.invoices.unshift(action.payload); state.total += 1 })
      .addCase(generateInvoice.rejected, (state, action) => { state.loading = false; state.error = action.payload })
      .addCase(validateInvoice.fulfilled, (state, action) => {
        const index = state.invoices.findIndex((inv) => inv.id === action.payload.id)
        if (index >= 0) state.invoices[index] = action.payload
      })
      .addCase(validateInvoice.rejected, (state, action) => { state.error = action.payload })
  },
})
export const { clearFinanceError } = slice.actions
export default slice.reducer
