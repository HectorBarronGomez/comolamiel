// Pruebas funcionales de la API REST - Cafetería "Como la miel"
// Ejecuta cada caso contra el servidor y genera la tabla de resultados en Markdown.
//
// Uso:
//   npm run test:api                                   (servidor local en http://localhost:4000)
//   API_URL=https://<backend>.onrender.com npm run test:api   (servidor desplegado)
//
// Credenciales del administrador: se toman de SETUP_ADMIN_EMAIL y SETUP_ADMIN_PWD del .env

import 'dotenv/config';
import { writeFileSync } from 'node:fs';

const API_URL = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.SETUP_ADMIN_EMAIL;
const ADMIN_PWD = process.env.SETUP_ADMIN_PWD;
const OUT = process.env.OUT || 'tests/resultados-pruebas.md';
const SUFIJO = Date.now().toString().slice(-6);

if (!ADMIN_EMAIL || !ADMIN_PWD) {
  console.error('Define SETUP_ADMIN_EMAIL y SETUP_ADMIN_PWD en el .env');
  process.exit(1);
}

const resultados = [];
const ctx = {};

async function request(method, path, { body, token, headers = {} } = {}) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* respuesta sin cuerpo JSON */
  }
  return { status: res.status, data, headers: res.headers };
}

const mensaje = (data) =>
  Array.isArray(data?.message) ? data.message.join('; ') : data?.message || '';

// Registra un caso: `run` devuelve { ok, obtenido }
async function caso(id, modulo, descripcion, entrada, esperado, run) {
  let ok = false;
  let obtenido = '';
  try {
    ({ ok, obtenido } = await run());
  } catch (error) {
    obtenido = `Error: ${error.message}`;
  }
  resultados.push({ id, modulo, descripcion, entrada, esperado, obtenido, ok });
  console.log(`${ok ? '✔' : '✘'} ${id} ${descripcion}  ->  ${obtenido}`);
}

// Helper para casos que solo validan el código HTTP
const esperaStatus = (status, req, extra = () => true) => async () => {
  const r = await req();
  const ok = r.status === status && extra(r);
  const msg = mensaje(r.data);
  return { ok, obtenido: `HTTP ${r.status}${msg ? ` – "${msg}"` : ''}`, r };
};

// ======================= CASOS DE PRUEBA =======================

// --- Servidor ---
await caso('CP-01', 'Servidor', 'Verificar que el servidor responde (health check)', 'GET /health',
  'HTTP 200 con status "ok"', async () => {
    const r = await request('GET', '/health');
    return { ok: r.status === 200 && r.data?.status === 'ok', obtenido: `HTTP ${r.status} – status "${r.data?.status}"` };
  });

await caso('CP-02', 'Servidor', 'Consultar una ruta que no existe', 'GET /api/no-existe',
  'HTTP 404 "Ruta no encontrada"', esperaStatus(404, () => request('GET', '/api/no-existe')));

await caso('CP-03', 'Seguridad', 'Verificar cabeceras de seguridad de Helmet', 'GET /health',
  'Cabecera X-Content-Type-Options: nosniff', async () => {
    const r = await request('GET', '/health');
    const v = r.headers.get('x-content-type-options');
    return { ok: v === 'nosniff', obtenido: `X-Content-Type-Options: ${v}` };
  });

await caso('CP-04', 'Seguridad', 'Petición desde un origen no permitido (CORS)', 'Origin: https://sitio-malicioso.com',
  'Sin cabecera Access-Control-Allow-Origin', async () => {
    const r = await request('GET', '/health', { headers: { Origin: 'https://sitio-malicioso.com' } });
    const v = r.headers.get('access-control-allow-origin');
    return { ok: !v, obtenido: v ? `Access-Control-Allow-Origin: ${v}` : 'Sin cabecera Access-Control-Allow-Origin' };
  });

