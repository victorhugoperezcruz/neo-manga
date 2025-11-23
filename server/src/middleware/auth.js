import jwt from 'jsonwebtoken';

// Middleware para verificar el token JWT
const authMiddleware = (req, res, next) => {
    try {
        // Obtener el token del header Authorization
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'No se proporcionó token de autenticación',
                error: 'UNAUTHORIZED'
            });
        }

        // Extraer el token (formato: "Bearer TOKEN")
        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                message: 'Token inválido',
                error: 'UNAUTHORIZED'
            });
        }

        // Verificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Agregar la información del usuario decodificada al request
        req.user = decoded;

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'El token ha expirado',
                error: 'TOKEN_EXPIRED'
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                message: 'Token inválido',
                error: 'INVALID_TOKEN'
            });
        }

        return res.status(500).json({
            message: 'Error al verificar el token',
            error: error.message
        });
    }
};

export default authMiddleware;
