import mongoose from 'mongoose';

const proveedorSchema = new mongoose.Schema(
  {
    nombreEmpresa: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    contacto: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    telefono: {
      type: String,
      required: true,
      trim: true,
      match: /^[0-9]{10}$/,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Proveedor', proveedorSchema, 'proveedores');