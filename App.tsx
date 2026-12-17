import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Login } from './pages/Login';
import { AppLayout } from './AppLayout';

import { ProtectedRoute } from './auth/ProtectedRoute';
import { ThemeProvider } from './context/ThemeContext';

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated && user) {
    switch (user.role) {
      case 'SUPER_ADMIN': return <Navigate to="/admin/dashboard" replace />;
      case 'LIBRARY_ADMIN': return <Navigate to="/library-admin/dashboard" replace />;
      case 'LIBRARIAN': return <Navigate to="/librarian/dashboard" replace />;
      case 'STUDENT': return <Navigate to="/student/dashboard" replace />;
      case 'FACULTY': return <Navigate to="/faculty/dashboard" replace />;
      default: return <Navigate to="/" replace />;
    }
  }
  return <>{children}</>;
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            } />
            
            <Route path="/*" element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            } />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;


