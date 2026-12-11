import Entrada from '../models/entrada.model.js';
import Product from '../models/product.model.js';
import Proveedor from '../models/proveedor.model.js';

export const getEntradas = async (req, res) => {
  try {
    const entradas = await Entrada.find()
      .populate('productoId', 'nombre precio stockActual')
      .populate('proveedorId', 'nombreEmpresa contacto telefono')
      .sort({ fecha: -1 });
    return res.status(200).json(entradas);
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};

export const createEntrada = async (req, res) => {
  const { productoId, proveedorId, cantidad, fecha } = req.body;

  try {
    const producto = await Product.findById(productoId);
    if (!producto) {
      return res.status(404).json({ message: ['El producto especificado no existe'] });
    }

    const proveedor = await Proveedor.findById(proveedorId);
    if (!proveedor) {
      return res.status(404).json({ message: ['El proveedor especificado no existe'] });
    }

    const nuevaEntrada = new Entrada({
      productoId,
      proveedorId,
      cantidad,
      fecha: fecha || Date.now(),
    });

    const entradaGuardada = await nuevaEntrada.save();

    // Incremento automático del stockActual en la colección productos (HU-04)
    const productoActualizado = await Product.findByIdAndUpdate(
      productoId,
      { $inc: { stockActual: cantidad } },
      { new: true }
    );

    return res.status(201).json({
      message: 'Entrada registrada y stock actualizado',
      entrada: entradaGuardada,
      nuevoStockProducto: productoActualizado.stockActual,
    });
  } catch (error) {
    return res.status(500).json({ message: [error.message] });
  }
};