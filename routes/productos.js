const express  = require('express');
const router   = express.Router();
const { body, validationResult } = require('express-validator');
const Producto = require('../models/Producto');
const { ensureAuth } = require('../config/auth');
const upload   = require('../config/multer');
const fs       = require('fs');
const path     = require('path');

// GET /productos - listar
router.get('/', ensureAuth, async (req, res) => {
  try {
    const { buscar, categoria } = req.query;
    let filtro = {};
    if (buscar)   filtro.nombre     = { $regex: buscar, $options: 'i' };
    if (categoria) filtro.categoria = categoria;

    const productos = await Producto.find(filtro).sort({ createdAt: -1 });
    res.render('productos/index', {
      title: 'Mis Productos',
      productos: productos.map(p => p.toObject()),
      buscar: buscar || '',
      categoriaActiva: categoria || '',
      categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
      userName: req.session.userName,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (err) {
    console.error(err);
    res.render('error', { title: 'Error', mensaje: err.message });
  }
});

// GET /productos/nuevo
router.get('/nuevo', ensureAuth, (req, res) => {
  res.render('productos/form', {
    title: 'Nuevo Producto',
    producto: {},
    categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
    userName: req.session.userName,
    errors: []
  });
});

// POST /productos
router.post('/', ensureAuth, upload.single('imagen'), [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
  body('precio').isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
  body('descripcion').notEmpty().withMessage('La descripción es obligatoria').trim(),
  body('stock').isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) fs.unlinkSync(req.file.path); // borrar imagen si hay error
    return res.render('productos/form', {
      title: 'Nuevo Producto',
      producto: req.body,
      categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
      userName: req.session.userName,
      errors: errors.array().map(e => e.msg)
    });
  }

  try {
    const data = { ...req.body };
    if (req.file) data.imagen = req.file.filename;
    await Producto.create(data);
    req.flash('success', 'Producto creado exitosamente');
    res.redirect('/productos');
  } catch (err) {
    console.error(err);
    res.render('productos/form', {
      title: 'Nuevo Producto',
      producto: req.body,
      categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
      userName: req.session.userName,
      errors: [err.message]
    });
  }
});

// GET /productos/:id/editar
router.get('/:id/editar', ensureAuth, async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) { req.flash('error', 'Producto no encontrado'); return res.redirect('/productos'); }
    res.render('productos/form', {
      title: 'Editar Producto',
      producto: producto.toObject(),
      categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
      userName: req.session.userName,
      editar: true,
      errors: []
    });
  } catch (err) {
    res.render('error', { title: 'Error', mensaje: err.message });
  }
});

// PUT /productos/:id
router.put('/:id', ensureAuth, upload.single('imagen'), [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
  body('precio').isFloat({ min: 0 }).withMessage('Precio inválido'),
  body('descripcion').notEmpty().withMessage('La descripción es obligatoria').trim(),
  body('stock').isInt({ min: 0 }).withMessage('Stock inválido')
], async (req, res) => {
  const errors = validationResult(req);
  const producto = await Producto.findById(req.params.id);

  if (!errors.isEmpty()) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.render('productos/form', {
      title: 'Editar Producto',
      producto: { ...req.body, _id: req.params.id, imagen: producto?.imagen },
      categorias: ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'],
      userName: req.session.userName,
      editar: true,
      errors: errors.array().map(e => e.msg)
    });
  }

  try {
    const data = { ...req.body };
    if (req.file) {
      // borrar imagen anterior
      if (producto.imagen && producto.imagen !== 'default.png') {
        const oldPath = path.join(__dirname, '../uploads', producto.imagen);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      data.imagen = req.file.filename;
    }
    await Producto.findByIdAndUpdate(req.params.id, data);
    req.flash('success', 'Producto actualizado');
    res.redirect('/productos');
  } catch (err) {
    console.error(err);
    res.render('error', { title: 'Error', mensaje: err.message });
  }
});

// DELETE /productos/:id
router.delete('/:id', ensureAuth, async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (producto && producto.imagen !== 'default.png') {
      const imgPath = path.join(__dirname, '../uploads', producto.imagen);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await Producto.findByIdAndDelete(req.params.id);
    req.flash('success', 'Producto eliminado');
    res.redirect('/productos');
  } catch (err) {
    req.flash('error', 'Error al eliminar');
    res.redirect('/productos');
  }
});

module.exports = router;
