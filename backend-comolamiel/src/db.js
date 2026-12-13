// Conexión a MongoDB con Mongoose. Si la conexión falla, el proceso termina para
// que Render marque el despliegue como fallido en lugar de quedar a medias.

import mongoose from 'mongoose';
import { MONGODB_URL } from './config.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URL);
    // No se imprime la cadena de conexión para no exponer credenciales en los logs
    console.log(`>>> Base de datos MongoDB conectada: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error.message);
    process.exit(1);
  }
};
