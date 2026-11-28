// routes/pedidos.js
// Todas las rutas de pedidos requieren un usuario autenticado (verifyToken).
const express = require('express');
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Product');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);

// Junta los ítems repetidos y valida la forma: [{ producto: <id>, cantidad: <entero ≥ 1> }]
function normalizarItems(items) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const cantidades = new Map();
  for (const item of items) {
    const id = item?.producto;
    const cantidad = Number(item?.cantidad);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(cantidad) || cantidad < 1) {
      return null;
    }
    cantidades.set(String(id), (cantidades.get(String(id)) || 0) + cantidad);
  }
  return cantidades;
}

// POST /api/pedidos → crea un pedido del usuario logueado a partir de su carrito.
// Precio y nombre se toman de la base, nunca del cuerpo de la petición.
router.post('/', async (req, res) => {
  const cantidades = normalizarItems(req.body?.items);
  if (!cantidades) {
    return res.status(400).json({
      error: 'El pedido tiene que traer items: [{ producto, cantidad }] con cantidades enteras mayores a 0',
    });
  }

  const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } });
  if (productos.length !== cantidades.size) {
    return res.status(400).json({ error: 'Alguno de los productos del carrito ya no existe' });
  }

  const items = productos.map((producto) => ({
    producto: producto._id,
    nombre: producto.nombre,
    precio: producto.precio,
    imagenUrl: producto.imagenUrl,
    cantidad: cantidades.get(String(producto._id)),
  }));
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

  const pedido = await Pedido.create({ usuario: req.user.id, items, total });
  res.status(201).json(pedido);
});

// GET /api/pedidos/mis-pedidos → pedidos del usuario logueado, del más nuevo al más viejo
router.get('/mis-pedidos', async (req, res) => {
  const pedidos = await Pedido.find({ usuario: req.user.id }).sort({ createdAt: -1 });
  res.json(pedidos);
});

module.exports = router;
