import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { courseApi } from '../../api/courseApi.js';

export const fetchCourses = createAsyncThunk(
  'course/fetchCourses',
  async (params, { rejectWithValue }) => {
    try {
      const response = await courseApi.getAllCourses(params);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCourseBySlug = createAsyncThunk(
  'course/fetchCourseBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await courseApi.getCourseBySlug(slug);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  courses: [],
  totalCourses: 0,
  totalPages: 1,
  currentPage: 1,
  activeCourse: null,
  hasFullAccess: false,
  loading: false,
  error: null,
  filters: {
    search: '',
    category: 'All',
    level: 'All Levels',
    sort: 'newest',
    minPrice: '',
    maxPrice: ''
  }
};

const courseSlice = createSlice({
  name: 'course',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearActiveCourse: (state) => {
      state.activeCourse = null;
      state.hasFullAccess = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchCourses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.totalCourses = action.payload.pagination.totalCourses;
        state.totalPages = action.payload.pagination.totalPages;
        state.currentPage = action.payload.pagination.currentPage;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchCourseBySlug
      .addCase(fetchCourseBySlug.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourseBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.activeCourse = action.payload.course;
        state.hasFullAccess = action.payload.hasFullAccess;
      })
      .addCase(fetchCourseBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setFilters, resetFilters, clearActiveCourse } = courseSlice.actions;
export default courseSlice.reducer;
