// Configuración central del backend. Todas las variables de entorno se leen aquí;
// el resto del código importa estas constantes en lugar de usar process.env.
// Los valores locales se definen en .env (ver .env.example) y los de producción
// en Environment de Render. Los valores por defecto solo sirven para desarrollo.

import 'dotenv/config';

export const ENVIRONMENT = process.env.ENVIRONMENT || 'local';
export const PORT = process.env.PORT || 4000;
export const MONGODB_URL = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/comolamiel';
export const TOKEN_SECRET = process.env.TOKEN_SECRET;
// Admite varias URL separadas por comas (p. ej. un dominio propio además del de Render).
export const BASE_URL_FRONTEND = process.env.BASE_URL_FRONTEND || 'http://localhost:5173';

// Sin clave no se pueden firmar ni verificar los JWT: el servidor no debe arrancar.
if (!TOKEN_SECRET) {
  console.error('Falta la variable de entorno TOKEN_SECRET (revisa el archivo .env)');
  process.exit(1);
}
