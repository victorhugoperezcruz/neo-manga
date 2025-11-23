import express from 'express';
import Review from '../models/Review.js';
import Manga from '../models/Manga.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// POST /api/reviews - Crear reseña (requiere autenticación)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { mangaId, rating, comment } = req.body;
        const userId = req.user.userId;

        // Validar que el manga existe
        const manga = await Manga.findById(mangaId);
        if (!manga) {
            return res.status(404).json({
                message: 'Manga no encontrado',
                error: 'MANGA_NOT_FOUND'
            });
        }

        // Crear la reseña
        const review = new Review({
            user: userId,
            manga: mangaId,
            rating,
            comment
        });

        await review.save();

        // Actualizar calificación promedio y total de reseñas del manga
        const reviews = await Review.find({ manga: mangaId });
        const totalReviews = reviews.length;
        const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

        manga.totalReviews = totalReviews;
        manga.averageRating = averageRating;
        await manga.save();

        res.status(201).json({
            message: 'Reseña creada exitosamente',
            review
        });
    } catch (error) {
        console.error('Error al crear reseña:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Ya has reseñado este manga',
                error: 'DUPLICATE_REVIEW'
            });
        }

        res.status(500).json({
            message: 'Error al crear reseña',
            error: error.message
        });
    }
});

// GET /ap/reviews/manga/:mangaId - Obtener reseñas de un manga (público)
router.get('/manga/:mangaId', async (req, res) => {
    try {
        const { mangaId } = req.params;

        const reviews = await Review.find({ manga: mangaId })
            .populate('user', 'name lastName')
            .sort({ createdAt: -1 });

        res.json({
            message: 'Reseñas obtenidas exitosamente',
            count: reviews.length,
            reviews
        });
    } catch (error) {
        console.error('Error al obtener reseñas:', error);
        res.status(500).json({
            message: 'Error al obtener reseñas',
            error: error.message
        });
    }
});

// GET /api/reviews/user/:userId - Obtener reseñas de un usuario (público)
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const reviews = await Review.find({
            user

                : userId
        })
            .populate('manga', 'title coverUrl')
            .sort({ createdAt: -1 });

        res.json({
            message: 'Reseñas obtenidas exitosamente',
            count: reviews.length,
            reviews
        });
    } catch (error) {
        console.error('Error al obtener reseñas:', error);
        res.status(500).json({
            message: 'Error al obtener reseñas',
            error: error.message
        });
    }
});

// PUT /api/reviews/:id - Editar reseña propia (requiere autenticación)
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        const userId = req.user.userId;

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: 'Reseña no encontrada',
                error: 'REVIEW_NOT_FOUND'
            });
        }

        // Verificar que el usuario sea el dueño de la reseña
        if (review.user.toString() !== userId) {
            return res.status(403).json({
                message: 'No tienes permiso para editar esta reseña',
                error: 'FORBIDDEN'
            });
        }

        // Actualizar reseña
        if (rating !== undefined) review.rating = rating;
        if (comment !== undefined) review.comment = comment;

        await review.save();

        // Recalcular promedio del manga
        const reviews = await Review.find({ manga: review.manga });
        const totalReviews = reviews.length;
        const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

        await Manga.findByIdAndUpdate(review.manga, {
            averageRating,
            totalReviews
        });

        res.json({
            message: 'Reseña actualizada exitosamente',
            review
        });
    } catch (error) {
        console.error('Error al actualizar reseña:', error);
        res.status(500).json({
            message: 'Error al actualizar reseña',
            error: error.message
        });
    }
});

// DELETE /api/reviews/:id - Eliminar reseña propia (requiere autenticación)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: 'Reseña no encontrada',
                error: 'REVIEW_NOT_FOUND'
            });
        }

        // Verificar que el usuario sea el dueño de la reseña
        if (review.user.toString() !== userId) {
            return res.status(403).json({
                message: 'No tienes permiso para eliminar esta reseña',
                error: 'FORBIDDEN'
            });
        }

        const mangaId = review.manga;
        await Review.findByIdAndDelete(id);

        // Recalcular promedio del manga
        const reviews = await Review.find({ manga: mangaId });
        const totalReviews = reviews.length;
        const averageRating = totalReviews > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
            : 0;

        await Manga.findByIdAndUpdate(mangaId, {
            averageRating,
            totalReviews
        });

        res.json({
            message: 'Reseña eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar reseña:', error);
        res.status(500).json({
            message: 'Error al eliminar reseña',
            error: error.message
        });
    }
});

export default router;
