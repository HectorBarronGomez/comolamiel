// Esquemas de Zod para proveedores. La regla del teléfono (10 dígitos) debe coincidir
// con la del modelo proveedor.model.js.

import { z } from 'zod';

export const createProveedorSchema = z.object({
  nombreEmpresa: z.string({ required_error: 'El nombre de la empresa es requerido' }).min(1),
  contacto: z.string({ required_error: 'El nombre de contacto es requerido' }).min(1),
  telefono: z
    .string({ required_error: 'El teléfono es requerido' })
    .regex(/^[0-9]{10}$/, 'El teléfono debe contener exactamente 10 dígitos numéricos'),
  email: z
    .string({ required_error: 'El correo del proveedor es requerido' })
    .email('Formato de correo electrónico inválido'),
});

export const updateProveedorSchema = createProveedorSchema.partial();