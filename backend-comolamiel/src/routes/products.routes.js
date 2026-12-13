// Rutas de productos (/api/productos). Todas requieren sesión; cualquier rol puede
// consultar, crear, editar y eliminar productos.

import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/products.controller.js';
import { authRequired } from '../middlewares/validateToken.js';
import { validateSchema } from '../middlewares/validator.middleware.js';
import { createProductSchema, updateProductSchema } from '../schemas/product.schema.js';

const router = Router();

router.get('/', authRequired, getProducts);
router.get('/:id', authRequired, getProductById);
router.post('/', authRequired, validateSchema(createProductSchema), createProduct);
router.put('/:id', authRequired, validateSchema(updateProductSchema), updateProduct);
router.delete('/:id', authRequired, deleteProduct);

export default router;