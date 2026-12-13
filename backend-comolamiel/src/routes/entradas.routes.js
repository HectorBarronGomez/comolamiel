// Rutas de entradas de almacén (/api/entradas). Requieren sesión; no hay edición ni
// borrado de entradas para conservar el historial del inventario.

import { Router } from 'express';
import { getEntradas, createEntrada } from '../controllers/entradas.controller.js';
import { authRequired } from '../middlewares/validateToken.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { createEntradaSchema } from '../schemas/entrada.schema.js';

const router = Router();

router.get('/', authRequired, getEntradas);
router.post('/', authRequired, validateSchema(createEntradaSchema), createEntrada);

export default router;