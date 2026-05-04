// Middleware: protege rutas que requieren login
function ensureAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  req.flash('error', 'Debes iniciar sesión para acceder a esta página');
  res.redirect('/auth/login');
}

// Middleware: evita que usuarios logueados vean login/register
function ensureGuest(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect('/productos');
  }
  next();
}

module.exports = { ensureAuth, ensureGuest };
