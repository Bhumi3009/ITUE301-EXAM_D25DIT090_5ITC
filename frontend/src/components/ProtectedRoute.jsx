import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// no token -> "/" ; wrong role (when a role is required) -> "/my-parcels"
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/my-parcels" replace />;

  return children;
}
