// Path: src/App.tsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { queryClient } from './lib/queryClient';
import { useAuthStore } from './store/authStore';
import { useWorkspaceStore } from './store/workspaceStore';
import { api } from './lib/api';
import { initAuth } from './lib/firebase';

import { Login } from './pages/Login';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { Users } from './pages/Users';
import { AuditLogs } from './pages/AuditLogs';
import { Workspace } from './pages/Workspace';

export default function App() {
  const { setUser, setInitialized } = useAuthStore();
  const { setWorkspaceConnected, setNeedsAuth } = useWorkspaceStore();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setInitialized(true);
      }
    };
    checkAuth();
  }, [setUser, setInitialized]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => setWorkspaceConnected(true, user, token),
      () => setWorkspaceConnected(false, null, null)
    );
    return () => unsubscribe();
  }, [setWorkspaceConnected, setNeedsAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" richColors closeButton />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects/*" element={<Projects />} />
            <Route path="/users" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'MANAGER']}><Users /></ProtectedRoute>} />
            <Route path="/logs" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AuditLogs /></ProtectedRoute>} />
            <Route path="/workspace" element={<Workspace />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
