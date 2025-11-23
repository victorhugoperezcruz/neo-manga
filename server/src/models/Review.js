import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'El usuario es requerido']
    },
    manga: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Manga',
        required: [true, 'El manga es requerido']
    },
    rating: {
        type: Number,
        required: [true, 'La calificación es requerida'],
        min: [1, 'La calificación mínima es 1'],
        max: [5, 'La calificación máxima es 5']
    },
    comment: {
        type: String,
        maxlength: [1000, 'El comentario no puede exceder 1000 caracteres'],
        trim: true
    }
}, {
    timestamps: true
});

// Índice compuesto para evitar que un usuario reseñe el mismo manga múltiples veces
reviewSchema.index({ user: 1, manga: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);

export default Review;
