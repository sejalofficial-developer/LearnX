import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice.js';
import courseReducer from '../features/course/courseSlice.js';
import progressReducer from '../features/progress/progressSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    course: courseReducer,
    progress: progressReducer
  },
  devTools: process.env.NODE_ENV !== 'production'
});

export default store;
