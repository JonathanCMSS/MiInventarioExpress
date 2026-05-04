const mongoose = require('mongoose');

const ProductoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    maxlength: [100, 'El nombre no puede superar 100 caracteres']
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    min: [0, 'El precio no puede ser negativo']
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true
  },
  imagen: {
    type: String,
    default: 'default.png'
  },
  categoria: {
    type: String,
    enum: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
    default: 'Otro'
  },
  stock: {
    type: Number,
    default: 0,
    min: [0, 'El stock no puede ser negativo']
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Producto', ProductoSchema);
