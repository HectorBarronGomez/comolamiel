// Estructura común de las páginas privadas: barra superior (usuario, rol y cerrar sesión),
// menú lateral y el área donde React Router dibuja la página actual (<Outlet />).
// Para agregar un módulo nuevo al menú, añadirlo en navItems y su ruta en App.jsx.

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Truck, ArrowDownToLine, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/productos', label: 'Productos', icon: Package },
    { to: '/proveedores', label: 'Proveedores', icon: Truck },
    { to: '/entradas', label: 'Entradas Almacén', icon: ArrowDownToLine },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      {/* Navbar superior */}
      <header className="bg-amber-900 text-white shadow-md px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500 flex items-center justify-center font-extrabold text-amber-950 text-lg">
            CM
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Cafetería "Como la miel"</h1>
            <p className="text-xs text-amber-200">Sistema de Gestión de Inventarios</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold">{user?.nombre}</p>
            <span
              className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                user?.rol === 'Administrador'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  : 'bg-stone-700 text-stone-200'
              }`}
            >
              {user?.rol === 'Administrador' ? <ShieldCheck size={12} /> : <User size={12} />}
              {user?.rol}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition"
          >
            <LogOut size={16} />
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Contenedor principal */}
      <div className="flex flex-1">
        {/* Sidebar lateral */}
        <aside className="w-60 bg-white border-r border-stone-200 p-4 hidden md:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 px-3 mb-3">
            Módulos del Sistema
          </p>
          <nav className="space-y-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-100 text-amber-900 font-semibold'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Área de contenido */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}