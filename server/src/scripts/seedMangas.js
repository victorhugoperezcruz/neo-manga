import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Manga from '../models/Manga.js';

// Cargar variables de entorno
dotenv.config();

// Datos de mangas para poblar la base de datos
const mangasData = [
    {
        title: 'Jujutsu Kaisen',
        author: 'Gege Akutami',
        synopsis: 'Un joven estudiante se une a una organización secreta de hechiceros para combatir maldiciones y salvar a la humanidad de amenazas sobrenaturales.',
        coverUrl: 'https://images.unsplash.com/photo-1618336753974-a269593f63a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwzNjUyOXwwfDF8c2VhcmNofDEyfHxhbmltZXxlbnwwfHx8fDE2NzM4MjI5OTU&ixlib=rb-4.0.3&q=80&w=400',
        genres: ['Acción', 'Sobrenatural', 'Fantasía Oscura'],
        status: 'En publicación'
    },
    {
        title: 'Chainsaw Man',
        author: 'Tatsuki Fujimoto',
        synopsis: 'Denji, un joven que trabaja como cazador de demonios para saldar la deuda de su padre, fusiona su cuerpo con su demonio mascota y se convierte en Chainsaw Man.',
        coverUrl: 'https://images.unsplash.com/photo-1608229452243-9b97f04d653a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwzNjUyOXwwfDF8c2VhcmNofDIwfHxhbmltZXxlbnwwfHx8fDE2NzM4MjI5OTU&ixlib=rb-4.0.3&q=80&w=400',
        genres: ['Acción', 'Comedia de horror', 'Fantasía Oscura'],
        status: 'En publicación'
    },
    {
        title: 'Fullmetal Alchemist',
        author: 'Hiromu Arakawa',
        synopsis: 'Dos hermanos alquimistas buscan la Piedra Filosofal para restaurar sus cuerpos después de un intento fallido de resurrección.',
        coverUrl: 'https://images.unsplash.com/photo-1580130281329-197f43507d17?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwzNjUyOXwwfDF8c2VhcmNofDI1fHxhbmltZXxlbnwwfHx8fDE2NzM4MjI5OTU&ixlib=rb-4.0.3&q=80&w=400',
        genres: ['Aventura', 'Fantasía', 'Steampunk'],
        status: 'Finalizado'
    },
    {
        title: 'One Piece',
        author: 'Eiichiro Oda',
        synopsis: 'Monkey D. Luffy y su tripulación de piratas buscan el tesoro legendario conocido como "One Piece" para convertirse en el Rey de los Piratas.',
        coverUrl: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        genres: ['Aventura', 'Comedia', 'Fantasía'],
        status: 'En publicación'
    },
    {
        title: 'Attack on Titan',
        author: 'Hajime Isayama',
        synopsis: 'La humanidad vive encerrada tras enormes murallas para protegerse de los titanes, gigantes devoradores de humanos.',
        coverUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        genres: ['Acción', 'Drama', 'Fantasía Oscura'],
        status: 'Finalizado'
    },
    {
        title: 'Death Note',
        author: 'Tsugumi Ohba',
        synopsis: 'Un estudiante brillante encuentra un cuaderno sobrenatural que le permite matar a cualquier persona cuyo nombre escriba en él.',
        coverUrl: 'https://images.unsplash.com/photo-1618519764620-7403abdbdfe9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
        genres: ['Thriller', 'Sobrenatural', 'Psicológico'],
        status: 'Finalizado'
    }
];

// Función principal
async function seedDatabase() {
    try {
        console.log('🌱 Iniciando seed de la base de datos...');

        // Conectar a MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Conectado a MongoDB');

        // Limpiar colección existente
        await Manga.deleteMany({});
        console.log('🗑️  Colección de mangas limpiada');

        // Insertar nuevos mangas
        const insertedMangas = await Manga.insertMany(mangasData);
        console.log(`✅ ${insertedMangas.length} mangas insertados exitosamente`);

        // Mostrar los mangas insertados
        console.log('\n📚 Mangas en la base de datos:');
        insertedMangas.forEach((manga, index) => {
            console.log(`${index + 1}. ${manga.title} - ${manga.author}`);
        });

        console.log('\n✨ Seed completado exitosamente\n');
    } catch (error) {
        console.error('❌ Error al hacer seed de la base de datos:', error);
    } finally {
        // Cerrar conexión
        await mongoose.connection.close();
        console.log('🔌 Conexión a MongoDB cerrada');
        process.exit(0);
    }
}

// Ejecutar seed
seedDatabase();
