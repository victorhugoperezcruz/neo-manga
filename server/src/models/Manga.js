import mongoose from 'mongoose';

const mangaSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'El título es requerido'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'El autor es requerido'],
        trim: true
    },
    editorial: {
        type: String,
        trim: true
    },
    synopsis: {
        type: String,
        required: [true, 'La sinopsis es requerida']
    },
    coverUrl: {
        type: String,
        required: [true, 'La URL de portada es requerida']
    },
    genres: [{
        type: String,
        trim: true
    }],
    status: {
        type: String,
        enum: ['En publicación', 'Finalizado', 'Pausado'],
        default: 'En publicación'
    },
    chapters: [{
        number: {
            type: Number,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        releaseDate: {
            type: Date,
            default: Date.now
        }
    }],
    featured: {
        type: Boolean,
        default: false
    },
    publishedDate: {
        type: Date,
        default: Date.now
    },
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

const Manga = mongoose.model('Manga', mangaSchema);

export default Manga;
