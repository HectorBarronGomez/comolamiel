// Esquema de Zod para registrar entradas de almacén. productoId y proveedorId deben
// ser ObjectId válidos de MongoDB (24 caracteres hexadecimales).

import { z } from 'zod';

export const createEntradaSchema = z.object({
  productoId: z
    .string({ required_error: 'El ID del producto es requerido' })
    .regex(/^[0-9a-fA-F]{24}$/, 'El productoId no es un ObjectId válido'),
  proveedorId: z
    .string({ required_error: 'El ID del proveedor es requerido' })
    .regex(/^[0-9a-fA-F]{24}$/, 'El proveedorId no es un ObjectId válido'),
  cantidad: z
    .number({ required_error: 'La cantidad es requerida', invalid_type_error: 'La cantidad debe ser numérica' })
    .int('La cantidad debe ser un número entero')
    .positive('La cantidad debe ser mayor a 0'),
  fecha: z.string().datetime().optional(),
});