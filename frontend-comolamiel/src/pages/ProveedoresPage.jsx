// Directorio de proveedores: alta, edición y baja. El botón Eliminar solo se muestra al
// Administrador, pero quien realmente lo impide es el backend (responde 403 a otros roles).

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Building2, Phone, Mail, UserCheck, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ProveedoresPage() {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'Administrador';

  const [proveedores, setProveedores] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProv, setEditingProv] = useState(null);
  const [formErrors, setFormErrors] = useState([]);
  const [actionMessage, setActionMessage] = useState(null);

  const [formData, setFormData] = useState({
    nombreEmpresa: '',
    contacto: '',
    telefono: '',
    email: '',
  });

  const fetchProveedores = async () => {
    try {
      const res = await api.get('/proveedores');
      setProveedores(res.data);
    } catch (error) {
      console.error('Error cargando proveedores:', error);
    }
  };

  useEffect(() => {
    fetchProveedores();
  }, []);

  const openCreate = () => {
    setEditingProv(null);
    setFormData({ nombreEmpresa: '', contacto: '', telefono: '', email: '' });
    setFormErrors([]);
    setModalOpen(true);
  };

  const openEdit = (prov) => {
    setEditingProv(prov);
    setFormData({
      nombreEmpresa: prov.nombreEmpresa,
      contacto: prov.contacto,
      telefono: prov.telefono,
      email: prov.email,
    });
    setFormErrors([]);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors([]);
    try {
      if (editingProv) {
        await api.put(`/proveedores/${editingProv._id}`, formData);
      } else {
        await api.post('/proveedores', formData);
      }
      setModalOpen(false);
      fetchProveedores();
    } catch (error) {
      const msg = error.response?.data?.message;
      setFormErrors(Array.isArray(msg) ? msg : [msg || 'Error al guardar proveedor']);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/proveedores/${id}`);
      fetchProveedores();
    } catch (error) {
      const msg = error.response?.data?.message;
      setActionMessage(Array.isArray(msg) ? msg[0] : 'No tienes permisos para eliminar proveedores');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">Directorio de Proveedores</h2>
          <p className="text-sm text-stone-500">
            Administración de suministros de Cafetería "Como la miel"
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus size={18} />
          Nuevo Proveedor
        </button>
      </div>

      {!isAdmin && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <ShieldAlert size={16} />
          <span>
            Sesión activa con rol <strong>Empleado</strong>: puedes registrar y actualizar proveedores, pero la baja de proveedores está restringida exclusivamente al rol <strong>Administrador</strong>.
          </span>
        </div>
      )}

      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {actionMessage}
        </div>
      )}

      {/* Tarjetas de Proveedores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {proveedores.map((prov) => (
          <div
            key={prov._id}
            className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-base">
                <Building2 size={18} />
                <span>{prov.nombreEmpresa}</span>
              </div>
              <div className="text-sm text-stone-600 space-y-1">
                <p className="flex items-center gap-2">
                  <UserCheck size={15} className="text-stone-400" />
                  <span>Contacto: <strong>{prov.contacto}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={15} className="text-stone-400" />
                  <span>{prov.telefono}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={15} className="text-stone-400" />
                  <span>{prov.email}</span>
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => openEdit(prov)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 font-medium text-xs transition"
              >
                <Pencil size={14} /> Editar
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleDelete(prov._id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium text-xs transition"
                >
                  <Trash2 size={14} /> Eliminar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Crear / Editar Proveedor */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-stone-900">
                {editingProv ? 'Actualizar Proveedor' : 'Registrar Nuevo Proveedor'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X size={20} />
              </button>
            </div>

            {formErrors.length > 0 && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs space-y-1">
                {formErrors.map((err, idx) => (
                  <p key={idx}>• {err}</p>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Nombre de la Empresa *</label>
                <input
                  type="text"
                  required
                  value={formData.nombreEmpresa}
                  onChange={(e) => setFormData({ ...formData, nombreEmpresa: e.target.value })}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Persona de Contacto *</label>
                <input
                  type="text"
                  required
                  value={formData.contacto}
                  onChange={(e) => setFormData({ ...formData, contacto: e.target.value })}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Teléfono (10 dígitos) *</label>
                  <input
                    type="text"
                    maxLength={10}
                    required
                    placeholder="4921234567"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Correo Electrónico *</label>
                  <input
                    type="email"
                    required
                    placeholder="ventas@proveedor.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold"
                >
                  {editingProv ? 'Guardar Cambios' : 'Registrar Proveedor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}