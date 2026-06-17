import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TelemetryState {
  data: any[];
  latestData: any | null;
  lastUpdated: string | null;
  loading: boolean;
}

const initialState: TelemetryState = {
  data: [],
  latestData: null,
  lastUpdated: null,
  loading: true,
};

const telemetrySlice = createSlice({
  name: 'telemetry',
  initialState,
  reducers: {
    setTelemetryData(state, action: PayloadAction<any[]>) {
      state.data = action.payload;
      if (action.payload.length > 0) {
        state.latestData = action.payload[0];
        if (action.payload[0].updatedAt) {
          state.lastUpdated = action.payload[0].updatedAt;
        }
      }
      state.loading = false;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    }
  },
});

export const { setTelemetryData, setLoading } = telemetrySlice.actions;
export default telemetrySlice.reducer;
