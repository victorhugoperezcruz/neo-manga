import express from 'express';
import Manga from '../models/Manga.js';
import User from '../models/User.js';
import authMiddleware from '../middleware/auth.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// GET /api/mangas - Obtener todos los mangas con filtros opcionales (PÚBLICO)
router.get('/', async (req, res) => {
    try {
        const { search, genre, status, sort } = req.query;

        // Construir query de filtrado
        let query = {};

        // Filtro de búsqueda por título o autor
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { author: { $regex: search, $options: 'i' } }
            ];
        }

        // Filtro por género
        if (genre) {
            query.genres = genre;
        }

        // Filtro por estado
        if (status) {
            query.status = status;
        }

        // Construir opciones de ordenamiento
        let sortOptions = { createdAt: -1 }; // Default: más recientes primero

        if (sort === 'title-asc') {
            sortOptions = { title: 1 };
        } else if (sort === 'title-desc') {
            sortOptions = { title: -1 };
        } else if (sort === 'rating') {
            sortOptions = { averageRating: -1, totalReviews: -1 };
        } else if (sort === 'oldest') {
            sortOptions = { createdAt: 1 };
        }

        const mangas = await Manga.find(query).sort(sortOptions);

        res.json({
            message: 'Mangas obtenidos exitosamente',
            count: mangas.length,
            mangas,
            filters: { search, genre, status, sort }
        });
    } catch (error) {
        console.error('Error al obtener mangas:', error);
        res.status(500).json({
            message: 'Error al obtener mangas',
            error: error.message
        });
    }
});

// GET /api/mangas/featured - Obtener mangas destacados (PÚBLICO)
router.get('/featured', async (req, res) => {
    try {
        const featuredMangas = await Manga.find({ featured: true })
            .sort({ createdAt: -1 })
            .limit(6);

        res.json({
            message: 'Mangas destacados obtenidos exitosamente',
            count: featuredMangas.length,
            mangas: featuredMangas
        });
    } catch (error) {
        console.error('Error al obtener mangas destacados:', error);
        res.status(500).json({
            message: 'Error al obtener mangas destacados',
            error: error.message
        });
    }
});

// GET /api/mangas/latest - Obtener últimos mangas (PÚBLICO)
router.get('/latest', async (req, res) => {
    try {
        const latestMangas = await Manga.find()
            .sort({ createdAt: -1 })
            .limit(8);

        res.json({
            message: 'Últimos mangas obtenidos exitosamente',
            count: latestMangas.length,
            mangas: latestMangas
        });
    } catch (error) {
        console.error('Error al obtener últimos mangas:', error);
        res.status(500).json({
            message: 'Error al obtener últimos mangas',
            error: error.message
        });
    }
});

// GET /api/mangas/recommendations - Obtener recomendaciones personalizadas (REQUIERE AUTENTICACIÓN)
router.get('/recommendations', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).populate('favorites');

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                error: 'USER_NOT_FOUND'
            });
        }

        let recommendations = [];

        // Si el usuario tiene favoritos, recomendar basado en géneros
        if (user.favorites && user.favorites.length > 0) {
            // Extraer géneros únicos de los favoritos
            const favoriteGenres = [...new Set(
                user.favorites.flatMap(manga => manga.genres)
            )];

            // Buscar mangas con géneros similares que no estén en favoritos
            const favoriteIds = user.favorites.map(m => m._id);

            recommendations = await Manga.find({
                _id: { $nin: favoriteIds },
                genres: { $in: favoriteGenres }
            })
                .sort({ averageRating: -1, createdAt: -1 })
                .limit(6);
        }

        // Si no tiene favoritos o no hay suficientes recomendaciones, mostrar mejor calificados
        if (recommendations.length < 6) {
            const needed = 6 - recommendations.length;
            const existingIds = recommendations.map(m => m._id);

            const topRated = await Manga.find({
                _id: { $nin: existingIds }
            })
                .sort({ averageRating: -1, totalReviews: -1 })
                .limit(needed);

            recommendations = [...recommendations, ...topRated];
        }

        res.json({
            message: 'Recomendaciones obtenidas exitosamente',
            count: recommendations.length,
            mangas: recommendations
        });
    } catch (error) {
        console.error('Error al obtener recomendaciones:', error);
        res.status(500).json({
            message: 'Error al obtener recomendaciones',
            error: error.message
        });
    }
});

// GET /api/mangas/:id - Obtener manga por ID (PÚBLICO - sin autenticación)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const manga = await Manga.findById(id);

        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        res.json({
            message: 'Manga obtenido exitosamente',
            manga
        });
    } catch (error) {
        console.error('Error al obtener manga:', error);

        // Manejar error de ID inválido
        if (error.kind === 'ObjectId') {
            return res.status(400).json({
                message: 'ID de manga inválido',
                error: 'INVALID_ID'
            });
        }

        res.status(500).json({
            message: 'Error al obtener manga',
            error: error.message
        });
    }
});

// POST /api/mangas - Crear nuevo manga (ADMIN ONLY)
router.post('/', authMiddleware, isAdmin, async (req, res) => {
    try {
        const { title, author, editorial, synopsis, coverUrl, genres, status } = req.body;

        // Validar campos requeridos
        if (!title || !author || !synopsis || !coverUrl) {
            return res.status(400).json({
                message: 'Faltan campos requeridos',
                error: 'MISSING_FIELDS'
            });
        }

        const newManga = new Manga({
            title,
            author,
            editorial,
            synopsis,
            coverUrl,
            genres: genres || [],
            status: status || 'En publicación'
        });

        const savedManga = await newManga.save();

        res.status(201).json({
            message: 'Manga creado exitosamente',
            manga: savedManga
        });
    } catch (error) {
        console.error('Error al crear manga:', error);
        res.status(500).json({
            message: 'Error al crear manga',
            error: error.message
        });
    }
});

// PUT /api/mangas/:id - Actualizar manga (ADMIN ONLY)
router.put('/:id', authMiddleware, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, author, editorial, synopsis, coverUrl, genres, status } = req.body;

        const manga = await Manga.findById(id);

        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        // Actualizar campos
        if (title) manga.title = title;
        if (author) manga.author = author;
        if (editorial !== undefined) manga.editorial = editorial;
        if (synopsis) manga.synopsis = synopsis;
        if (coverUrl) manga.coverUrl = coverUrl;
        if (genres) manga.genres = genres;
        if (status) manga.status = status;

        const updatedManga = await manga.save();

        res.json({
            message: 'Manga actualizado exitosamente',
            manga: updatedManga
        });
    } catch (error) {
        console.error('Error al actualizar manga:', error);

        if (error.kind === 'ObjectId') {
            return res.status(400).json({
                message: 'ID de manga inválido',
                error: 'INVALID_ID'
            });
        }

        res.status(500).json({
            message: 'Error al actualizar manga',
            error: error.message
        });
    }
});

// DELETE /api/mangas/:id - Eliminar manga (ADMIN ONLY)
router.delete('/:id', authMiddleware, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const manga = await Manga.findById(id);

        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        await Manga.findByIdAndDelete(id);

        res.json({
            message: 'Manga eliminado exitosamente',
            manga: manga
        });
    } catch (error) {
        console.error('Error al eliminar manga:', error);

        if (error.kind === 'ObjectId') {
            return res.status(400).json({
                message: 'ID de manga inválido',
                error: 'INVALID_ID'
            });
        }

        res.status(500).json({
            message: 'Error al eliminar manga',
            error: error.message
        });
    }
});

export default router;
