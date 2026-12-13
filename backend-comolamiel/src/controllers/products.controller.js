// Controlador de productos: listado con búsqueda, consulta, alta, edición y baja.
// Limitación conocida: al eliminar un producto NO se eliminan sus entradas de almacén;
// el frontend las muestra como "Producto eliminado".

import mongoose from 'mongoose';
import Product from '../models/product.model.js';

export const getProducts = async (req, res) => {
  try {
    const { search } = req.query;
    // Se escapan caracteres especiales para evitar inyección de expresiones regulares
    const safeSearch = typeof search === 'string' ? search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    const filter = safeSearch ? { nombre: { $regex: safeSearch, $options: 'i' } } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: ['ID de producto inválido'] });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: ['Producto no encontrado'] });
    }
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const createProduct = async (req, res) => {
  try {
    const exists = await Product.findOne({ nombre: req.body.nombre });
    if (exists) {
      return res.status(400).json({ message: ['Ya existe un producto con ese nombre'] });
    }
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();
    return res.status(201).json(savedProduct);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: ['ID de producto inválido'] });
    }
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedProduct) {
      return res.status(404).json({ message: ['Producto no encontrado'] });
    }
    return res.status(200).json(updatedProduct);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: ['ID de producto inválido'] });
    }
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: ['Producto no encontrado'] });
    }
    return res.status(200).json({ message: 'Producto eliminado correctamente', producto: deletedProduct });
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};