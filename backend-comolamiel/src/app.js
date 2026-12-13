// Configuración de la aplicación Express: middlewares de seguridad, rutas y manejo de 404.
// Se separa de index.js para poder importar la app sin levantar el servidor.

import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

import { BASE_URL_FRONTEND, ENVIRONMENT } from './config.js';
import authRoutes from './routes/auth.routes.js';
import productsRoutes from './routes/products.routes.js';
import proveedoresRoutes from './routes/proveedores.routes.js';
import entradasRoutes from './routes/entradas.routes.js';

const app = express();

// Render coloca el servidor detrás de un proxy HTTPS; sin esto Express cree que la
// conexión es HTTP y no envía las cookies marcadas como "secure".
app.set('trust proxy', 1);

// Orígenes permitidos por CORS: los de BASE_URL_FRONTEND y, solo en local, el servidor de Vite.
// Si el frontend cambia de URL, actualizar BASE_URL_FRONTEND en Render (sin "/" final).
const allowedOrigins = BASE_URL_FRONTEND.split(',').map((url) => url.trim().replace(/\/$/, ''));
if (ENVIRONMENT === 'local') allowedOrigins.push('http://localhost:5173');

// Middlewares globales: cabeceras de seguridad (helmet), CORS, logs, JSON y cookies.
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(morgan(ENVIRONMENT === 'local' ? 'dev' : 'combined'));
app.use(express.json());
app.use(cookieParser());

// Rutas públicas de estado. Render consulta /health (Health Check Path) para saber si el
// servicio está vivo; no deben requerir autenticación.
app.get('/', (req, res) => {
  res.json({ message: 'API REST - Cafetería "Como la miel" - Gestión de Inventarios' });
});
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Rutas de la API. Cada router define qué endpoints requieren token o rol de Administrador.
app.use('/api/auth', authRoutes);
app.use('/api/productos', productsRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/entradas', entradasRoutes);

// Debe ir al final: responde 404 en JSON a cualquier ruta que no coincidió con las anteriores.
app.use((req, res) => {
  res.status(404).json({ message: ['Ruta no encontrada'] });
});

export default app;
