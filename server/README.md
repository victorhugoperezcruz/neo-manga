# Neo Manga Server

Backend API para el proyecto Neo Manga con autenticación JWT y MongoDB.

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js (versión 18 o superior)
- MongoDB instalado localmente O una cuenta de MongoDB Atlas

### Configuración

1. **Configurar variables de entorno**

   Edita el archivo `.env` y configura tu URI de MongoDB:

   ```env
   # Para MongoDB local:
   MONGODB_URI=mongodb://localhost:27017/neo-manga

   # Para MongoDB Atlas:
   MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@cluster.mongodb.net/neo-manga
   ```

2. **Instalar dependencias**

   ```bash
   npm install
   ```

3. **Poblar la base de datos**

   ```bash
   npm run seed
   ```

4. **Iniciar el servidor**

   ```bash
   npm start
   ```

   El servidor estará corriendo en `http://localhost:3000`

## 📚 Endpoints de la API

### Autenticación

#### POST /api/auth/register
Registrar un nuevo usuario.

**Body:**
```json
{
  "name": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": "...",
    "name": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com"
  }
}
```

#### POST /api/auth/login
Iniciar sesión.

**Body:**
```json
{
  "email": "juan@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com"
  }
}
```

#### GET /api/auth/verify
Verificar validez del token (requiere autenticación).

**Headers:**
```
Authorization: Bearer <token>
```

### Mangas (Protegidos - Requieren Autenticación)

#### GET /api/mangas
Obtener todos los mangas.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Mangas obtenidos exitosamente",
  "count": 6,
  "mangas": [...]
}
```

#### GET /api/mangas/:id
Obtener manga por ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Manga obtenido exitosamente",
  "manga": {
    "_id": "...",
    "title": "One Piece",
    "author": "Eiichiro Oda",
    ...
  }
}
```

## 🔐 Seguridad

- Las contraseñas se hashean con bcrypt antes de guardarlas
- Los tokens JWT expiran después de 1 hora
- Todas las rutas de mangas están protegidas con autenticación
- CORS está configurado para permitir peticiones desde `http://localhost:4200`

## 🛠️ Estructura del Proyecto

```
server/
├── src/
│   ├── models/
│   │   ├── User.js          # Modelo de usuario
│   │   └── Manga.js         # Modelo de manga
│   ├── routes/
│   │   ├── auth.js          # Rutas de autenticación
│   │   └── manga.js         # Rutas de mangas
│   ├── middleware/
│   │   └── auth.js          # Middleware de autenticación JWT
│   ├── scripts/
│   │   └── seedMangas.js    # Script para poblar BD
│   └── index.js             # Punto de entrada del servidor
├── .env                     # Variables de entorno
├── package.json
└── README.md
```

## 📝 Scripts Disponibles

- `npm start` - Inicia el servidor
- `npm run dev` - Inicia el servidor en modo desarrollo con auto-reload
- `npm run seed` - Pobla la base de datos con mangas iniciales

## 🐛 Troubleshooting

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo (si es local)
- Verifica que el URI de conexión en `.env` sea correcto
- Si usas MongoDB Atlas, verifica que tu IP esté en la whitelist

### Error: "JWT_SECRET is not defined"
- Asegúrate de que el archivo `.env` existe y contiene `JWT_SECRET`

### Error: "Port 3000 is already in use"
- Cambia el puerto en `.env`: `PORT=3001`
