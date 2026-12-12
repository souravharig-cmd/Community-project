import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import ExploreEnergy from './pages/ExploreEnergy';
import EnergyCalculator from './pages/EnergyCalculator';
import SolarEstimator from './pages/SolarEstimator';
import GovernmentSchemes from './pages/GovernmentSchemes';
import Community from './pages/Community';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminAccess from './pages/AdminAccess';
import AdminPortalLayout from './components/AdminPortalLayout';

function AppRoutes() {
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith('/admin');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isAdminArea && <Navbar />}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ExploreEnergy />} />
          <Route path="/calculator" element={<EnergyCalculator />} />
          <Route path="/solar" element={<SolarEstimator />} />
          <Route path="/schemes" element={<GovernmentSchemes />} />
          <Route path="/community" element={<Community />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminPortalLayout>
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              </AdminPortalLayout>
            }
          />
          <Route
            path="/admin/login"
            element={
              <AdminPortalLayout>
                <AdminAccess mode="login" />
              </AdminPortalLayout>
            }
          />
          <Route
            path="/admin/register"
            element={
              <AdminPortalLayout>
                <AdminAccess mode="register" />
              </AdminPortalLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdminArea && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
