// Definición de rutas. /login es pública; el resto pasa por ProtectedRoute (exige sesión)
// y se muestra dentro de Layout (barra superior y menú lateral). Cualquier ruta
// desconocida redirige a /dashboard.
// En Render, el sitio estático necesita la regla Rewrite /* -> /index.html para que
// estas rutas funcionen al recargar la página.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import ProveedoresPage from './pages/ProveedoresPage';
import EntradasPage from './pages/EntradasPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/productos" element={<ProductsPage />} />
              <Route path="/proveedores" element={<ProveedoresPage />} />
              <Route path="/entradas" element={<EntradasPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}