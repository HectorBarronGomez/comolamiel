# Reporte de pruebas – API REST "Como la miel"

- **Servidor probado:** http://localhost:4100
- **Fecha de ejecución:** 11/12/2026, 1:50:35 a.m.
- **Resultado:** 38 de 38 casos aprobados

| ID | Módulo | Descripción | Datos de entrada | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|---|
| CP-01 | Servidor | Verificar que el servidor responde (health check) | GET /health | HTTP 200 con status "ok" | HTTP 200 – status "ok" | ✅ Aprobada |
| CP-02 | Servidor | Consultar una ruta que no existe | GET /api/no-existe | HTTP 404 "Ruta no encontrada" | HTTP 404 – "Ruta no encontrada" | ✅ Aprobada |
| CP-03 | Seguridad | Verificar cabeceras de seguridad de Helmet | GET /health | Cabecera X-Content-Type-Options: nosniff | X-Content-Type-Options: nosniff | ✅ Aprobada |
| CP-04 | Seguridad | Petición desde un origen no permitido (CORS) | Origin: https://sitio-malicioso.com | Sin cabecera Access-Control-Allow-Origin | Sin cabecera Access-Control-Allow-Origin | ✅ Aprobada |
| CP-05 | Autenticación | Inicio de sesión con credenciales correctas del Administrador | email: admin@comolamiel.com, contraseña correcta | HTTP 200, token JWT y rol "Administrador" | HTTP 200 – token recibido, rol "Administrador" | ✅ Aprobada |
| CP-06 | Autenticación | Inicio de sesión con contraseña incorrecta | email: admin@comolamiel.com, contraseña: "incorrecta123" | HTTP 400 "Contraseña inválida" | HTTP 400 – "Credenciales incorrectas: Contraseña inválida" | ✅ Aprobada |
| CP-07 | Autenticación | Inicio de sesión con un usuario que no existe | email: noexiste@comolamiel.com | HTTP 400 "Usuario no encontrado" | HTTP 400 – "Credenciales incorrectas: Usuario no encontrado" | ✅ Aprobada |
| CP-08 | Autenticación | Inicio de sesión con correo en formato inválido | email: "correo-sin-arroba" | HTTP 400 "Formato de correo electrónico inválido" | HTTP 400 – "Formato de correo electrónico inválido" | ✅ Aprobada |
| CP-09 | Autenticación | Acceder a un recurso protegido sin token | GET /api/productos sin token | HTTP 401 "Token no proporcionado" | HTTP 401 – "No autorizado: Token no proporcionado" | ✅ Aprobada |
| CP-10 | Autenticación | Acceder a un recurso protegido con un token inválido | Authorization: Bearer token-falso | HTTP 401 "Token inválido o expirado" | HTTP 401 – "Token inválido o expirado" | ✅ Aprobada |
| CP-11 | Usuarios | El Administrador registra un nuevo Empleado | nombre, email: empleado434139@comolamiel.com, rol: Empleado | HTTP 201 con el usuario creado | HTTP 201 | ✅ Aprobada |
| CP-12 | Usuarios | Registrar un usuario con un correo ya registrado | email: empleado434139@comolamiel.com (repetido) | HTTP 400 "El correo electrónico ya está registrado" | HTTP 400 – "El correo electrónico ya está registrado" | ✅ Aprobada |
| CP-13 | Usuarios | Registrar un usuario sin haber iniciado sesión | POST /api/auth/register sin token | HTTP 401 | HTTP 401 – "No autorizado: Token no proporcionado" | ✅ Aprobada |
| CP-14 | Autenticación | Inicio de sesión del Empleado | email: empleado434139@comolamiel.com | HTTP 200 con rol "Empleado" | HTTP 200 – rol "Empleado" | ✅ Aprobada |
| CP-15 | Usuarios | Un Empleado intenta registrar un Administrador | Token de Empleado, rol: Administrador | HTTP 403 "Se requieren privilegios de Administrador" | HTTP 403 – "Acceso denegado: Se requieren privilegios de Administrador para esta acción" | ✅ Aprobada |
| CP-16 | Productos | Registrar un producto con datos válidos | nombre: "Café de olla 434139", precio: 180, stock: 10 | HTTP 201 con el producto creado | HTTP 201 – _id 6b1bab4bd45282abddee5312 | ✅ Aprobada |
| CP-17 | Productos | Registrar un producto con nombre duplicado | nombre: "Café de olla 434139" (repetido) | HTTP 400 "Ya existe un producto con ese nombre" | HTTP 400 – "Ya existe un producto con ese nombre" | ✅ Aprobada |
| CP-18 | Productos | Registrar un producto con precio negativo | precio: -50 | HTTP 400 "El precio no puede ser negativo" | HTTP 400 – "El precio no puede ser negativo" | ✅ Aprobada |
| CP-19 | Productos | Registrar un producto con stock decimal | stockActual: 2.5 | HTTP 400 "El stock debe ser un número entero" | HTTP 400 – "El stock debe ser un número entero" | ✅ Aprobada |
| CP-20 | Productos | Registrar un producto sin nombre | Sin campo "nombre" | HTTP 400 "El nombre del producto es requerido" | HTTP 400 – "El nombre del producto es requerido" | ✅ Aprobada |
| CP-21 | Productos | Consultar el listado de productos | GET /api/productos | HTTP 200 con un arreglo que incluye el producto creado | HTTP 200 – 1 productos | ✅ Aprobada |
| CP-22 | Productos | Buscar un producto por nombre | ?search=434139 | HTTP 200 con 1 resultado | HTTP 200 – 1 resultado(s) | ✅ Aprobada |
| CP-23 | Seguridad | Búsqueda con caracteres especiales de expresión regular | ?search=(.* | HTTP 200 sin error del servidor | HTTP 200 – 0 resultado(s) | ✅ Aprobada |
| CP-24 | Productos | Consultar un producto con ID inválido | GET /api/productos/123 | HTTP 400 "ID de producto inválido" | HTTP 400 – "ID de producto inválido" | ✅ Aprobada |
| CP-25 | Productos | Consultar un producto que no existe | GET /api/productos/000000000000000000000000 | HTTP 404 "Producto no encontrado" | HTTP 404 – "Producto no encontrado" | ✅ Aprobada |
| CP-26 | Productos | Actualizar el precio de un producto | PUT precio: 195 | HTTP 200 con precio 195 | HTTP 200 – precio 195 | ✅ Aprobada |
| CP-27 | Proveedores | Registrar un proveedor con datos válidos | teléfono: 4921234567, email válido | HTTP 201 con el proveedor creado | HTTP 201 – _id 6b1bab4bd45282abddee531a | ✅ Aprobada |
| CP-28 | Proveedores | Registrar un proveedor con teléfono de 9 dígitos | teléfono: 492123456 | HTTP 400 "El teléfono debe contener exactamente 10 dígitos" | HTTP 400 – "El teléfono debe contener exactamente 10 dígitos numéricos" | ✅ Aprobada |
| CP-29 | Proveedores | Registrar un proveedor con correo inválido | email: "ventas@" | HTTP 400 "Formato de correo electrónico inválido" | HTTP 400 – "Formato de correo electrónico inválido" | ✅ Aprobada |
| CP-30 | Proveedores | Actualizar el contacto de un proveedor | PUT contacto: "Mario Ruiz" | HTTP 200 con el contacto actualizado | HTTP 200 – contacto "Mario Ruiz" | ✅ Aprobada |
| CP-31 | Entradas | Registrar una entrada de almacén y actualizar el stock | cantidad: 5 (stock previo: 10) | HTTP 201 y nuevo stock del producto = 15 | HTTP 201 – nuevo stock 15 | ✅ Aprobada |
| CP-32 | Entradas | Registrar una entrada con cantidad 0 | cantidad: 0 | HTTP 400 "La cantidad debe ser mayor a 0" | HTTP 400 – "La cantidad debe ser mayor a 0" | ✅ Aprobada |
| CP-33 | Entradas | Registrar una entrada de un producto que no existe | productoId: 000000000000000000000000 | HTTP 404 "El producto especificado no existe" | HTTP 404 – "El producto especificado no existe" | ✅ Aprobada |
| CP-34 | Entradas | Consultar el historial de entradas | GET /api/entradas | HTTP 200 con nombre del producto y proveedor | HTTP 200 – producto "Café de olla 434139", proveedor "Cafés de Altura 434139" | ✅ Aprobada |
| CP-35 | Proveedores | Un Empleado intenta eliminar un proveedor | DELETE con token de Empleado | HTTP 403 "Se requieren privilegios de Administrador" | HTTP 403 – "Acceso denegado: Se requieren privilegios de Administrador para esta acción" | ✅ Aprobada |
| CP-36 | Proveedores | El Administrador elimina un proveedor | DELETE con token de Administrador | HTTP 200 "Proveedor eliminado correctamente" | HTTP 200 – "Proveedor eliminado correctamente" | ✅ Aprobada |
| CP-37 | Productos | Eliminar un producto | DELETE /api/productos/:id | HTTP 200 "Producto eliminado correctamente" | HTTP 200 – "Producto eliminado correctamente" | ✅ Aprobada |
| CP-38 | Autenticación | Cerrar sesión | POST /api/auth/logout | HTTP 200 "Sesión cerrada correctamente" | HTTP 200 – "Sesión cerrada correctamente" | ✅ Aprobada |
