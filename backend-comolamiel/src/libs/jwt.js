// Generación de tokens JWT. El payload solo lleva { id, rol } (nunca datos sensibles).
// La expiración de 1 día debe coincidir con el maxAge de la cookie en auth.controller.js.

import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';

export function createAccessToken(payload) {
  return new Promise((resolve, reject) => {
    jwt.sign(payload, TOKEN_SECRET, { expiresIn: '1d' }, (err, token) => {
      if (err) reject(err);
      resolve(token);
    });
  });
}