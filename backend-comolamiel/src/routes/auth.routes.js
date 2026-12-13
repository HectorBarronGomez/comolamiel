// Rutas de autenticación (/api/auth). Solo /login es pública.

import { Router } from 'express';
import { register, login, logout } from '../controllers/auth.controller.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';
import { authRequired, adminRequired } from '../middlewares/validateToken.js';

const router = Router();

// Solo un Administrador puede dar de alta usuarios (el primero se crea con "npm run setup")
router.post('/register', authRequired, adminRequired, validateSchema(registerSchema), register);
router.post('/login', validateSchema(loginSchema), login);
router.post('/logout', authRequired, logout);

export default router;