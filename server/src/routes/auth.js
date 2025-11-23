import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/register - Registrar nuevo usuario
router.post('/register', async (req, res) => {
    try {
        const { name, lastName, email, password } = req.body;

        // Validar que todos los campos estén presentes
        if (!name || !lastName || !email || !password) {
            return res.status(400).json({
                message: 'Todos los campos son requeridos',
                error: 'MISSING_FIELDS'
            });
        }

        // Verificar si el usuario ya existe
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                message: 'El email ya está registrado',
                error: 'EMAIL_EXISTS'
            });
        }

        // Crear nuevo usuario (la contraseña se hashea automáticamente por el pre-save hook)
        const user = new User({
            name,
            lastName,
            email,
            password
        });

        await user.save();

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            user: {
                id: user._id,
                name: user.name,
                lastName: user.lastName,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            message: 'Error al registrar usuario',
            error: error.message
        });
    }
});

// POST /api/auth/login - Login de usuario
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar campos
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email y contraseña son requeridos',
                error: 'MISSING_CREDENTIALS'
            });
        }

        // Buscar usuario por email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                error: 'INVALID_CREDENTIALS'
            });
        }

        // Verificar contraseña
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                error: 'INVALID_CREDENTIALS'
            });
        }

        // Generar token JWT (expira en 1 hora)
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                name: user.name
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        res.json({
            message: 'Login exitoso',
            token,
            user: {
                id: user._id,
                name: user.name,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
});

// GET /api/auth/verify - Verificar si el token es válido
router.get('/verify', authMiddleware, async (req, res) => {
    try {
        // Si llegamos aquí, el token es válido (gracias al middleware)
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
                error: 'USER_NOT_FOUND'
            });
        }

        res.json({
            valid: true,
            user: {
                id: user._id,
                name: user.name,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Error en verify:', error);
        res.status(500).json({
            message: 'Error al verificar token',
            error: error.message
        });
    }
});

export default router;
