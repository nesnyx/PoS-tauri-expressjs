import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from "./pages/Login"
import ProtectedRoute from './ProtectedRoute';

// Halaman yang dilindungi
import Dashboard from './pages/Dashboard';
import Transaction from './pages/Transaction';
import Products from './pages/Products';
import Reports from './pages/Reports';
import Profile from './pages/Profile';

function App() {
  useEffect(() => {
    // Pastikan window.print() bisa diakses
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeprint', () => {
        // Jika perlu, force render struk
        document.getElementById('print-area').style.display = 'block';
      });
      window.addEventListener('afterprint', () => {
        document.getElementById('print-area').style.display = 'none';
      });
    }
  }, []);
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes with layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transaction"
          element={
            <ProtectedRoute>
              <Transaction />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown routes to dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;