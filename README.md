# 📦 MiInventarioExpress

**Materia:** Aplicaciones Web  
**Universidad:** Universidad Politécnica Salesiana  
**Unidad:** 2 - Programación del lado del servidor  
**Tarea:** #1  
**Alumno:** Jonathan Cristhian Macias Soledispa

---

## Descripción

MiInventarioExpress es una aplicación web completa para gestión de productos, construida con **Node.js**, **Express**, **MongoDB** y **Socket.io**. Permite registrar, editar y eliminar productos con imágenes, autenticación de usuarios y un chat en tiempo real entre administradores.

---

## ⚙️ Funcionalidades Implementadas

| # | Tarea | Estado |
|---|-------|--------|
| 1 | Repositorio en GitHub con 3+ commits y README | ✅ |
| 2 | `npm init`, dependencias instaladas, `.gitignore` | ✅ |
| 3 | Estructura MVC (models, routes, views, public, uploads) | ✅ |
| 4 | CRUD completo de productos con Express + MongoDB | ✅ |
| 5 | Esquema Mongoose: nombre, precio, descripción, imagen | ✅ |
| 6 | Carga de imágenes con Multer (validación tipo y tamaño) | ✅ |
| 7 | Autenticación login/logout con express-session y bcryptjs | ✅ |
| 8 | Validaciones con express-validator y control de errores | ✅ |
| 9 | Vistas con Handlebars (lista, formulario, login) | ✅ |
| 10 | Chat en tiempo real con Socket.io | ✅ |
| 11 | Pruebas manuales con Postman y navegador | ✅ |

---

## 🛠️ Tecnologías Utilizadas

- **Node.js** + **Express.js** — servidor web y rutas
- **MongoDB** + **Mongoose** — base de datos y modelos
- **express-handlebars** — motor de plantillas (MVC/vistas)
- **express-session** + **bcryptjs** — autenticación segura
- **Multer** — carga de archivos con validación
- **express-validator** — validación de formularios
- **Socket.io** — chat en tiempo real
- **method-override** — soporte PUT/DELETE desde formularios
- **connect-flash** — mensajes flash entre redirecciones
- **Bootstrap 5** + **Font Awesome** — interfaz de usuario

---

## 📂 Estructura del Proyecto

```
MiInventarioExpress/
├── app.js                  → Servidor principal (Express + Socket.io)
├── .env                    → Variables de entorno
├── .gitignore
├── package.json
├── config/
│   ├── auth.js             → Middleware de autenticación
│   └── multer.js           → Configuración de carga de imágenes
├── models/
│   ├── User.js             → Modelo de usuario (bcrypt)
│   └── Producto.js         → Modelo de producto (Mongoose)
├── routes/
│   ├── auth.js             → Rutas login/register/logout
│   ├── productos.js        → Rutas CRUD de productos
│   └── chat.js             → Ruta del chat
├── views/
│   ├── layouts/main.handlebars
│   ├── partials/navbar.handlebars
│   ├── partials/footer.handlebars
│   ├── auth/
│   │   ├── login.handlebars
│   │   └── register.handlebars
│   ├── productos/
│   │   ├── index.handlebars
│   │   └── form.handlebars
│   ├── chat/index.handlebars
│   └── error.handlebars
├── public/
│   └── css/style.css
└── uploads/                → Imágenes subidas
```

---

## 🚀 Instrucciones de Instalación y Uso

### Requisitos previos
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) corriendo localmente (puerto 27017)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/JonathanCMSS/MiInventarioExpress.git
cd MiInventarioExpress

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Editar el archivo .env con tus datos (ya viene con valores por defecto)

# 4. Ejecutar la aplicación
npm start

# 5. Abrir en el navegador
# http://localhost:3000
```

### Primer uso
1. Ir a `http://localhost:3000/auth/register` para crear una cuenta
2. Iniciar sesión en `http://localhost:3000/auth/login`
3. Gestionar productos desde `http://localhost:3000/productos`
4. Usar el chat en `http://localhost:3000/chat`

---

## 🧪 Pruebas con Postman

Para probar la API REST:

| Método | URL | Descripción |
|--------|-----|-------------|
| GET    | `/productos` | Listar productos |
| POST   | `/productos` | Crear producto |
| GET    | `/productos/:id/editar` | Ver formulario edición |
| PUT    | `/productos/:id` | Actualizar producto |
| DELETE | `/productos/:id` | Eliminar producto |
| POST   | `/auth/login` | Iniciar sesión |
| GET    | `/auth/logout` | Cerrar sesión |
