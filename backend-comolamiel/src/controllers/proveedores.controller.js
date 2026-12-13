// Controlador de proveedores: listado, alta, edición y baja (la baja solo la permite
// la ruta a un Administrador). Igual que con productos, eliminar un proveedor no
// elimina las entradas que lo referencian.

import mongoose from 'mongoose';
import Proveedor from '../models/proveedor.model.js';

export const getProveedores = async (req, res) => {
  try {
    const proveedores = await Proveedor.find().sort({ createdAt: -1 });
    return res.status(200).json(proveedores);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const createProveedor = async (req, res) => {
  try {
    const newProveedor = new Proveedor(req.body);
    const savedProveedor = await newProveedor.save();
    return res.status(201).json(savedProveedor);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const updateProveedor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: ['ID de proveedor inválido'] });
    }
    const updated = await Proveedor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: ['Proveedor no encontrado'] });
    }
    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const deleteProveedor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: ['ID de proveedor inválido'] });
    }
    const deleted = await Proveedor.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: ['Proveedor no encontrado'] });
    }
    return res.status(200).json({ message: 'Proveedor eliminado correctamente', proveedor: deleted });
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};