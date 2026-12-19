import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { store } from './app/store.js';
import { checkAuth } from './features/auth/authSlice.js';
import AppRoutes from './routes/AppRoutes.jsx';

function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Automatically verify HTTP-only cookie and hydrate user session
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
