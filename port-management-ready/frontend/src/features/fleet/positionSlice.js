import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance'

export const fetchBoatPositions = createAsyncThunk(
  'positions/fetchBoatPositions',
  async (boatId) => {
    const { data } = await axiosInstance.get(`/api/fleet/boats/${boatId}/positions/`)
    return { boatId, positions: data }
  }
)

const positionSlice = createSlice({
  name: 'positions',
  initialState: {
    byBoatId: {},       // { [boatId]: [positions historiques, du plus ancien au plus récent] }
    liveByBoatId: {},   // { [boatId]: dernière position reçue en temps réel }
    loading: false,
  },
  reducers: {
    // Déclenché par le WebSocket à chaque nouvelle position reçue
    receiveLivePosition: (state, action) => {
      const { boat_id, boat_name, latitude, longitude, speed, heading, recorded_at } = action.payload

      state.liveByBoatId[boat_id] = { boat_id, boat_name, latitude, longitude, speed, heading, recorded_at }

      // Ajoute aussi à l'historique pour prolonger la route tracée
      if (!state.byBoatId[boat_id]) state.byBoatId[boat_id] = []
      state.byBoatId[boat_id].push({ latitude, longitude, recorded_at })
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoatPositions.pending, (state) => { state.loading = true })
      .addCase(fetchBoatPositions.fulfilled, (state, action) => {
        state.loading = false
        // L'API retourne du plus récent au plus ancien (ordering='-recorded_at') -> on inverse pour tracer la route dans l'ordre chronologique
        state.byBoatId[action.payload.boatId] = [...action.payload.positions].reverse()
      })
  },
})

export const { receiveLivePosition } = positionSlice.actions
export default positionSlice.reducer