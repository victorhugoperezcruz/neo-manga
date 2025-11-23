import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: ['http://localhost:4200', 'http://localhost:4201'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Importar rutas
import authRoutes from './routes/auth.js';
import mangaRoutes from './routes/manga.js';
import reviewRoutes from './routes/reviews.js';
import userRoutes from './routes/users.js';

// Configurar rutas
app.use('/api/auth', authRoutes);
app.use('/api/mangas', mangaRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        message: 'API de Neo Manga Project',
        version: '2.0.0',
        endpoints: {
            auth: '/api/auth',
            mangas: '/api/mangas',
            reviews: '/api/reviews',
            users: '/api/users'
        }
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({
        message: 'Ruta no encontrada',
        error: 'NOT_FOUND'
    });
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Conectado a MongoDB exitosamente');

        // Iniciar servidor solo después de conectar a la base de datos
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
            console.log(`📚 API disponible en http://localhost:${PORT}/api`);
            console.log(`📝 Endpoints:`);
            console.log(`   - Auth: /api/auth`);
            console.log(`   - Mangas: /api/mangas`);
            console.log(`   - Reviews: /api/reviews`);
            console.log(`   - Users: /api/users`);
        });
    })
    .catch((error) => {
        console.error('❌ Error al conectar a MongoDB:', error.message);
        process.exit(1);
    });

// Manejo de cierre graceful
process.on('SIGINT', async () => {
    console.log('\n⚠️  Cerrando servidor...');
    await mongoose.connection.close();
    console.log('✅ Conexión a MongoDB cerrada');
    process.exit(0);
});
