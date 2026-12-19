import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { progressApi } from '../../api/featureApis.js';

export const fetchCourseProgress = createAsyncThunk(
  'progress/fetchCourseProgress',
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await progressApi.getProgress(courseId);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleLecture = createAsyncThunk(
  'progress/toggleLecture',
  async ({ courseId, lectureId }, { rejectWithValue }) => {
    try {
      const response = await progressApi.toggleLecture(courseId, lectureId);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  progress: null,
  completedLectures: [],
  progressPercentage: 0,
  totalLectures: 0,
  isCompleted: false,
  certificateUrl: null,
  loading: false,
  error: null
};

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearProgress: (state) => {
      state.progress = null;
      state.completedLectures = [];
      state.progressPercentage = 0;
      state.isCompleted = false;
      state.certificateUrl = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchCourseProgress
      .addCase(fetchCourseProgress.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCourseProgress.fulfilled, (state, action) => {
        state.loading = false;
        state.progress = action.payload.progress;
        state.completedLectures = action.payload.progress.completedLectures || [];
        state.progressPercentage = action.payload.progress.progressPercentage || 0;
        state.totalLectures = action.payload.totalLectures || 0;
        state.isCompleted = action.payload.progress.isCompleted || false;
        state.certificateUrl = action.payload.progress.certificateUrl || null;
      })
      .addCase(fetchCourseProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // toggleLecture
      .addCase(toggleLecture.fulfilled, (state, action) => {
        state.progress = action.payload.progress;
        state.completedLectures = action.payload.progress.completedLectures || [];
        state.progressPercentage = action.payload.progress.progressPercentage || 0;
        state.isCompleted = action.payload.progress.isCompleted || false;
        state.certificateUrl = action.payload.progress.certificateUrl || null;
      });
  }
});

export const { clearProgress } = progressSlice.actions;
export default progressSlice.reducer;
