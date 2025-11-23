import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

// Cargar variables de entorno
dotenv.config();

// Función para listar todos los usuarios
async function listUsers() {
    try {
        console.log('🔍 Conectando a MongoDB...');

        // Conectar a MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Conectado a MongoDB');
        console.log('📂 Base de datos:', mongoose.connection.name);
        console.log('');

        // Obtener todos los usuarios
        const users = await User.find({}).select('-password');

        console.log(`📊 Total de usuarios registrados: ${users.length}`);
        console.log('');

        if (users.length === 0) {
            console.log('⚠️  No hay usuarios registrados en la base de datos');
        } else {
            console.log('👥 Lista de usuarios:');
            console.log('─'.repeat(80));

            users.forEach((user, index) => {
                console.log(`\n${index + 1}. Usuario:`);
                console.log(`   ID: ${user._id}`);
                console.log(`   Nombre: ${user.name} ${user.lastName}`);
                console.log(`   Email: ${user.email}`);
                console.log(`   Creado: ${user.createdAt || 'N/A'}`);
            });

            console.log('\n' + '─'.repeat(80));
        }

    } catch (error) {
        console.error('❌ Error al listar usuarios:', error.message);
    } finally {
        // Cerrar conexión
        await mongoose.connection.close();
        console.log('\n🔌 Conexión a MongoDB cerrada');
        process.exit(0);
    }
}

// Ejecutar
listUsers();
