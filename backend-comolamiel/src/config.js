import 'dotenv/config';

export const ENVIRONMENT = process.env.ENVIRONMENT || 'local';
export const PORT = process.env.PORT || 4000;
export const MONGODB_URL = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/comolamiel';
export const TOKEN_SECRET = process.env.TOKEN_SECRET;
export const BASE_URL_FRONTEND = process.env.BASE_URL_FRONTEND || 'http://localhost:5173';

if (!TOKEN_SECRET) {
  console.error('Falta la variable de entorno TOKEN_SECRET (revisa el archivo .env)');
  process.exit(1);
}
