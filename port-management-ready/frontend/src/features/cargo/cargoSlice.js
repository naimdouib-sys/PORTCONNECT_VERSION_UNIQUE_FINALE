import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

const extractError = (payload) => {
  if (!payload) return 'Erreur inconnue'
  if (typeof payload === 'string') return payload
  if (payload.detail) return payload.detail
  const parts = Object.entries(payload).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
  return parts.join(' | ')
}

// ── Cargos ──
export const fetchCargos = createAsyncThunk('cargo/fetchCargos', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/cargo/cargos/')
    return data.results || data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const createCargo = createAsyncThunk('cargo/createCargo', async (cargoData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/cargo/cargos/', cargoData)
    return data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const updateCargo = createAsyncThunk('cargo/updateCargo', async ({ id, ...data }, thunkAPI) => {
  try {
    const { data: res } = await axiosInstance.patch(`/api/cargo/cargos/${id}/`, data)
    return res
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const deleteCargo = createAsyncThunk('cargo/deleteCargo', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/cargo/cargos/${id}/`)
    return id
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

// ── Products ──
export const fetchProducts = createAsyncThunk('cargo/fetchProducts', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/cargo/products/')
    return data.results || data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const createProduct = createAsyncThunk('cargo/createProduct', async (productData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/cargo/products/', productData)
    return data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const updateProduct = createAsyncThunk('cargo/updateProduct', async ({ id, ...productData }, thunkAPI) => {
  try {
    const { data } = await axiosInstance.patch(`/api/cargo/products/${id}/`, productData)
    return data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const deleteProduct = createAsyncThunk('cargo/deleteProduct', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/cargo/products/${id}/`)
    return id
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

// ── CargoProduct (association produit <-> cargaison) ──
export const addCargoProduct = createAsyncThunk('cargo/addCargoProduct', async (payload, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/cargo/cargo-products/', payload)
    return data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const deleteCargoProduct = createAsyncThunk('cargo/deleteCargoProduct', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/cargo/cargo-products/${id}/`)
    return id
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

// ── Containers ──
export const fetchContainers = createAsyncThunk('cargo/fetchContainers', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/cargo/containers/')
    return data.results || data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const addContainer = createAsyncThunk('cargo/addContainer', async (containerData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/cargo/containers/', containerData)
    return data
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

export const deleteContainer = createAsyncThunk('cargo/deleteContainer', async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/api/cargo/containers/${id}/`)
    return id
  } catch (err) { return thunkAPI.rejectWithValue(err.response?.data) }
})

const cargoSlice = createSlice({
  name: 'cargo',
  initialState: {
    cargos: [],
    products: [],
    containers: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCargoError(state) { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCargos.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchCargos.fulfilled, (state, action) => { state.loading = false; state.cargos = action.payload })
      .addCase(fetchCargos.rejected, (state, action) => { state.loading = false; state.error = extractError(action.payload) })
      .addCase(createCargo.fulfilled, (state, action) => { state.cargos.unshift(action.payload) })
      .addCase(createCargo.rejected, (state, action) => { state.error = extractError(action.payload) })
      .addCase(updateCargo.fulfilled, (state, action) => {
        const idx = state.cargos.findIndex((c) => c.id === action.payload.id)
        if (idx !== -1) state.cargos[idx] = action.payload
      })
      .addCase(updateCargo.rejected, (state, action) => { state.error = extractError(action.payload) })
      .addCase(deleteCargo.fulfilled, (state, action) => {
        state.cargos = state.cargos.filter((c) => c.id !== action.payload)
      })
      
      // Products
      .addCase(fetchProducts.fulfilled, (state, action) => { state.products = action.payload })
      .addCase(createProduct.fulfilled, (state, action) => { state.products.unshift(action.payload) })
      .addCase(createProduct.rejected, (state, action) => { state.error = extractError(action.payload) })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p.id === action.payload.id)
        if (idx !== -1) state.products[idx] = action.payload
      })
      .addCase(updateProduct.rejected, (state, action) => { state.error = extractError(action.payload) })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload)
      })
      .addCase(deleteProduct.rejected, (state, action) => { state.error = extractError(action.payload) })

      // Containers
      .addCase(fetchContainers.fulfilled, (state, action) => { state.containers = action.payload })
      .addCase(addContainer.fulfilled, (state, action) => { state.containers.unshift(action.payload) })
      .addCase(deleteContainer.fulfilled, (state, action) => {
        state.containers = state.containers.filter((c) => c.id !== action.payload)
      })
  },
})

export const { clearCargoError } = cargoSlice.actions
export default cargoSlice.reducer