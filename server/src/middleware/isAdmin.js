import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware para verificar que el usuario sea administrador
 * Debe usarse después del middleware de autenticación (auth.js)
 */
const isAdmin = async (req, res, next) => {
    try {
        // Verificar que existe un usuario autenticado
        if (!req.user) {
            return res.status(401).json({
                message: 'Se requiere autenticación',
                error: 'UNAUTHORIZED'
            });
        }

        // Buscar el usuario en la base de datos
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                error: 'USER_NOT_FOUND'
            });
        }

        // Verificar que el usuario tenga rol de admin
        if (user.role !== 'admin') {
            return res.status(403).json({
                message: 'Acceso denegado. Se requieren privilegios de administrador',
                error: 'FORBIDDEN'
            });
        }

        // El usuario es admin, continuar
        next();
    } catch (error) {
        console.error('Error en middleware isAdmin:', error);
        res.status(500).json({
            message: 'Error al verificar permisos de administrador',
            error: 'INTERNAL_SERVER_ERROR'
        });
    }
};

export default isAdmin;
