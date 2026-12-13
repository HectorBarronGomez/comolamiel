// Middlewares de autenticación y autorización.
// - authRequired: acepta el token en la cookie "token" o en el encabezado
//   "Authorization: Bearer <token>" (el frontend usa este último, guardado en localStorage).
//   Si es válido, deja el payload { id, rol } en req.user.
// - adminRequired: siempre se coloca DESPUÉS de authRequired, porque usa req.user.
// La restricción por rol se aplica aquí, en el servidor; ocultar botones en el
// frontend es solo una ayuda visual.

import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';

export const authRequired = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  const token = req.cookies.token || bearerToken;

  if (!token) {
    return res.status(401).json({ message: ['No autorizado: Token no proporcionado'] });
  }

  jwt.verify(token, TOKEN_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: ['Token inválido o expirado'] });
    }
    req.user = decoded;
    next();
  });
};

export const adminRequired = (req, res, next) => {
  if (!req.user || req.user.rol !== 'Administrador') {
    return res.status(403).json({
      message: ['Acceso denegado: Se requieren privilegios de Administrador para esta acción'],
    });
  }
  next();
};