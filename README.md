# 🎌 Neo Manga Project

Aplicación web full-stack para la gestión y exploración de mangas con sistema de autenticación, favoritos, listas de lectura y sistema de valoraciones.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#️-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Ejecución](#-ejecución)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Scripts Útiles](#-scripts-útiles)
- [Despliegue](#-despliegue)
- [Autor](#-autor)

## ✨ Características

### Frontend
- ✅ Catálogo de mangas con búsqueda y filtros
- ✅ Sistema de autenticación (registro/login)
- ✅ Perfil de usuario con gestión de información
- ✅ Sistema de favoritos
- ✅ Listas de lectura personalizadas
- ✅ Sistema de valoraciones con estrellas
- ✅ Interfaz moderna y responsive
- ✅ Confirmaciones para acciones destructivas

### Backend
- ✅ API RESTful con Express.js
- ✅ Base de datos MongoDB con Mongoose
- ✅ Autenticación JWT
- ✅ Encriptación de contraseñas con bcrypt
- ✅ CORS configurado
- ✅ Gestión de usuarios y mangas
- ✅ Sistema de ratings y reseñas

## 🛠️ Tecnologías

### Frontend
- **Angular 20.1.0** - Framework principal
- **TypeScript 5.8.2** - Lenguaje de programación
- **RxJS 7.8.0** - Programación reactiva
- **CSS3** - Estilos personalizados

### Backend
- **Node.js** - Runtime de JavaScript
- **Express 4.18.2** - Framework web
- **MongoDB** - Base de datos NoSQL
- **Mongoose 8.0.3** - ODM para MongoDB
- **JWT 9.0.2** - Autenticación basada en tokens
- **bcryptjs 2.4.3** - Hash de contraseñas
- **CORS 2.8.5** - Manejo de políticas CORS

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (v18 o superior)
- **npm** (v9 o superior)
- **MongoDB** (local o MongoDB Atlas)
- **Git**

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/victorhugoperezcruz/neo-manga.git
cd neo-manga
```

### 2. Instalación del Backend

```bash
cd server
npm install
```

### 3. Instalación del Frontend

```bash
cd ../client
npm install
```

## ⚙️ Configuración

### Backend - Variables de Entorno

Crea un archivo `.env` en la carpeta `server/`:

```env
# Configuración de MongoDB
MONGODB_URI=mongodb://localhost:27017/neo-manga
# O si usas MongoDB Atlas:
# MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/neo-manga

# JWT Secret (usa una cadena aleatoria segura)
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# Puerto del servidor
PORT=3000
```

> [!IMPORTANT]
> **NO subas el archivo `.env` a GitHub**. Ya está incluido en `.gitignore`.

### Frontend - Configuración de API

El frontend está configurado para conectarse al backend en `http://localhost:3000`. Si cambias el puerto, actualiza las rutas en los servicios de Angular.

## ▶️ Ejecución

### Opción 1: Ejecución Manual

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

### Opción 2: Usando scripts individuales

**Backend (modo desarrollo con watch):**
```bash
cd server
npm run dev
```

**Frontend:**
```bash
cd client
npm start
```

La aplicación estará disponible en:
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000

## 📁 Estructura del Proyecto

```
neo-manga-project/
├── client/                   # Frontend Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/        # Componentes de autenticación
│   │   │   ├── components/  # Componentes reutilizables
│   │   │   ├── manga/       # Componentes de mangas
│   │   │   ├── pages/       # Páginas principales
│   │   │   ├── services/    # Servicios de API
│   │   │   └── models/      # Interfaces TypeScript
│   │   └── styles/          # Estilos globales
│   └── package.json
│
├── server/                   # Backend Node.js
│   ├── src/
│   │   ├── models/          # Modelos de Mongoose
│   │   ├── routes/          # Rutas de Express
│   │   ├── middleware/      # Middlewares (auth, etc.)
│   │   ├── scripts/         # Scripts de utilidad
│   │   └── index.js         # Punto de entrada
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/profile` - Obtener perfil (requiere autenticación)
- `PUT /api/auth/profile` - Actualizar perfil

### Mangas
- `GET /api/mangas` - Listar todos los mangas
- `GET /api/mangas/:id` - Obtener manga por ID
- `POST /api/mangas` - Crear manga (admin)
- `PUT /api/mangas/:id` - Actualizar manga (admin)
- `DELETE /api/mangas/:id` - Eliminar manga (admin)

### Favoritos y Listas
- `POST /api/favorites/:mangaId` - Añadir a favoritos
- `DELETE /api/favorites/:mangaId` - Quitar de favoritos
- `POST /api/reading-list/:mangaId` - Añadir a lista de lectura
- `DELETE /api/reading-list/:mangaId` - Quitar de lista de lectura

### Valoraciones
- `POST /api/mangas/:id/rate` - Valorar un manga

## 🔧 Scripts Útiles

### Backend

```bash
# Iniciar servidor en modo desarrollo
npm run dev

# Iniciar servidor en producción
npm start

# Poblar base de datos con mangas de ejemplo
npm run seed

# Crear usuario administrador
npm run create-admin

# Listar usuarios
npm run list-users
```

### Frontend

```bash
# Iniciar servidor de desarrollo
npm start

# Compilar para producción
npm run build

# Ejecutar tests
npm test
```

## 🌐 Despliegue

### Opción 1: Vercel (Frontend) + Railway (Backend)

**Backend en Railway:**
1. Ve a [railway.app](https://railway.app)
2. Conecta tu repositorio GitHub
3. Selecciona la carpeta `server`
4. Configura las variables de entorno
5. Despliega

**Frontend en Vercel:**
1. Ve a [vercel.com](https://vercel.com)
2. Conecta tu repositorio
3. Configura el directorio raíz como `client`
4. Despliega automáticamente

### Opción 2: Render

1. Ve a [render.com](https://render.com)
2. Crea un Web Service para el backend
3. Crea un Static Site para el frontend
4. Configura variables de entorno

## 👨‍💻 Autor

**Victor Hugo Perez Cruz**

Proyecto desarrollado para el curso de Sistemas Escalables
Universidad: [Tu Universidad]
Semestre: 9

---

## 📝 Licencia

Este es un proyecto académico desarrollado con fines educativos.

## 🙏 Agradecimientos

- Docente del curso de Sistemas Escalables
- Comunidad de Angular y Node.js
- MongoDB University

---

**Repositorio**: https://github.com/victorhugoperezcruz/neo-manga
