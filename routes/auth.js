const express = require('express');
const router  = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { ensureGuest } = require('../config/auth');

// GET /auth/login
router.get('/login', ensureGuest, (req, res) => {
  res.render('auth/login', {
    title: 'Iniciar Sesión',
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/login
router.post('/login', ensureGuest, [
  body('email').isEmail().withMessage('Ingresa un correo válido'),
  body('password').notEmpty().withMessage('La contraseña es requerida')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/login', {
      title: 'Iniciar Sesión',
      errors: errors.array().map(e => e.msg)
    });
  }

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('auth/login', {
        title: 'Iniciar Sesión',
        errors: ['Credenciales incorrectas']
      });
    }
    const match = await user.matchPassword(password);
    if (!match) {
      return res.render('auth/login', {
        title: 'Iniciar Sesión',
        errors: ['Credenciales incorrectas']
      });
    }
    req.session.userId   = user._id;
    req.session.userName = user.nombre;
    res.redirect('/productos');
  } catch (err) {
    console.error(err);
    res.render('auth/login', { title: 'Iniciar Sesión', errors: ['Error del servidor'] });
  }
});

// GET /auth/register
router.get('/register', ensureGuest, (req, res) => {
  res.render('auth/register', { title: 'Registrarse' });
});

// POST /auth/register
router.post('/register', ensureGuest, [
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('email').isEmail().withMessage('Correo inválido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('password2').custom((val, { req }) => {
    if (val !== req.body.password) throw new Error('Las contraseñas no coinciden');
    return true;
  })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', {
      title: 'Registrarse',
      errors: errors.array().map(e => e.msg),
      data: req.body
    });
  }

  try {
    const exists = await User.findOne({ email: req.body.email });
    if (exists) {
      return res.render('auth/register', {
        title: 'Registrarse',
        errors: ['Ya existe una cuenta con ese correo'],
        data: req.body
      });
    }
    const user = new User({ nombre: req.body.nombre, email: req.body.email, password: req.body.password });
    await user.save();
    req.flash('success', 'Cuenta creada. Inicia sesión.');
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    res.render('auth/register', { title: 'Registrarse', errors: ['Error del servidor'] });
  }
});

// GET /auth/logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/auth/login'));
});

module.exports = router;
