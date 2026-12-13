// Esquemas de Zod para registro e inicio de sesión. Los mensajes se muestran tal cual
// al usuario, por eso están redactados en español.

import { z } from 'zod';

export const registerSchema = z.object({
  nombre: z.string({ required_error: 'El nombre es requerido' }).min(2, 'El nombre es muy corto'),
  email: z
    .string({ required_error: 'El correo electrónico es requerido' })
    .email('Formato de correo electrónico inválido'),
  password: z
    .string({ required_error: 'La contraseña es requerida' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rol: z.enum(['Administrador', 'Empleado']).optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'El correo electrónico es requerido' })
    .email('Formato de correo electrónico inválido'),
  password: z
    .string({ required_error: 'La contraseña es requerida' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
});