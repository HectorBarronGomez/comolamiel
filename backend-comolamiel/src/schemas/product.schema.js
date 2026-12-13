// Esquemas de Zod para productos. El de actualización es parcial: permite enviar
// solo los campos que cambian.

import { z } from 'zod';

export const createProductSchema = z.object({
  nombre: z.string({ required_error: 'El nombre del producto es requerido' }).min(1, 'El nombre no puede estar vacío'),
  descripcion: z.string().optional(),
  precio: z
    .number({ required_error: 'El precio es requerido', invalid_type_error: 'El precio debe ser numérico' })
    .nonnegative('El precio no puede ser negativo'),
  stockActual: z
    .number({ required_error: 'El stock inicial es requerido', invalid_type_error: 'El stock debe ser entero' })
    .int('El stock debe ser un número entero')
    .nonnegative('El stock no puede ser negativo'),
});

export const updateProductSchema = createProductSchema.partial();