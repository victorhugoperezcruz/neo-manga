import express from 'express';
import User from '../models/User.js';
import Manga from '../models/Manga.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Todas estas rutas requieren autenticación
router.use(authMiddleware);

// GET /api/users/profile - Obtener perfil del usuario actual
router.get('/profile', async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId)
            .populate('favorites', 'title coverUrl author')
            .populate('readingList.manga', 'title coverUrl author');

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                error: 'USER_NOT_FOUND'
            });
        }

        res.json({
            message: 'Perfil obtenido exitosamente',
            user
        });
    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({
            message: 'Error al obtener perfil',
            error: error.message
        });
    }
});

// PUT /api/users/profile - Actualizar perfil del usuario
router.put('/profile', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, lastName, email } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                error: 'USER_NOT_FOUND'
            });
        }

        // Actualizar campos
        if (name) user.name = name;
        if (lastName) user.lastName = lastName;
        if (email) {
            // Verificar que el email no esté en uso
            const emailExists = await User.findOne({ email, _id: { $ne: userId } });
            if (emailExists) {
                return res.status(400).json({
                    message: 'El email ya está en uso',
                    error: 'EMAIL_IN_USE'
                });
            }
            user.email = email;
        }

        await user.save();

        res.json({
            message: 'Perfil actualizado exitosamente',
            user
        });
    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({
            message: 'Error al actualizar perfil',
            error: error.message
        });
    }
});

// POST /api/users/favorites/:mangaId - Añadir manga a favoritos
router.post('/favorites/:mangaId', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { mangaId } = req.params;

        // Verificar que el manga existe
        const manga = await Manga.findById(mangaId);
        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        const user = await User.findById(userId);

        // Verificar si ya está en favoritos
        if (user.favorites.includes(mangaId)) {
            return res.status(400).json({
                message: 'El manga ya está en favoritos',
                error: 'ALREADY_IN_FAVORITES'
            });
        }

        user.favorites.push(mangaId);
        await user.save();

        res.json({
            message: 'Manga añadido a favoritos',
            favorites: user.favorites
        });
    } catch (error) {
        console.error('Error al añadir favorito:', error);
        res.status(500).json({
            message: 'Error al añadir favorito',
            error: error.message
        });
    }
});

// DELETE /api/users/favorites/:mangaId - Quitar manga de favoritos
router.delete('/favorites/:mangaId', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { mangaId } = req.params;

        const user = await User.findById(userId);
        user.favorites = user.favorites.filter(id => id.toString() !== mangaId);
        await user.save();

        res.json({
            message: 'Manga quitado de favoritos',
            favorites: user.favorites
        });
    } catch (error) {
        console.error('Error al quitar favorito:', error);
        res.status(500).json({
            message: 'Error al quitar favorito',
            error: error.message
        });
    }
});

// GET /api/users/favorites - Obtener lista de favoritos
router.get('/favorites', async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).populate('favorites');

        res.json({
            message: 'Favoritos obtenidos exitosamente',
            count: user.favorites.length,
            favorites: user.favorites
        });
    } catch (error) {
        console.error('Error al obtener favoritos:', error);
        res.status(500).json({
            message: 'Error al obtener favoritos',
            error: error.message
        });
    }
});

// POST /api/users/reading-list - Añadir manga a lista de lectura
router.post('/reading-list', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { mangaId, status = 'reading' } = req.body;

        // Verificar que el manga existe
        const manga = await Manga.findById(mangaId);
        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        const user = await User.findById(userId);

        // Verificar si ya está en la lista
        const exists = user.readingList.find(item => item.manga.toString() === mangaId);
        if (exists) {
            return res.status(400).json({
                message: 'El manga ya está en la lista de lectura',
                error: 'ALREADY_IN_READING_LIST'
            });
        }

        user.readingList.push({ manga: mangaId, status });
        await user.save();

        res.json({
            message: 'Manga añadido a lista de lectura',
            readingList: user.readingList
        });
    } catch (error) {
        console.error('Error al añadir a lista de lectura:', error);
        res.status(500).json({
            message: 'Error al añadir a lista de lectura',
            error: error.message
        });
    }
});

// PUT /api/users/reading-list/:mangaId - Actualizar estado de manga en lista
router.put('/reading-list/:mangaId', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { mangaId } = req.params;
        const { status } = req.body;

        const user = await User.findById(userId);
        const item = user.readingList.find(item => item.manga.toString() === mangaId);

        if (!item) {
            return res.status(404).json({
                message: 'Manga no encontrado en lista de lectura',
                error: 'NOT_IN_READING_LIST'
            });
        }

        item.status = status;
        await user.save();

        res.json({
            message: 'Estado actualizado exitosamente',
            readingList: user.readingList
        });
    } catch (error) {
        console.error('Error al actualizar lista de lectura:', error);
        res.status(500).json({
            message: 'Error al actualizar lista de lectura',
            error: error.message
        });
    }
});

// DELETE /api/users/reading-list/:mangaId - Quitar manga de lista de lectura
router.delete('/reading-list/:mangaId', async (req, res) => {
    try {
        const userId = req.user.userId;
        const { mangaId } = req.params;

        const user = await User.findById(userId);
        user.readingList = user.readingList.filter(item => item.manga.toString() !== mangaId);
        await user.save();

        res.json({
            message: 'Manga quitado de lista de lectura',
            readingList: user.readingList
        });
    } catch (error) {
        console.error('Error al quitar de lista de lectura:', error);
        res.status(500).json({
            message: 'Error al quitar de lista de lectura',
            error: error.message
        });
    }
});

// GET /api/users/reading-list - Obtener lista de lectura
router.get('/reading-list', async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).populate('readingList.manga');

        res.json({
            message: 'Lista de lectura obtenida exitosamente',
            count: user.readingList.length,
            readingList: user.readingList
        });
    } catch (error) {
        console.error('Error al obtener lista de lectura:', error);
        res.status(500).json({
            message: 'Error al obtener lista de lectura',
            error: error.message
        });
    }
});

export default router;
