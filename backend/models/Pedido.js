// Modelo de pedido: lo crea un usuario autenticado al confirmar su carrito.
// Cada ítem guarda nombre y precio del momento de la compra, así el historial
// no cambia si después se edita o se borra el producto.

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Producto',
      required: true,
    },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    imagenUrl: { type: String },
    cantidad: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [itemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'El pedido tiene que tener al menos un producto',
      },
    },
    total: { type: Number, required: true, min: 0 },
    estado: {
      type: String,
      enum: ['pendiente', 'enviado', 'entregado', 'cancelado'],
      default: 'pendiente',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }, // Incluye 'id', igual que Producto
  }
);

module.exports = mongoose.model('Pedido', pedidoSchema);
