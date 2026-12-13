// Pantalla de inicio de sesión. Valida que los campos no estén vacíos y muestra los
// mensajes de error que devuelve el backend.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signin, isAuthenticated, errors, setErrors, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrors(['Todos los campos son obligatorios']);
      return;
    }
    const ok = await signin({ email, password });
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-stone-100 to-amber-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-amber-200/70 p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-amber-600 text-white font-extrabold text-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
            CM
          </div>
          <h1 className="text-2xl font-bold text-stone-900">Cafetería "Como la miel"</h1>
          <p className="text-sm text-stone-500 mt-1">Control de Acceso al Sistema de Inventarios</p>
        </div>

        {errors.length > 0 && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm space-y-1">
            {errors.map((err, i) => (
              <div key={i} className="flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Correo Electrónico
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-3 text-stone-400" />
              <input
                type="email"
                placeholder="hector.barron@comolamiel.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-3 text-stone-400" />
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white font-semibold py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            {loading ? 'Verificando credenciales...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}