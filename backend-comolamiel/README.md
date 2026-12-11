# Backend – Cafetería "Como la miel"

API REST para la gestión de inventarios (productos, proveedores y entradas de almacén) con autenticación JWT y roles.

**Tecnologías:** Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, Zod, Helmet, CORS.

## Ejecución local

```bash
npm install
cp .env.example .env     # llenar los valores
npm run setup            # crea el usuario Administrador inicial
npm run dev              # http://localhost:4000
```

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor en modo desarrollo (nodemon) |
| `npm start` | Servidor en producción |
| `npm run setup` | Crea el Administrador definido en `SETUP_ADMIN_*` (no lo duplica) |
| `npm run test:api` | Ejecuta las pruebas de la API y genera `tests/resultados-pruebas.md` |

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Estado del servidor (Health Check de Render) |
| POST | `/api/auth/login` | Público | Inicio de sesión |
| POST | `/api/auth/register` | Administrador | Alta de usuarios |
| POST | `/api/auth/logout` | Autenticado | Cierre de sesión |
| GET | `/api/productos?search=` | Autenticado | Listado y búsqueda de productos |
| GET | `/api/productos/:id` | Autenticado | Detalle de un producto |
| POST / PUT / DELETE | `/api/productos[/:id]` | Autenticado | Alta, edición y baja de productos |
| GET / POST / PUT | `/api/proveedores[/:id]` | Autenticado | Consulta, alta y edición de proveedores |
| DELETE | `/api/proveedores/:id` | Administrador | Baja de proveedores |
| GET / POST | `/api/entradas` | Autenticado | Historial y registro de entradas (incrementa el stock) |

Despliegue: ver el Manual de despliegue del proyecto.
