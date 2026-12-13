// Entradas de almacén: formulario para registrar mercancía recibida e historial.
// Nota: la columna "Stock Resultante" muestra el stock ACTUAL del producto (viene del
// populate), no el que tenía justo después de cada entrada.

import { useEffect, useState } from 'react';
import { ArrowDownToLine, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/axios';

export default function EntradasPage() {
  const [productos, setProductos] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [entradas, setEntradas] = useState([]);

  const [productoId, setProductoId] = useState('');
  const [proveedorId, setProveedorId] = useState('');
  const [cantidad, setCantidad] = useState('');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAll = async () => {
    try {
      const [resProd, resProv, resEnt] = await Promise.all([
        api.get('/productos'),
        api.get('/proveedores'),
        api.get('/entradas'),
      ]);
      setProductos(resProd.data);
      setProveedores(resProv.data);
      setEntradas(resEnt.data);
    } catch (error) {
      console.error('Error cargando datos de entradas:', error);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.post('/entradas', {
        productoId,
        proveedorId,
        cantidad: Number(cantidad),
      });
      setSuccessMsg(
        `${res.data.message}. Nuevo stock disponible en almacén: ${res.data.nuevoStockProducto} unidades.`
      );
      setCantidad('');
      loadAll();
    } catch (error) {
      const msg = error.response?.data?.message;
      setErrorMsg(Array.isArray(msg) ? msg[0] : 'Error al registrar la entrada');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Registro de Entradas de Inventario</h2>
        <p className="text-sm text-stone-500">
          Registra recepciones de mercancía e incrementa automáticamente el stock del producto
        </p>
      </div>

      {/* Formulario de Nueva Entrada */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
        <h3 className="font-semibold text-stone-800 mb-4">Nueva Entrada al Almacén</h3>

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">Producto *</label>
            <select
              required
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="">Selecciona un producto...</option>
              {productos.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.nombre} (Stock actual: {p.stockActual})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">Proveedor *</label>
            <select
              required
              value={proveedorId}
              onChange={(e) => setProveedorId(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="">Selecciona un proveedor...</option>
              {proveedores.map((prov) => (
                <option key={prov._id} value={prov._id}>
                  {prov.nombreEmpresa}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">Cantidad Recibida *</label>
            <input
              type="number"
              min="1"
              required
              placeholder="Ej. 20"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-sm transition"
          >
            <ArrowDownToLine size={18} />
            Confirmar Entrada
          </button>
        </form>
      </div>

      {/* Tabla de Historial de Entradas */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200">
          <h3 className="font-semibold text-stone-800">Historial de Abastecimientos</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-stone-600 border-b border-stone-200">
              <tr>
                <th className="py-3 px-6">Fecha y Hora</th>
                <th className="py-3 px-6">Producto</th>
                <th className="py-3 px-6">Proveedor</th>
                <th className="py-3 px-6">Cantidad Ingresada</th>
                <th className="py-3 px-6">Stock Resultante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {entradas.map((ent) => (
                <tr key={ent._id} className="hover:bg-stone-50">
                  <td className="py-3 px-6 text-stone-600">
                    {new Date(ent.fecha).toLocaleString('es-MX')}
                  </td>
                  <td className="py-3 px-6 font-semibold text-stone-900">
                    {ent.productoId?.nombre || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-stone-600">
                    {ent.proveedorId?.nombreEmpresa || 'N/A'}
                  </td>
                  <td className="py-3 px-6">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      +{ent.cantidad} unidades
                    </span>
                  </td>
                  <td className="py-3 px-6 font-bold text-stone-800">
                    {ent.productoId?.stockActual ?? '-'} uds.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}