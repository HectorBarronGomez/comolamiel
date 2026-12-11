// Crea el usuario Administrador inicial a partir de las variables SETUP_ADMIN_*.
// Uso: npm run setup   (es seguro ejecutarlo varias veces: no duplica al usuario)
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../db.js';
import User from '../models/user.model.js';

const { SETUP_ADMIN_USERNAME, SETUP_ADMIN_EMAIL, SETUP_ADMIN_PWD } = process.env;

if (!SETUP_ADMIN_USERNAME || !SETUP_ADMIN_EMAIL || !SETUP_ADMIN_PWD) {
  console.error('Faltan variables: SETUP_ADMIN_USERNAME, SETUP_ADMIN_EMAIL y SETUP_ADMIN_PWD');
  process.exit(1);
}

await connectDB();

const exists = await User.findOne({ email: SETUP_ADMIN_EMAIL.toLowerCase() });
if (exists) {
  console.log(`>>> El administrador ${SETUP_ADMIN_EMAIL} ya existe, no se realizaron cambios`);
} else {
  await User.create({
    nombre: SETUP_ADMIN_USERNAME,
    email: SETUP_ADMIN_EMAIL,
    password: await bcrypt.hash(SETUP_ADMIN_PWD, 10),
    rol: 'Administrador',
  });
  console.log(`>>> Usuario Administrador creado: ${SETUP_ADMIN_EMAIL}`);
}

await mongoose.disconnect();
