import { Component } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import DoctorsPage from './pages/DoctorsPage';
import AboutPage from './pages/AboutPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import AuthPage from './pages/AuthPage';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#090b08] text-[#f5f5f0] p-6 flex items-center justify-center">
          <div className="max-w-xl w-full rounded-2xl border border-[#d4af37]/40 bg-[#12160d] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#d4af37]">
              Render Error Caught
            </h2>
            <p className="text-xs text-[#adb298] break-words">
              {this.state.error?.message || 'Unknown React error'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#d4af37] text-[#090b08] text-xs font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function ProtectedRoute({ children, allowedRoles, hideForAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-medium text-[#d4af37]">
        Loading session...
      </div>
    );
  }

  if (hideForAdmin && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (allowedRoles && !user) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-[#090b08] text-[#f5f5f0] selection:bg-[#d4af37] selection:text-[#090b08]">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route
                    path="/specialists"
                    element={
                      <ProtectedRoute hideForAdmin>
                        <DoctorsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/about"
                    element={
                      <ProtectedRoute hideForAdmin>
                        <AboutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route
                    path="/appointments"
                    element={
                      <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
                        <AppointmentsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/doctor/profile"
                    element={
                      <ProtectedRoute allowedRoles={['doctor']}>
                        <DoctorProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}