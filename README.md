# Neo Manga Project

Aplicación web full-stack para la exploración, catalogación y gestión de mangas. Implementa una arquitectura desacoplada con un cliente SPA en Angular 20, una API REST en Node.js con Express y persistencia NoSQL en MongoDB mediante Mongoose. Incluye autenticación basada en JWT, control de acceso por roles (`user` y `admin`), gestión de favoritos, listas de lectura con seguimiento de estado, sistema de reseñas con cálculo automático de calificaciones y un motor de recomendaciones personalizado.

## Tabla de contenidos

1. [Descripción general y arquitectura](#descripción-general-y-arquitectura)
2. [Funcionalidades principales](#funcionalidades-principales)
3. [Stack tecnológico](#stack-tecnológico)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Modelos de datos (MongoDB / Mongoose)](#modelos-de-datos-mongodb--mongoose)
6. [Referencia de la API REST](#referencia-de-la-api-rest)
7. [Arquitectura del frontend (Angular)](#arquitectura-del-frontend-angular)
8. [Requisitos previos](#requisitos-previos)
9. [Instalación y configuración](#instalación-y-configuración)
10. [Ejecución](#ejecución)
11. [Scripts disponibles](#scripts-disponibles)
12. [Seguridad y buenas prácticas](#seguridad-y-buenas-prácticas)
13. [Despliegue](#despliegue)
14. [Solución de problemas comunes](#solución-de-problemas-comunes)
15. [Documentación complementaria](#documentación-complementaria)
16. [Autor, licencia y agradecimientos](#autor-licencia-y-agradecimientos)

---

## Descripción general y arquitectura

Neo Manga Project sigue una arquitectura cliente-servidor desacoplada:

```
+---------------------------+        HTTP / JSON (CORS)        +-----------------------------+
|     Frontend (client/)    |  ----------------------------->  |      Backend (server/)      |
|  Angular 20 + TypeScript  |         Authorization:           |   Node.js (ESM) + Express   |
|  Bootstrap 5.3 + RxJS     |         Bearer <JWT>             |   Middleware Auth / Admin   |
+---------------------------+  <-----------------------------  +--------------+--------------+
                                                                              |
                                                                              | Mongoose ODM
                                                                              v
                                                               +-----------------------------+
                                                               |           MongoDB           |
                                                               |  Colecciones:               |
                                                               |  - users                    |
                                                               |  - mangas                   |
                                                               |  - reviews                  |
                                                               +-----------------------------+
```

- **Frontend (`client/`)**: Aplicación de una sola página (SPA) construida con componentes *standalone* de Angular 20, enrutamiento reactivo, formularios reactivos y estilos con Bootstrap 5.3 en modo oscuro.
- **Backend (`server/`)**: API RESTful desarrollada en Node.js con módulos ES (`"type": "module"`) y Express 4. Gestiona autenticación sin estado con JWT, validación de roles, lógica de negocio para reseñas y recomendaciones, y cierre controlado (*graceful shutdown*) ante señales `SIGINT`.
- **Base de datos (MongoDB)**: Almacena usuarios, catálogo de mangas (con capítulos embebidos y métricas de calificación) y reseñas referenciadas con restricción de unicidad por usuario y manga.

---

## Funcionalidades principales

### Autenticación y control de acceso
- Registro de usuarios con validación de campos obligatorios, formato de correo electrónico, unicidad de correo y longitud mínima de contraseña (8 caracteres).
- Inicio de sesión con generación de tokens JWT firmados (`HS256`) y expiración configurable (por defecto 1 hora).
- Verificación de sesión activa mediante endpoint dedicado (`/api/auth/verify`).
- Control de acceso basado en roles (`user` y `admin`) mediante middlewares dedicados (`authMiddleware` e `isAdmin`).

### Catálogo y descubrimiento de mangas
- Consulta pública del catálogo con soporte para:
  - Búsqueda de texto insensible a mayúsculas/minúsculas por título o autor.
  - Filtrado por género y por estado de publicación (`En publicación`, `Finalizado`, `Pausado`).
  - Ordenamiento por fecha de creación (más recientes o más antiguos), orden alfabético ascendente/descendente o calificación promedio.
- Secciones especializadas de mangas destacados (`/api/mangas/featured`, máximo 6) y últimos agregados (`/api/mangas/latest`, máximo 8).
- Vista de detalle por identificador de manga.
- Motor de recomendaciones personalizadas (`/api/mangas/recommendations`): analiza los géneros presentes en los mangas favoritos del usuario, excluye los ya marcados como favoritos y ordena por calificación; si no hay suficientes resultados (menos de 6), completa la lista con los mangas mejor calificados del catálogo.

### Perfil de usuario, favoritos y listas de lectura
- Consulta y actualización del perfil de usuario (nombre, apellido y correo electrónico con verificación de duplicados), devolviendo favoritos y lista de lectura poblados.
- Gestión de mangas favoritos (listar, agregar y eliminar).
- Lista de lectura personalizada con seguimiento de estado (`reading`, `completed`, `paused`) y fecha de adición (`addedAt`), con soporte para agregar, actualizar estado y eliminar elementos.

### Reseñas y valoraciones
- Creación, edición y eliminación de reseñas con calificación de 1 a 5 estrellas y comentario opcional de hasta 1000 caracteres.
- Restricción de una sola reseña por usuario y manga mediante índice compuesto único `{ user: 1, manga: 1 }`.
- Recálculo automático de `averageRating` y `totalReviews` en el documento `Manga` tras cada creación, edición o eliminación de reseña.
- Validación de propiedad: solo el autor de una reseña puede editarla o eliminarla.

### Administración
- Operaciones CRUD completas sobre el catálogo de mangas (`POST`, `PUT`, `DELETE` en `/api/mangas`) restringidas exclusivamente a usuarios con rol `admin`.
- Scripts de consola para poblar la base de datos inicial, crear cuentas administrativas y auditar usuarios registrados.

---

## Stack tecnológico

### Frontend (`client/`)

| Tecnología | Versión | Propósito |
| --- | --- | --- |
| Angular | `^20.1.0` | Framework principal SPA (componentes standalone) |
| TypeScript | `~5.8.2` | Tipado estático |
| RxJS | `~7.8.0` | Programación reactiva y manejo de observables |
| Bootstrap | `5.3.2` (CDN) | Sistema de diseño responsivo y tema oscuro (`data-bs-theme="dark"`) |
| Zone.js | `~0.15.0` | Detección de cambios en Angular |
| Angular CLI / Build | `^20.1.6` | Compilación y servidor de desarrollo |
| Jasmine / Karma | `~5.8.0` / `~6.4.0` | Pruebas unitarias |

### Backend (`server/`)

| Tecnología | Versión | Propósito |
| --- | --- | --- |
| Node.js | `>= 18` | Entorno de ejecución JavaScript (ES Modules) |
| Express | `^4.18.2` | Framework HTTP para la API REST |
| MongoDB | Local o Atlas | Base de datos NoSQL orientada a documentos |
| Mongoose | `^8.0.3` | Modelado de datos (ODM), validaciones y relaciones |
| jsonwebtoken | `^9.0.2` | Generación y verificación de tokens JWT |
| bcryptjs | `^2.4.3` | Hashing seguro de contraseñas |
| cors | `^2.8.5` | Control de acceso entre orígenes (CORS) |
| dotenv | `^16.3.1` | Carga de variables de entorno desde `.env` |

---

## Estructura del proyecto

```
neo-manga-project/
├── client/                              # Aplicación frontend en Angular 20
│   ├── public/                          # Recursos estáticos públicos
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   │   └── dashboard/           # Panel de administración
│   │   │   ├── auth/
│   │   │   │   ├── login/               # Formulario de inicio de sesión
│   │   │   │   └── register/            # Formulario de registro
│   │   │   ├── components/
│   │   │   │   └── navbar/              # Barra de navegación
│   │   │   ├── manga/
│   │   │   │   ├── manga-card/          # Tarjeta de presentación de manga
│   │   │   │   ├── manga-catalog/       # Vista del catálogo de mangas
│   │   │   │   ├── manga-detail/        # Vista de detalle de un manga
│   │   │   │   ├── manga.model.ts       # Interfaz TypeScript de Manga
│   │   │   │   └── manga.routes.ts      # Rutas del módulo de mangas
│   │   │   ├── pages/
│   │   │   │   ├── home/                # Página de inicio
│   │   │   │   └── not-found/           # Página 404
│   │   │   ├── services/
│   │   │   │   ├── auth.ts              # Servicio de autenticación
│   │   │   │   ├── manga.ts             # Servicio de mangas
│   │   │   │   └── user.ts              # Servicio de perfil y listas
│   │   │   ├── user/
│   │   │   │   └── profile/             # Vista de perfil de usuario
│   │   │   ├── app.config.ts            # Configuración de providers y router
│   │   │   ├── app.routes.ts            # Definición de rutas principales
│   │   │   └── app.ts / app.html        # Componente raíz y layout principal
│   │   ├── index.html                   # Documento HTML base (Bootstrap 5.3)
│   │   ├── main.ts                      # Punto de arranque de Angular
│   │   └── styles.css                   # Estilos globales
│   ├── angular.json                     # Configuración de Angular CLI
│   └── package.json                     # Dependencias y scripts del frontend
│
├── server/                              # API REST en Node.js + Express
│   ├── src/
│   │   ├── middleware/
│   │   │   ├── auth.js                  # Verificación de token JWT (Bearer)
│   │   │   └── isAdmin.js               # Verificación de rol administrador
│   │   ├── models/
│   │   │   ├── Manga.js                 # Esquema Mongoose de mangas
│   │   │   ├── Review.js                # Esquema Mongoose de reseñas
│   │   │   └── User.js                  # Esquema Mongoose de usuarios
│   │   ├── routes/
│   │   │   ├── auth.js                  # Endpoints /api/auth
│   │   │   ├── manga.js                 # Endpoints /api/mangas
│   │   │   ├── reviews.js               # Endpoints /api/reviews
│   │   │   └── users.js                 # Endpoints /api/users
│   │   ├── scripts/
│   │   │   ├── createAdmin.js           # Crea o promueve un usuario admin
│   │   │   ├── listUsers.js             # Lista usuarios registrados en MongoDB
│   │   │   └── seedMangas.js            # Puebla la BD con 6 mangas iniciales
│   │   └── index.js                     # Punto de entrada del servidor Express
│   ├── .gitignore
│   ├── package.json                     # Dependencias y scripts del backend
│   └── README.md                        # Documentación específica del backend
│
├── .gitignore                           # Archivos excluidos del control de versiones
├── package.json                         # Configuración raíz del workspace
├── vercel.json                          # Configuración de despliegue en Vercel
├── SETUP_MONGODB.md                     # Guía paso a paso de conexión con MongoDB
├── STATUS.md                            # Registro de verificación del estado del sistema
├── TROUBLESHOOTING.md                   # Guía de diagnóstico de incidencias
└── README.md                            # Documentación principal del proyecto
```

---

## Modelos de datos (MongoDB / Mongoose)

Todos los esquemas utilizan `{ timestamps: true }`, lo que añade automáticamente los campos `createdAt` y `updatedAt`.

### Modelo `User` (`server/src/models/User.js`)

| Campo | Tipo | Obligatorio | Restricciones / Valor por defecto |
| --- | --- | --- | --- |
| `name` | `String` | Sí | `trim: true` |
| `lastName` | `String` | Sí | `trim: true` |
| `email` | `String` | Sí | `unique: true`, `lowercase: true`, `trim: true`, validación regex de correo |
| `password` | `String` | Sí | `minlength: 8`; hasheado automáticamente en hook `pre('save')` con bcrypt (10 rondas) |
| `role` | `String` | No | Enum: `'user'`, `'admin'`. Por defecto: `'user'` |
| `favorites` | `[ObjectId]` | No | Referencia a `Manga` |
| `readingList` | `[Subdocumento]` | No | Array de `{ manga: ObjectId (ref Manga), status: 'reading' \| 'completed' \| 'paused' (default 'reading'), addedAt: Date }` |

- **Métodos de instancia**:
  - `comparePassword(candidatePassword)`: compara la contraseña en texto plano contra el hash almacenado mediante `bcrypt.compare`.
  - `toJSON()`: elimina automáticamente el campo `password` antes de serializar el documento en respuestas HTTP.

### Modelo `Manga` (`server/src/models/Manga.js`)

| Campo | Tipo | Obligatorio | Restricciones / Valor por defecto |
| --- | --- | --- | --- |
| `title` | `String` | Sí | `trim: true` |
| `author` | `String` | Sí | `trim: true` |
| `editorial` | `String` | No | `trim: true` |
| `synopsis` | `String` | Sí | Descripción argumental del manga |
| `coverUrl` | `String` | Sí | URL de la imagen de portada |
| `genres` | `[String]` | No | Lista de géneros (`trim: true`) |
| `status` | `String` | No | Enum: `'En publicación'`, `'Finalizado'`, `'Pausado'`. Por defecto: `'En publicación'` |
| `chapters` | `[Subdocumento]` | No | Array de `{ number: Number (req), title: String (req), releaseDate: Date }` |
| `featured` | `Boolean` | No | Por defecto: `false` |
| `publishedDate` | `Date` | No | Por defecto: `Date.now` |
| `averageRating` | `Number` | No | Rango `0` a `5`, por defecto `0` |
| `totalReviews` | `Number` | No | Mínimo `0`, por defecto `0` |

### Modelo `Review` (`server/src/models/Review.js`)

| Campo | Tipo | Obligatorio | Restricciones / Valor por defecto |
| --- | --- | --- | --- |
| `user` | `ObjectId` | Sí | Referencia a `User` |
| `manga` | `ObjectId` | Sí | Referencia a `Manga` |
| `rating` | `Number` | Sí | Rango numérico entre `1` y `5` |
| `comment` | `String` | No | Máximo `1000` caracteres, `trim: true` |

- **Índice compuesto**: `{ user: 1, manga: 1 }` con `{ unique: true }` para garantizar que un usuario solo pueda publicar una reseña por cada manga.

---

## Referencia de la API REST

- **URL base en desarrollo**: `http://localhost:3000`
- **Formato de datos**: `application/json`
- **Encabezado de autenticación** (para rutas protegidas):
  ```http
  Authorization: Bearer <token_jwt>
  ```

### Estado de la API

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/` | Público | Devuelve metadatos de la API, versión (`2.0.0`) y listado de rutas base |

### Autenticación (`/api/auth`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Público | Registra un nuevo usuario (`name`, `lastName`, `email`, `password`) |
| `POST` | `/api/auth/login` | Público | Autentica credenciales (`email`, `password`) y devuelve token JWT y datos del usuario |
| `GET` | `/api/auth/verify` | Autenticado | Verifica la validez del token actual y devuelve la información actualizada del usuario |

**Ejemplo de registro (`POST /api/auth/register`)**:
```json
{
  "name": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "password": "password123"
}
```

**Ejemplo de respuesta de inicio de sesión (`POST /api/auth/login`)**:
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com",
    "role": "user"
  }
}
```

### Mangas (`/api/mangas`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/mangas` | Público | Lista todos los mangas con filtros y ordenamiento opcionales |
| `GET` | `/api/mangas/featured` | Público | Devuelve hasta 6 mangas marcados como destacados (`featured: true`) |
| `GET` | `/api/mangas/latest` | Público | Devuelve los 8 mangas agregados más recientemente |
| `GET` | `/api/mangas/recommendations` | Autenticado | Devuelve hasta 6 recomendaciones basadas en los géneros favoritos del usuario |
| `GET` | `/api/mangas/:id` | Público | Obtiene el detalle completo de un manga por su `ObjectId` |
| `POST` | `/api/mangas` | Admin | Crea un nuevo manga (`title`, `author`, `synopsis`, `coverUrl`, y opcionales `editorial`, `genres`, `status`) |
| `PUT` | `/api/mangas/:id` | Admin | Actualiza los campos de un manga existente |
| `DELETE` | `/api/mangas/:id` | Admin | Elimina un manga del catálogo |

**Parámetros de consulta admitidos en `GET /api/mangas`**:
- `search`: busca coincidencias parciales (case-insensitive) en `title` o `author`.
- `genre`: filtra mangas que incluyan el género especificado.
- `status`: filtra por estado (`En publicación`, `Finalizado`, `Pausado`).
- `sort`: controla el orden de los resultados:
  - `title-asc`: título A-Z.
  - `title-desc`: título Z-A.
  - `rating`: mayor calificación promedio y mayor cantidad de reseñas.
  - `oldest`: más antiguos primero.
  - *(por defecto)*: más recientes primero (`createdAt: -1`).

### Reseñas (`/api/reviews`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/reviews` | Autenticado | Crea una reseña (`mangaId`, `rating`, `comment`) y recalcula métricas del manga |
| `GET` | `/api/reviews/manga/:mangaId` | Público | Lista las reseñas de un manga ordenadas por fecha descendente (con `name` y `lastName` del autor) |
| `GET` | `/api/reviews/user/:userId` | Público | Lista las reseñas publicadas por un usuario (con `title` y `coverUrl` del manga) |
| `PUT` | `/api/reviews/:id` | Autenticado (dueño) | Actualiza `rating` y/o `comment` de una reseña propia y recalcula métricas del manga |
| `DELETE` | `/api/reviews/:id` | Autenticado (dueño) | Elimina una reseña propia y recalcula métricas del manga |

### Usuarios, favoritos y lista de lectura (`/api/users`)

Todas las rutas bajo `/api/users` requieren autenticación JWT.

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Autenticado | Obtiene el perfil del usuario actual con `favorites` y `readingList.manga` poblados |
| `PUT` | `/api/users/profile` | Autenticado | Actualiza `name`, `lastName` y/o `email` del usuario autenticado |
| `GET` | `/api/users/favorites` | Autenticado | Obtiene la lista completa de mangas favoritos del usuario |
| `POST` | `/api/users/favorites/:mangaId` | Autenticado | Agrega un manga a favoritos |
| `DELETE` | `/api/users/favorites/:mangaId` | Autenticado | Quita un manga de favoritos |
| `GET` | `/api/users/reading-list` | Autenticado | Obtiene la lista de lectura con los mangas poblados |
| `POST` | `/api/users/reading-list` | Autenticado | Agrega un manga a la lista de lectura (`{ mangaId, status }`, default `reading`) |
| `PUT` | `/api/users/reading-list/:mangaId` | Autenticado | Actualiza el estado de lectura (`reading`, `completed`, `paused`) |
| `DELETE` | `/api/users/reading-list/:mangaId` | Autenticado | Quita un manga de la lista de lectura |

### Códigos de error estándar

Las respuestas de error siguen el formato `{ "message": "...", "error": "CODIGO" }`. Entre los códigos manejados por el servidor se encuentran:

- `400`: `MISSING_FIELDS`, `MISSING_CREDENTIALS`, `INVALID_ID`, `EMAIL_IN_USE`, `ALREADY_IN_FAVORITES`, `ALREADY_IN_READING_LIST`, `DUPLICATE_REVIEW`
- `401`: `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `TOKEN_EXPIRED`, `INVALID_TOKEN`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND`, `USER_NOT_FOUND`, `MANGA_NOT_FOUND`, `REVIEW_NOT_FOUND`, `NOT_IN_READING_LIST`
- `409`: `EMAIL_EXISTS`
- `500`: `INTERNAL_SERVER_ERROR`

---

## Arquitectura del frontend (Angular)

El cliente Angular está organizado mediante componentes *standalone* y enrutamiento centralizado en `client/src/app/app.routes.ts`.

### Rutas definidas

| Ruta | Componente | Descripción |
| --- | --- | --- |
| `/home` | `HomeComponent` | Página de inicio |
| `/catalog` | `MangaCatalogComponent` | Catálogo general de mangas con tarjetas (`MangaCardComponent`) |
| `/manga/:id` | `MangaDetailComponent` | Vista detallada de un manga específico |
| `/login` | `LoginComponent` | Formulario reactivo de inicio de sesión |
| `/register` | `RegisterComponent` | Formulario reactivo de registro de usuario |
| `/` | Redirección | Redirige automáticamente a `/home` |
| `**` | `NotFoundComponent` | Página de error 404 para rutas inexistentes |

### Componentes y servicios adicionales
- **Layout y navegación**: `AppComponent` (barra de navegación principal y pie de página) y `Navbar`.
- **Módulos de usuario y administración**: `Profile` (`client/src/app/user/profile/`) y `Dashboard` (`client/src/app/admin/dashboard/`).
- **Servicios**: `Auth`, `MangaService` y `User` ubicados en `client/src/app/services/`.
- **Modelo**: interfaz `Manga` en `client/src/app/manga/manga.model.ts`.

---

## Requisitos previos

Antes de instalar y ejecutar el proyecto, asegúrate de contar con:

- **Node.js**: versión 18 o superior.
- **npm**: versión 9 o superior.
- **MongoDB**: instancia local (puerto `27017`) o clúster en MongoDB Atlas.
- **Git**: para clonar y gestionar el repositorio.

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/victorhugoperezcruz/neo-manga.git
cd neo-manga
```

### 2. Instalar dependencias del backend

```bash
cd server
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd ../client
npm install
```

### 4. Configurar variables de entorno del backend

Crea un archivo `.env` dentro de la carpeta `server/` con las siguientes variables:

```env
# URI de conexión a MongoDB (local o Atlas)
MONGODB_URI=mongodb://localhost:27017/neo-manga
# Ejemplo para base de datos local nombrada NeoManga:
# MONGODB_URI=mongodb://localhost:27017/NeoManga
# Ejemplo para MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@cluster.mongodb.net/neo-manga

# Clave secreta para firmar tokens JWT (usar una cadena larga y aleatoria)
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# Duración de los tokens JWT (opcional, por defecto 1h)
JWT_EXPIRES_IN=1h

# Puerto de escucha del servidor Express (opcional, por defecto 3000)
PORT=3000

# Entorno de ejecución (opcional: development o production)
NODE_ENV=development
```

> [!IMPORTANT]
> Nunca subas el archivo `.env` al repositorio. Ya se encuentra excluido en `.gitignore`.

### 5. Poblar la base de datos y crear usuario administrador (opcional)

Desde la carpeta `server/`:

```bash
# Inserta 6 mangas de ejemplo (limpia previamente la colección mangas)
npm run seed

# Crea el usuario administrador inicial (o promueve su rol a admin si ya existe)
npm run create-admin
```

El script `seed` inserta los siguientes 6 mangas iniciales: *Jujutsu Kaisen*, *Chainsaw Man*, *Fullmetal Alchemist*, *One Piece*, *Attack on Titan* y *Death Note*.

El script `create-admin` crea la cuenta con las credenciales iniciales:
- **Email**: `admin@neomanga.com`
- **Contraseña**: `admin12345`
- **Rol**: `admin`

Cambia la contraseña después del primer inicio de sesión en entornos compartidos o de producción.

### 6. Configuración de CORS y URL de la API

El backend acepta por defecto peticiones CORS con credenciales desde `http://localhost:4200` y `http://localhost:4201` (configurado en `server/src/index.js`). El frontend se comunica con el servidor en `http://localhost:3000`; si modificas el puerto del backend o despliegas en otro dominio, actualiza tanto la lista de orígenes permitidos en `server/src/index.js` como la URL base en los servicios de Angular.

---

## Ejecución

Para ejecutar el proyecto completo en desarrollo local, abre dos terminales:

**Terminal 1 — Backend (con recarga automática mediante `node --watch`)**:
```bash
cd server
npm run dev
```

Para iniciar el backend sin modo watch:
```bash
cd server
npm start
```

**Terminal 2 — Frontend (servidor de desarrollo de Angular)**:
```bash
cd client
npm start
```

Una vez iniciados ambos servicios:
- **Frontend**: `http://localhost:4200`
- **Backend API**: `http://localhost:3000` (raíz de verificación en `http://localhost:3000/` y recursos bajo `http://localhost:3000/api`)

---

## Scripts disponibles

### Backend (`server/package.json`)

| Comando | Script ejecutado | Descripción |
| --- | --- | --- |
| `npm start` | `node src/index.js` | Inicia el servidor en modo normal/producción |
| `npm run dev` | `node --watch src/index.js` | Inicia el servidor en desarrollo con reinicio automático |
| `npm run seed` | `node src/scripts/seedMangas.js` | Limpia la colección `mangas` e inserta 6 mangas de ejemplo |
| `npm run create-admin` | `node src/scripts/createAdmin.js` | Crea el usuario administrador o actualiza su rol a `admin` |
| `npm run list-users` | `node src/scripts/listUsers.js` | Muestra en consola los usuarios registrados (sin contraseñas) |

### Frontend (`client/package.json`)

| Comando | Script ejecutado | Descripción |
| --- | --- | --- |
| `npm start` | `ng serve` | Inicia el servidor de desarrollo de Angular en el puerto `4200` |
| `npm run build` | `ng build` | Compila la aplicación para producción en `dist/client/browser` |
| `npm run watch` | `ng build --watch --configuration development` | Compila en modo desarrollo observando cambios |
| `npm test` | `ng test` | Ejecuta las pruebas unitarias con Karma y Jasmine |

---

## Seguridad y buenas prácticas

- **Almacenamiento de contraseñas**: encriptación unidireccional mediante `bcryptjs` (salt de 10 rondas) en un hook `pre('save')` de Mongoose. El campo `password` se excluye de toda respuesta JSON a través del método `toJSON()`.
- **Autenticación sin estado**: tokens JWT firmados con `JWT_SECRET` y expiración por defecto de 1 hora (`JWT_EXPIRES_IN`). El middleware `auth.js` distingue entre token ausente, expirado (`TokenExpiredError`) e inválido (`JsonWebTokenError`).
- **Autorización por roles**: el middleware `isAdmin.js` consulta el usuario en MongoDB en cada solicitud protegida para validar que `user.role === 'admin'`.
- **Propiedad de recursos**: la edición y eliminación de reseñas verifican que `review.user` coincida con el usuario autenticado.
- **CORS restringido**: configuración explícita de orígenes permitidos con soporte para credenciales.
- **Cierre controlado**: el servidor escucha la señal `SIGINT` para cerrar ordenadamente la conexión con MongoDB antes de finalizar el proceso.

---

## Despliegue

El repositorio incluye un archivo `vercel.json` en la raíz configurado para compilar el frontend Angular (`client/package.json` con salida en `dist/client/browser`) y enrutar solicitudes `/api/(.*)` junto con el fallback de SPA hacia `/index.html`.

### Opción 1: Vercel (Frontend) + Railway (Backend)

**Backend en Railway:**
1. Crea un nuevo proyecto en [railway.app](https://railway.app) conectado al repositorio de GitHub.
2. Configura la carpeta raíz del servicio como `server`.
3. Define las variables de entorno (`MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `NODE_ENV=production`).
4. Asegúrate de agregar la URL del frontend desplegado en la configuración de CORS (`server/src/index.js`).
5. Despliega el servicio.

**Frontend en Vercel:**
1. Importa el repositorio en [vercel.com](https://vercel.com).
2. Configura el directorio raíz como `client` (o utiliza la configuración de `vercel.json`).
3. Ajusta la URL de la API en los servicios de Angular para apuntar al dominio del backend en Railway.
4. Ejecuta el despliegue.

### Opción 2: Render

1. En [render.com](https://render.com), crea un **Web Service** apuntando a la carpeta `server` (`npm install` / `npm start`) con las variables de entorno correspondientes.
2. Crea un **Static Site** apuntando a la carpeta `client` (`npm install && npm run build`, directorio de publicación `dist/client/browser`).
3. Configura los orígenes CORS en el backend y la URL del backend en el frontend.

---

## Solución de problemas comunes

- **Error al conectar con MongoDB (`Cannot connect to MongoDB`)**: verifica que el servicio local de MongoDB esté en ejecución (en Windows, desde *Servicios* buscando `MongoDB`), o que la URI y la lista blanca de IPs en MongoDB Atlas sean correctas.
- **`JWT_SECRET is not defined`**: comprueba que el archivo `server/.env` existe y define `JWT_SECRET`.
- **Puerto `3000` en uso**: cambia `PORT` en `server/.env` (por ejemplo `PORT=3001`) y actualiza la URL del backend en el cliente.
- **Base de datos vacía**: ejecuta `npm run seed` dentro de `server/` para cargar el catálogo inicial.
- **Cambios en formularios o vistas que no se reflejan**: detén el servidor de Angular (`Ctrl + C`), vuélvelo a iniciar con `npm start` y recarga el navegador sin caché (`Ctrl + Shift + R`).

---

## Documentación complementaria

El repositorio contiene guías adicionales de referencia técnica:

- [SETUP_MONGODB.md](SETUP_MONGODB.md): pasos detallados para conectar MongoDB local/Compass y probar el flujo completo de registro y catálogo.
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md): guía extendida de diagnóstico y verificación de datos en MongoDB Compass.
- [STATUS.md](STATUS.md): registro de verificaciones del estado del sistema.
- [server/README.md](server/README.md): documentación específica del servidor backend.

---

## Autor, licencia y agradecimientos

- **Autor**: Víctor Hugo Pérez Cruz
- **Contexto académico**: Proyecto desarrollado para el curso de Sistemas Escalables (Semestre 9)
- **Repositorio**: https://github.com/victorhugoperezcruz/neo-manga
- **Licencia**: Proyecto académico desarrollado con fines educativos.
- **Agradecimientos**: Docente del curso de Sistemas Escalables, comunidad de Angular y Node.js, y MongoDB University.
