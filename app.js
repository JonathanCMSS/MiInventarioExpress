require('dotenv').config();
const express        = require('express');
const path           = require('path');
const mongoose       = require('mongoose');
const session        = require('express-session');
const flash          = require('connect-flash');
const methodOverride = require('method-override');
const { engine }     = require('express-handlebars');
const http           = require('http');
const { Server }     = require('socket.io');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server);

// ── Handlebars ──────────────────────────────────────────────────
app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir:    path.join(__dirname, 'views/layouts'),
  partialsDir:   path.join(__dirname, 'views/partials'),
  helpers: {
    ifeq: (a, b, opts) => a === b ? opts.fn(this) : opts.inverse(this)
  }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// ── Middlewares ──────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'secreto',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 día
}));
app.use(flash());

// Variables globales de sesión para todas las vistas
app.use((req, res, next) => {
  res.locals.userName = req.session.userName || null;
  next();
});

// ── Rutas ────────────────────────────────────────────────────────
app.use('/auth',      require('./routes/auth'));
app.use('/productos', require('./routes/productos'));
app.use('/chat',      require('./routes/chat'));

// Redirigir raíz
app.get('/', (req, res) => res.redirect('/productos'));

// 404
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404',
    mensaje: 'La página que buscas no existe.',
    userName: req.session.userName
  });
});

// ── Socket.io ────────────────────────────────────────────────────
let usuariosOnline = 0;

io.on('connection', socket => {
  usuariosOnline++;

  socket.on('unirse', nombre => {
    socket.userName = nombre;
    io.emit('usuariosOnline', usuariosOnline);
    io.emit('notificacion', `${nombre} se unió al chat`);
  });

  socket.on('mensajeChat', texto => {
    const hora = new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
    io.emit('mensajeChat', {
      usuario: socket.userName || 'Anónimo',
      texto,
      hora
    });
  });

  socket.on('disconnect', () => {
    usuariosOnline = Math.max(0, usuariosOnline - 1);
    io.emit('usuariosOnline', usuariosOnline);
    if (socket.userName) {
      io.emit('notificacion', `${socket.userName} salió del chat`);
    }
  });
});

// ── MongoDB + Servidor ───────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/miinventario';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB conectado');
    server.listen(PORT, () =>
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
    );
  })
  .catch(err => {
    console.error('❌ Error de MongoDB:', err.message);
    process.exit(1);
  });
