// Protege las rutas privadas: si no hay sesión redirige a /login. Solo controla la
// navegación; la seguridad real está en el backend, que valida el token en cada petición.

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}