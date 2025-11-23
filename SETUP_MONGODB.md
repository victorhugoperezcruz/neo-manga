# CONFIGURACIÓN DE MONGODB Y EJECUCIÓN DEL SERVIDOR

## 📋 Pasos para Conectar con tu Base de Datos

### 1. Actualizar la Conexión de MongoDB

El archivo `server/.env` está protegido por `.gitignore` (correcto para seguridad).

**Edita manualmente el archivo:**
```
server/.env
```

**Cambia esta línea:**
```env
MONGODB_URI=mongodb://localhost:27017/neo-manga
```

**Por esta:**
```env
MONGODB_URI=mongodb://localhost:27017/NeoManga
```

> **Nota:** Esto conectará con tu base de datos **NeoManga** que ves en MongoDB Compass.

---

### 2. Poblar la Base de Datos con Mangas

Tu base de datos está vacía (0 documentos en mangas y users). Necesitas poblarla:

```bash
cd server
npm run seed
```

**Output esperado:**
```
🌱 Iniciando seed de la base de datos...
✅ Conectado a MongoDB
🗑️  Colección de mangas limpiada
✅ 6 mangas insertados exitosamente

📚 Mangas en la base de datos:
1. Jujutsu Kaisen - Gege Akutami
2. Chainsaw Man - Tatsuki Fujimoto
3. Fullmetal Alchemist - Hiromu Arakawa
4. One Piece - Eiichiro Oda
5. Attack on Titan - Hajime Isayama
6. Death Note - Tsugumi Ohba

✨ Seed completado exitosamente
```

---

### 3. Iniciar el Servidor Backend

```bash
cd server
npm start
```

**Output esperado:**
```
✅ Conectado a MongoDB exitosamente
🚀 Servidor corriendo en http://localhost:3000
📚 API disponible en http://localhost:3000/api
```

---

### 4. Iniciar el Frontend Angular

En una nueva terminal:

```bash
cd client
npm start
```

**El frontend se abrirá en:** `http://localhost:4200`

---

## 🧪 Probar el Sistema

### Paso 1: Registrar un Usuario

1. Ve a: `http://localhost:4200/register`
2. **AHORA VERÁS UN FORMULARIO DIFERENTE** con 4 campos:
   - Nombre
   - Apellido
   - Correo Electrónico
   - Contraseña (mínimo 6 caracteres)
3. Completa el formulario
4. Click en "Registrarse"
5. Deberías ver: "Usuario registrado exitosamente"

### Paso 2: Verificar en MongoDB Compass

1. Refresca la colección `users` en MongoDB Compass
2. Deberías ver tu usuario registrado (con contraseña hasheada)

### Paso 3: Iniciar Sesión

1. Serás redirigido automáticamente a `/login`
2. Ingresa tus credenciales
3. Click en "Entrar"
4. Serás redirigido al catálogo de mangas

### Paso 4: Ver el Catálogo

- El catálogo mostrará los 6 mangas de la base de datos
- Sin login, no puedes acceder al catálogo

---

## 🔧 Troubleshooting

### Error: "Cannot connect to MongoDB"

**Solución:**
- Verifica que MongoDB esté corriendo
- En Windows, abre "Services" y busca "MongoDB"
- Si no está corriendo, inícialo

### Error: "Email ya está registrado"

**Solución:**
- Ese email ya existe en la BD
- Prueba con otro email o borra la colección users en Compass

### Los formularios siguen iguales

**Solución:**
- El servidor Angular guarda cache
- Presiona `Ctrl + C` para detener el servidor
- Ejecuta `npm start` nuevamente
- Refresca el navegador con `Ctrl + Shift + R`

---

## 📝 Resumen de Cambios

✅ **Formulario de registro actualizado** con 4 campos (antes tenía solo 2)
✅ **Formulario de login mejorado** con validación reactiva
✅ **Instrucciones para conectar** con tu base de datos NeoManga
✅ **Mensajes de error y éxito** en ambos formularios

**Archivo a editar manualmente:**
- `server/.env` → Cambiar `neo-manga` por `NeoManga`