// --- Autenticación ---
await caso('CP-05', 'Autenticación', 'Inicio de sesión con credenciales correctas del Administrador',
  `email: ${ADMIN_EMAIL}, contraseña correcta`, 'HTTP 200, token JWT y rol "Administrador"', async () => {
    const r = await request('POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PWD } });
    ctx.admin = r.data?.token;
    return {
      ok: r.status === 200 && !!ctx.admin && r.data?.rol === 'Administrador',
      obtenido: `HTTP ${r.status} – token ${ctx.admin ? 'recibido' : 'NO recibido'}, rol "${r.data?.rol}"`,
    };
  });

if (!ctx.admin) {
  console.error('\nNo se pudo iniciar sesión como Administrador. ¿Ejecutaste "npm run setup"?');
  process.exit(1);
}

await caso('CP-06', 'Autenticación', 'Inicio de sesión con contraseña incorrecta',
  `email: ${ADMIN_EMAIL}, contraseña: "incorrecta123"`, 'HTTP 400 "Contraseña inválida"',
  esperaStatus(400, () => request('POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: 'incorrecta123' } })));

await caso('CP-07', 'Autenticación', 'Inicio de sesión con un usuario que no existe',
  'email: noexiste@comolamiel.com', 'HTTP 400 "Usuario no encontrado"',
  esperaStatus(400, () => request('POST', '/api/auth/login', { body: { email: 'noexiste@comolamiel.com', password: '123456' } })));

await caso('CP-08', 'Autenticación', 'Inicio de sesión con correo en formato inválido',
  'email: "correo-sin-arroba"', 'HTTP 400 "Formato de correo electrónico inválido"',
  esperaStatus(400, () => request('POST', '/api/auth/login', { body: { email: 'correo-sin-arroba', password: '123456' } })));

await caso('CP-09', 'Autenticación', 'Acceder a un recurso protegido sin token', 'GET /api/productos sin token',
  'HTTP 401 "Token no proporcionado"', esperaStatus(401, () => request('GET', '/api/productos')));

await caso('CP-10', 'Autenticación', 'Acceder a un recurso protegido con un token inválido',
  'Authorization: Bearer token-falso', 'HTTP 401 "Token inválido o expirado"',
  esperaStatus(401, () => request('GET', '/api/productos', { token: 'token-falso' })));

// --- Usuarios ---
const empleado = { nombre: 'Empleado Prueba', email: `empleado${SUFIJO}@comolamiel.com`, password: 'empleado123', rol: 'Empleado' };

await caso('CP-11', 'Usuarios', 'El Administrador registra un nuevo Empleado', `nombre, email: ${empleado.email}, rol: Empleado`,
  'HTTP 201 con el usuario creado', esperaStatus(201, () => request('POST', '/api/auth/register', { body: empleado, token: ctx.admin })));

await caso('CP-12', 'Usuarios', 'Registrar un usuario con un correo ya registrado', `email: ${empleado.email} (repetido)`,
  'HTTP 400 "El correo electrónico ya está registrado"',
  esperaStatus(400, () => request('POST', '/api/auth/register', { body: empleado, token: ctx.admin })));

await caso('CP-13', 'Usuarios', 'Registrar un usuario sin haber iniciado sesión', 'POST /api/auth/register sin token',
  'HTTP 401', esperaStatus(401, () => request('POST', '/api/auth/register', { body: { ...empleado, email: `x${SUFIJO}@x.com` } })));

await caso('CP-14', 'Autenticación', 'Inicio de sesión del Empleado', `email: ${empleado.email}`,
  'HTTP 200 con rol "Empleado"', async () => {
    const r = await request('POST', '/api/auth/login', { body: { email: empleado.email, password: empleado.password } });
    ctx.empleado = r.data?.token;
    return { ok: r.status === 200 && r.data?.rol === 'Empleado', obtenido: `HTTP ${r.status} – rol "${r.data?.rol}"` };
  });

await caso('CP-15', 'Usuarios', 'Un Empleado intenta registrar un Administrador', 'Token de Empleado, rol: Administrador',
  'HTTP 403 "Se requieren privilegios de Administrador"',
  esperaStatus(403, () => request('POST', '/api/auth/register', {
    body: { nombre: 'Intruso', email: `intruso${SUFIJO}@x.com`, password: '123456', rol: 'Administrador' }, token: ctx.empleado,
  })));

// --- Productos ---
const producto = { nombre: `Café de olla ${SUFIJO}`, descripcion: 'Bolsa 1 kg', precio: 180, stockActual: 10 };

await caso('CP-16', 'Productos', 'Registrar un producto con datos válidos', `nombre: "${producto.nombre}", precio: 180, stock: 10`,
  'HTTP 201 con el producto creado', async () => {
    const r = await request('POST', '/api/productos', { body: producto, token: ctx.admin });
    ctx.productoId = r.data?._id;
    return { ok: r.status === 201 && !!ctx.productoId, obtenido: `HTTP ${r.status} – _id ${ctx.productoId}` };
  });

await caso('CP-17', 'Productos', 'Registrar un producto con nombre duplicado', `nombre: "${producto.nombre}" (repetido)`,
  'HTTP 400 "Ya existe un producto con ese nombre"',
  esperaStatus(400, () => request('POST', '/api/productos', { body: producto, token: ctx.admin })));

await caso('CP-18', 'Productos', 'Registrar un producto con precio negativo', 'precio: -50',
  'HTTP 400 "El precio no puede ser negativo"',
  esperaStatus(400, () => request('POST', '/api/productos', { body: { ...producto, nombre: `Neg ${SUFIJO}`, precio: -50 }, token: ctx.admin })));

await caso('CP-19', 'Productos', 'Registrar un producto con stock decimal', 'stockActual: 2.5',
  'HTTP 400 "El stock debe ser un número entero"',
  esperaStatus(400, () => request('POST', '/api/productos', { body: { ...producto, nombre: `Dec ${SUFIJO}`, stockActual: 2.5 }, token: ctx.admin })));

await caso('CP-20', 'Productos', 'Registrar un producto sin nombre', 'Sin campo "nombre"',
  'HTTP 400 "El nombre del producto es requerido"',
  esperaStatus(400, () => request('POST', '/api/productos', { body: { precio: 10, stockActual: 1 }, token: ctx.admin })));

await caso('CP-21', 'Productos', 'Consultar el listado de productos', 'GET /api/productos',
  'HTTP 200 con un arreglo que incluye el producto creado', async () => {
    const r = await request('GET', '/api/productos', { token: ctx.empleado });
    const ok = r.status === 200 && Array.isArray(r.data) && r.data.some((p) => p._id === ctx.productoId);
    return { ok, obtenido: `HTTP ${r.status} – ${Array.isArray(r.data) ? r.data.length : 0} productos` };
  });

await caso('CP-22', 'Productos', 'Buscar un producto por nombre', `?search=${SUFIJO}`,
  'HTTP 200 con 1 resultado', async () => {
    const r = await request('GET', `/api/productos?search=${SUFIJO}`, { token: ctx.admin });
    return { ok: r.status === 200 && r.data?.length === 1, obtenido: `HTTP ${r.status} – ${r.data?.length} resultado(s)` };
  });

await caso('CP-23', 'Seguridad', 'Búsqueda con caracteres especiales de expresión regular', '?search=(.*',
  'HTTP 200 sin error del servidor', async () => {
    const r = await request('GET', `/api/productos?search=${encodeURIComponent('(.*')}`, { token: ctx.admin });
    return { ok: r.status === 200, obtenido: `HTTP ${r.status} – ${Array.isArray(r.data) ? r.data.length : '?'} resultado(s)` };
  });

await caso('CP-24', 'Productos', 'Consultar un producto con ID inválido', 'GET /api/productos/123',
  'HTTP 400 "ID de producto inválido"', esperaStatus(400, () => request('GET', '/api/productos/123', { token: ctx.admin })));

await caso('CP-25', 'Productos', 'Consultar un producto que no existe', 'GET /api/productos/000000000000000000000000',
  'HTTP 404 "Producto no encontrado"',
  esperaStatus(404, () => request('GET', '/api/productos/000000000000000000000000', { token: ctx.admin })));

await caso('CP-26', 'Productos', 'Actualizar el precio de un producto', 'PUT precio: 195',
  'HTTP 200 con precio 195', async () => {
    const r = await request('PUT', `/api/productos/${ctx.productoId}`, { body: { precio: 195 }, token: ctx.admin });
    return { ok: r.status === 200 && r.data?.precio === 195, obtenido: `HTTP ${r.status} – precio ${r.data?.precio}` };
  });

// --- Proveedores ---
const proveedor = { nombreEmpresa: `Cafés de Altura ${SUFIJO}`, contacto: 'Laura Pérez', telefono: '4921234567', email: 'ventas@cafesaltura.com' };

await caso('CP-27', 'Proveedores', 'Registrar un proveedor con datos válidos', 'teléfono: 4921234567, email válido',
  'HTTP 201 con el proveedor creado', async () => {
    const r = await request('POST', '/api/proveedores', { body: proveedor, token: ctx.empleado });
    ctx.proveedorId = r.data?._id;
    return { ok: r.status === 201 && !!ctx.proveedorId, obtenido: `HTTP ${r.status} – _id ${ctx.proveedorId}` };
  });

await caso('CP-28', 'Proveedores', 'Registrar un proveedor con teléfono de 9 dígitos', 'teléfono: 492123456',
  'HTTP 400 "El teléfono debe contener exactamente 10 dígitos"',
  esperaStatus(400, () => request('POST', '/api/proveedores', { body: { ...proveedor, telefono: '492123456' }, token: ctx.admin })));

await caso('CP-29', 'Proveedores', 'Registrar un proveedor con correo inválido', 'email: "ventas@"',
  'HTTP 400 "Formato de correo electrónico inválido"',
  esperaStatus(400, () => request('POST', '/api/proveedores', { body: { ...proveedor, email: 'ventas@' }, token: ctx.admin })));

await caso('CP-30', 'Proveedores', 'Actualizar el contacto de un proveedor', 'PUT contacto: "Mario Ruiz"',
  'HTTP 200 con el contacto actualizado', async () => {
    const r = await request('PUT', `/api/proveedores/${ctx.proveedorId}`, { body: { contacto: 'Mario Ruiz' }, token: ctx.admin });
    return { ok: r.status === 200 && r.data?.contacto === 'Mario Ruiz', obtenido: `HTTP ${r.status} – contacto "${r.data?.contacto}"` };
  });

// --- Entradas de almacén ---
await caso('CP-31', 'Entradas', 'Registrar una entrada de almacén y actualizar el stock', 'cantidad: 5 (stock previo: 10)',
  'HTTP 201 y nuevo stock del producto = 15', async () => {
    const r = await request('POST', '/api/entradas', {
      body: { productoId: ctx.productoId, proveedorId: ctx.proveedorId, cantidad: 5 }, token: ctx.empleado,
    });
    return { ok: r.status === 201 && r.data?.nuevoStockProducto === 15, obtenido: `HTTP ${r.status} – nuevo stock ${r.data?.nuevoStockProducto}` };
  });

await caso('CP-32', 'Entradas', 'Registrar una entrada con cantidad 0', 'cantidad: 0',
  'HTTP 400 "La cantidad debe ser mayor a 0"',
  esperaStatus(400, () => request('POST', '/api/entradas', {
    body: { productoId: ctx.productoId, proveedorId: ctx.proveedorId, cantidad: 0 }, token: ctx.admin,
  })));

await caso('CP-33', 'Entradas', 'Registrar una entrada de un producto que no existe', 'productoId: 000000000000000000000000',
  'HTTP 404 "El producto especificado no existe"',
  esperaStatus(404, () => request('POST', '/api/entradas', {
    body: { productoId: '000000000000000000000000', proveedorId: ctx.proveedorId, cantidad: 3 }, token: ctx.admin,
  })));

await caso('CP-34', 'Entradas', 'Consultar el historial de entradas', 'GET /api/entradas',
  'HTTP 200 con nombre del producto y proveedor', async () => {
    const r = await request('GET', '/api/entradas', { token: ctx.admin });
    const e = Array.isArray(r.data) ? r.data.find((x) => x.productoId?._id === ctx.productoId) : null;
    return {
      ok: r.status === 200 && e?.productoId?.nombre === producto.nombre && !!e?.proveedorId?.nombreEmpresa,
      obtenido: `HTTP ${r.status} – producto "${e?.productoId?.nombre}", proveedor "${e?.proveedorId?.nombreEmpresa}"`,
    };
  });

// --- Permisos por rol y eliminación ---
await caso('CP-35', 'Proveedores', 'Un Empleado intenta eliminar un proveedor', 'DELETE con token de Empleado',
  'HTTP 403 "Se requieren privilegios de Administrador"',
  esperaStatus(403, () => request('DELETE', `/api/proveedores/${ctx.proveedorId}`, { token: ctx.empleado })));

await caso('CP-36', 'Proveedores', 'El Administrador elimina un proveedor', 'DELETE con token de Administrador',
  'HTTP 200 "Proveedor eliminado correctamente"',
  esperaStatus(200, () => request('DELETE', `/api/proveedores/${ctx.proveedorId}`, { token: ctx.admin })));

await caso('CP-37', 'Productos', 'Eliminar un producto', 'DELETE /api/productos/:id',
  'HTTP 200 "Producto eliminado correctamente"',
  esperaStatus(200, () => request('DELETE', `/api/productos/${ctx.productoId}`, { token: ctx.admin })));

await caso('CP-38', 'Autenticación', 'Cerrar sesión', 'POST /api/auth/logout',
  'HTTP 200 "Sesión cerrada correctamente"',
  esperaStatus(200, () => request('POST', '/api/auth/logout', { token: ctx.empleado })));

// ======================= REPORTE =======================
const aprobadas = resultados.filter((r) => r.ok).length;
const esc = (s) => String(s).replace(/\|/g, '\\|');
const fecha = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });

const md = [
  '# Reporte de pruebas – API REST "Como la miel"',
  '',
  `- **Servidor probado:** ${API_URL}`,
  `- **Fecha de ejecución:** ${fecha}`,
  `- **Resultado:** ${aprobadas} de ${resultados.length} casos aprobados`,
  '',
  '| ID | Módulo | Descripción | Datos de entrada | Resultado esperado | Resultado obtenido | Estado |',
  '|---|---|---|---|---|---|---|',
  ...resultados.map((r) =>
    `| ${r.id} | ${r.modulo} | ${esc(r.descripcion)} | ${esc(r.entrada)} | ${esc(r.esperado)} | ${esc(r.obtenido)} | ${r.ok ? '✅ Aprobada' : '❌ Fallida'} |`
  ),
  '',
].join('\n');

writeFileSync(OUT, md, 'utf-8');
console.log(`\n${aprobadas}/${resultados.length} casos aprobados. Reporte guardado en ${OUT}`);
process.exit(aprobadas === resultados.length ? 0 : 1);
