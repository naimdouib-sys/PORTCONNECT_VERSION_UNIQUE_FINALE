import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

// ---- Login ----
export const login = createAsyncThunk('auth/login', async ({ username, password }, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/auth/login/', { username, password })
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    const me = await axiosInstance.get('/api/accounts/users/me/')
    return me.data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.detail || 'Erreur de connexion')
  }
})

// ---- Récupération du profil courant ----
export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async (_, thunkAPI) => {
  try {
    const { data } = await axiosInstance.get('/api/accounts/users/me/')
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.detail)
  }
})

// ---- Inscription ----
export const registerUser = createAsyncThunk('auth/registerUser', async (userData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/auth/register/', userData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data || "Erreur lors de l'inscription")
  }
})

// ---- Demande de réinitialisation de mot de passe ----
export const requestPasswordReset = createAsyncThunk(
  'auth/requestPasswordReset',
  async (email, thunkAPI) => {
    try {
      const { data } = await axiosInstance.post('/api/auth/password-reset/', { email })
      return data
    } catch (err) {
      const response = err.response?.data
      let message = "Erreur lors de l'envoi de l'e-mail"
      if (response) {
        if (response.detail) message = response.detail
        else if (typeof response === 'string') message = response
        else if (typeof response === 'object') {
          message = Object.values(response).flat().join(' ')
        }
      }
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// ---- Confirmation de réinitialisation de mot de passe ----
export const confirmPasswordReset = createAsyncThunk(
  'auth/confirmPasswordReset',
  async (resetData, thunkAPI) => {
    try {
      const { data } = await axiosInstance.post('/api/auth/password-reset-confirm/', resetData)
      return data
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || 'Échec de la réinitialisation')
    }
  }
)

// ---- Profile ----
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch('/api/accounts/me/', profileData)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const changePassword = createAsyncThunk('auth/changePassword', async (passwordData, thunkAPI) => {
  try {
    const { data } = await axiosInstance.post('/api/accounts/change-password/', passwordData)
    return data
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data)
  }
})

// ---- Slice ----
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: !!localStorage.getItem('access_token'),
    user: null,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_profile')
      state.isAuthenticated = false
      state.user = null
      state.loading = false
      state.error = null
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- Login ----
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.user = action.payload
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ---- fetchCurrentUser ----
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isAuthenticated = false
        state.user = null
      })

      // ---- Inscription ----
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ---- Password Reset Request ----
      .addCase(requestPasswordReset.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ---- Password Reset Confirm ----
      .addCase(confirmPasswordReset.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(confirmPasswordReset.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(confirmPasswordReset.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ---- Update Profile ----
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // ---- Change Password ----
      .addCase(changePassword.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer