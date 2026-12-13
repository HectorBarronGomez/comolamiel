// Rutas de proveedores (/api/proveedores). Todas requieren sesión; eliminar requiere
// además el rol de Administrador.

import { Router } from 'express';
import {
  getProveedores,
  createProveedor,
  updateProveedor,
  deleteProveedor,
} from '../controllers/proveedores.controller.js';
import { authRequired, adminRequired } from '../middlewares/validateToken.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { createProveedorSchema, updateProveedorSchema } from '../schemas/proveedor.schema.js';

const router = Router();

router.get('/', authRequired, getProveedores);
router.post('/', authRequired, validateSchema(createProveedorSchema), createProveedor);
router.put('/:id', authRequired, validateSchema(updateProveedorSchema), updateProveedor);
router.delete('/:id', authRequired, adminRequired, deleteProveedor);

export default router;