import { Navigate } from 'react-router-dom';
import EcoBot from './EcoBot';

/**
 * Client-side route guard. This is a UX layer, not security —
 * the backend enforces authorization on every request.
 * It prevents rendering pages the user has no token/role for.
 */
function readToken(role) {
  // Admin pages use a separate token key from citizen/vendor
  return role === 'ADMIN'
    ? localStorage.getItem('adminToken')
    : localStorage.getItem('token');
}

function decodePayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function ProtectedRoute({ role, children }) {
  const token = readToken(role);
  if (!token) return <Navigate to="/signin" replace />;

  const payload = decodePayload(token);
  if (!payload) return <Navigate to="/signin" replace />;

  // Expired token
  if (payload.exp && Date.now() >= payload.exp * 1000) {
    return <Navigate to="/signin" replace />;
  }

  // Wrong role for this area
  if (role && payload.role !== role) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}<EcoBot role={role} /></>;
}

export default ProtectedRoute;
