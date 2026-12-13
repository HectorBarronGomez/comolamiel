// Modelo de producto (colección "productos"). "nombre" es único y "stockActual" solo
// se incrementa automáticamente al registrar entradas (ver entradas.controller.js).

import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 120,
    },
    descripcion: {
      type: String,
      trim: true,
      maxlength: 255,
      default: '',
    },
    precio: {
      type: Number,
      required: true,
      min: 0,
    },
    stockActual: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Product', productSchema, 'productos');