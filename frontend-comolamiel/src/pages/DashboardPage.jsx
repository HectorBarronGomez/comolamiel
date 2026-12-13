// Panel General: métricas del inventario y últimas entradas.
// El umbral de stock bajo (10 unidades) también está en ProductsPage.jsx; si se cambia,
// actualizarlo en ambos archivos.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, AlertTriangle, Truck, ArrowDownToLine } from 'lucide-react';
import api from '../api/axios';

export default function DashboardPage() {
  const [productos, setProductos] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [entradas, setEntradas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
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
        console.error('Error al cargar métricas:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const stockBajo = productos.filter((p) => p.stockActual <= 10);

  if (loading) {
    return <p className="text-stone-500 text-sm">Cargando resumen del inventario...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Panel General (Dashboard)</h2>
        <p className="text-sm text-stone-500">Resumen operativo en tiempo real de Cafetería "Como la miel"</p>
      </div>

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-100 text-amber-700">
            <Package size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium">Total Productos</p>
            <p className="text-2xl font-bold text-stone-900">{productos.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-lg bg-red-100 text-red-700">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium">Alerta Stock Bajo (≤ 10)</p>
            <p className="text-2xl font-bold text-red-600">{stockBajo.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-100 text-emerald-700">
            <Truck size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium">Proveedores Activos</p>
            <p className="text-2xl font-bold text-stone-900">{proveedores.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-100 text-blue-700">
            <ArrowDownToLine size={24} />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium">Entradas Registradas</p>
            <p className="text-2xl font-bold text-stone-900">{entradas.length}</p>
          </div>
        </div>
      </div>

      {/* Tabla de últimos movimientos */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h3 className="font-semibold text-stone-800">Últimas Entradas de Almacén</h3>
          <Link to="/entradas" className="text-sm font-medium text-amber-700 hover:underline">
            Registrar nueva entrada →
          </Link>
        </div>

        {entradas.length === 0 ? (
          <p className="p-6 text-sm text-stone-500">Aún no hay entradas registradas en el almacén.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-600 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-6">Fecha</th>
                  <th className="py-3 px-6">Producto</th>
                  <th className="py-3 px-6">Proveedor</th>
                  <th className="py-3 px-6">Cantidad Recibida</th>
                  <th className="py-3 px-6">Stock Actual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {entradas.slice(0, 5).map((item) => (
                  <tr key={item._id} className="hover:bg-stone-50">
                    <td className="py-3 px-6 text-stone-600">
                      {new Date(item.fecha).toLocaleDateString('es-MX')}
                    </td>
                    <td className="py-3 px-6 font-medium text-stone-900">
                      {item.productoId?.nombre || 'Producto eliminado'}
                    </td>
                    <td className="py-3 px-6 text-stone-600">
                      {item.proveedorId?.nombreEmpresa || 'Proveedor eliminado'}
                    </td>
                    <td className="py-3 px-6">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        +{item.cantidad} uds.
                      </span>
                    </td>
                    <td className="py-3 px-6 font-semibold text-stone-800">
                      {item.productoId?.stockActual ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}