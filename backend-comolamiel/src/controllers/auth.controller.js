// Controlador de autenticación: registro (solo Administrador), inicio y cierre de sesión.
// Los correos se comparan en minúsculas porque el modelo los guarda así.

import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { createAccessToken } from '../libs/jwt.js';
import { ENVIRONMENT } from '../config.js';

// Opciones de la cookie de sesión. En producción el frontend y el backend están en dominios
// distintos de Render, por eso se usa sameSite "none" (que exige "secure", es decir, HTTPS).
const cookieOptions = {
  httpOnly: true,
  secure: ENVIRONMENT === 'production',
  sameSite: ENVIRONMENT === 'production' ? 'none' : 'lax',
  maxAge: 24 * 60 * 60 * 1000,
};

export const register = async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  try {
    const userFound = await User.findOne({ email: email.toLowerCase() });
    if (userFound) {
      return res.status(400).json({ message: ['El correo electrónico ya está registrado'] });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = new User({
      nombre,
      email,
      password: passwordHash,
      rol: rol || 'Empleado',
    });

    const userSaved = await newUser.save();

    // El registro lo realiza un Administrador: no se cambia su sesión actual
    return res.status(201).json({
      id: userSaved._id,
      nombre: userSaved.nombre,
      email: userSaved.email,
      rol: userSaved.rol,
      createdAt: userSaved.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const userFound = await User.findOne({ email: email.toLowerCase() });
    if (!userFound) {
      return res.status(400).json({ message: ['Credenciales incorrectas: Usuario no encontrado'] });
    }

    const isMatch = await bcrypt.compare(password, userFound.password);
    if (!isMatch) {
      return res.status(400).json({ message: ['Credenciales incorrectas: Contraseña inválida'] });
    }

    const token = await createAccessToken({ id: userFound._id, rol: userFound.rol });

    res.cookie('token', token, cookieOptions);
    return res.status(200).json({
      id: userFound._id,
      nombre: userFound.nombre,
      email: userFound.email,
      rol: userFound.rol,
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const logout = (req, res) => {
  res.cookie('token', '', { ...cookieOptions, maxAge: 0, expires: new Date(0) });
  return res.status(200).json({ message: 'Sesión cerrada correctamente' });
};