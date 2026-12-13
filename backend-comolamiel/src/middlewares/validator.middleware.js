// Valida req.body con un esquema de Zod (carpeta schemas/) antes de llegar al controlador.
// Los errores se devuelven con status 400 y "message" como ARREGLO de textos:
// el frontend espera ese formato para mostrar cada mensaje.

export const validateSchema = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    return res.status(400).json({
      message: error.errors.map((err) => err.message),
    });
  }
};