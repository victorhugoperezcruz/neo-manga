import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

// Cargar variables de entorno
dotenv.config();

// Función para crear usuario administrador
async function createAdmin() {
    try {
        console.log('Creando usuario administrador...');

        // Conectar a MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conectado a MongoDB');

        // Datos del administrador
        const adminData = {
            name: 'Admin',
            lastName: 'NeoManga',
            email: 'admin@neomanga.com',
            password: 'admin12345', // Mínimo 8 caracteres
            role: 'admin'
        };

        // Verificar si ya existe un admin con ese email
        const existingAdmin = await User.findOne({ email: adminData.email });

        if (existingAdmin) {
            console.log('⚠️  Ya existe un usuario con el email:', adminData.email);
            console.log('   ID:', existingAdmin._id);
            console.log('   Rol:', existingAdmin.role);

            if (existingAdmin.role !== 'admin') {
                // Actualizar rol a admin
                existingAdmin.role = 'admin';
                await existingAdmin.save();
                console.log('✅ Rol actualizado a administrador');
            }
        } else {
            // Crear nuevo usuario admin
            const admin = new User(adminData);
            await admin.save();

            console.log('✅ Usuario administrador creado exitosamente');
            console.log('');
            console.log('📧 Email:', adminData.email);
            console.log('🔑 Contraseña:', adminData.password);
            console.log('👤 Rol:', admin.role);
            console.log('');
            console.log('⚠️  IMPORTANTE: Cambia la contraseña después de iniciar sesión por primera vez');
        }

    } catch (error) {
        console.error('❌ Error al crear administrador:', error.message);
    } finally {
        // Cerrar conexión
        await mongoose.connection.close();
        console.log('\n🔌 Conexión a MongoDB cerrada');
        process.exit(0);
    }
}

// Ejecutar
createAdmin();
