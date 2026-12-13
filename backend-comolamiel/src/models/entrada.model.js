// Modelo de entrada de almacén (colección "entradas_inventario"). Guarda referencias al
// producto y al proveedor; al consultarlas se usa populate() para traer sus nombres.

import mongoose from 'mongoose';

const entradaSchema = new mongoose.Schema(
  {
    fecha: {
      type: Date,
      default: Date.now,
    },
    productoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    proveedorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Proveedor',
      required: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Entrada', entradaSchema, 'entradas_inventario');