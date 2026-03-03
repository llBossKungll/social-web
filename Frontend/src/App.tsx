import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import FeedPage from './pages/Feed/FeedPage';
import ProfilePage from './pages/Profile/ProfilePage';
import DashboardPage from './pages/Admin/DashboardPage';
import AuditLogsPage from './pages/Admin/AuditLogsPage';
import StatsPage from './pages/Academic/StatsPage';
import ChatPage from './pages/Chat/ChatPage';
import SearchPage from './pages/Search/SearchPage';
import AcademicStatusPage from './pages/Academic/AcademicStatusPage';
import DepartmentsPage from './pages/Departments/DepartmentsPage';





const queryClient = new QueryClient();

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: number[] }) => {
  const { token, user } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;

  if (allowedRoles && user && !allowedRoles.includes(user.roleId)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes Wrapper */}
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<FeedPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="academic-status" element={<AcademicStatusPage />} />
            <Route path="departments" element={<DepartmentsPage />} />


            {/* Admin Only Routes */}
            <Route path="admin" element={
              <ProtectedRoute allowedRoles={[3]}>
                <DashboardPage />
              </ProtectedRoute>
            } />
            <Route path="audit-logs" element={
              <ProtectedRoute allowedRoles={[3]}>
                <AuditLogsPage />
              </ProtectedRoute>
            } />

            {/* Teacher/Admin Routes */}
            <Route path="stats" element={
              <ProtectedRoute allowedRoles={[2, 3]}>
                <StatsPage />
              </ProtectedRoute>
            } />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
