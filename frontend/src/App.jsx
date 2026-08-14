import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthProvider, { useAuth } from './context/AuthContext';
import SocketProvider from './context/SocketContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PegawaiDashboard from './pages/pegawai/Dashboard';
import PegawaiTicketDetail from './pages/pegawai/TicketDetail';
import AdminDashboard from './pages/admin/Dashboard';
import AdminTicketDetail from './pages/admin/TicketDetail';

function AppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? (
          <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />
        ) : (
          <LoginPage />
        )
      } />
      <Route path="/register" element={
        isAuthenticated ? (
          <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />
        ) : (
          <RegisterPage />
        )
      } />

      {/* Protected Routes with Layout */}
      <Route element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        {/* Pegawai Routes */}
        <Route path="/dashboard" element={<PegawaiDashboard />} />
        <Route path="/tickets/:id" element={<PegawaiTicketDetail />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/tickets/:id" element={
          <ProtectedRoute adminOnly>
            <AdminTicketDetail />
          </ProtectedRoute>
        } />
      </Route>

      {/* Default Redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
