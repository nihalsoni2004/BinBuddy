import { BrowserRouter, Routes, Route } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';

// Admin
import UsersPage from './pages/UsersPage';
import UnifiedLogin from './pages/UnifiedLogin';
import LandingPage from './pages/LandingPage';
import BookingsPage from './pages/BookingsPage';
import VendorsPage from './pages/VendorsPage';
import AdminLayout from './components/AdminLayout';
import CategoriesPage from './pages/CategoriesPage';
import ReportsPage from './pages/ReportsPage';
import NotFoundPage from './pages/NotFoundPage';

// Citizen routes
import CitizenProfile from './pages/citizen/CitizenProfile';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CitizenRegister from './pages/citizen/Register';

// Vendor routes
import VendorRegister from './pages/vendor/VendorRegister';
import VendorDashboard from './pages/vendor/VendorDashboard';
import RequestDetail from './pages/vendor/RequestDetail';
import VendorProfile from './pages/vendor/VendorProfile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ---- Public ---- */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<UnifiedLogin />} />
        <Route path="/register" element={<CitizenRegister />} />
        <Route path="/vendor/register" element={<VendorRegister />} />

        {/* ---- Citizen (protected) ---- */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="CITIZEN">
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute role="CITIZEN">
              <CitizenProfile />
            </ProtectedRoute>
          }
        />

        {/* ---- Vendor (protected) ---- */}
        <Route
          path="/vendor/dashboard"
          element={
            <ProtectedRoute role="VENDOR">
              <VendorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/requests/:bookingId"
          element={
            <ProtectedRoute role="VENDOR">
              <RequestDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/profile"
          element={
            <ProtectedRoute role="VENDOR">
              <VendorProfile />
            </ProtectedRoute>
          }
        />

        {/* ---- Admin (protected, wrapped in AdminLayout sidebar) ---- */}
        <Route
          element={
            <ProtectedRoute role="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/bookings" element={<BookingsPage />} />
          <Route path="/admin/vendors" element={<VendorsPage />} />
          <Route path="/admin/categories" element={<CategoriesPage />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
