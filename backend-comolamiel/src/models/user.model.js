import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    rol: {
      type: String,
      enum: ['Administrador', 'Empleado'],
      default: 'Empleado',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('User', userSchema, 'usuarios');