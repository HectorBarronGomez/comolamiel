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

// Render coloca el servidor detrás de un proxy (necesario para cookies "secure")
app.set('trust proxy', 1);

// Orígenes permitidos: el frontend desplegado y el de desarrollo local
const allowedOrigins = BASE_URL_FRONTEND.split(',').map((url) => url.trim().replace(/\/$/, ''));
if (ENVIRONMENT === 'local') allowedOrigins.push('http://localhost:5173');

// Middlewares globales y de seguridad
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(morgan(ENVIRONMENT === 'local' ? 'dev' : 'combined'));
app.use(express.json());
app.use(cookieParser());

// Inicio de la API y ruta de monitoreo para Render (Health Check Path)
app.get('/', (req, res) => {
  res.json({ message: 'API REST - Cafetería "Como la miel" - Gestión de Inventarios' });
});
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Rutas base de la API REST
app.use('/api/auth', authRoutes);
app.use('/api/productos', productsRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/entradas', entradasRoutes);

// Ruta 404 para cualquier ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ message: ['Ruta no encontrada'] });
});

export default app;
