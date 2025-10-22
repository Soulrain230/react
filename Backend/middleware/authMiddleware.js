import jwt from 'jsonwebtoken';
import Usuario from '../models/usuario.js';

const authMiddleware = async (req, res, next) => {
    let token;

    // 1. Verificar si el token existe en las cookies
    if (req.cookies && req.cookies.token) {
        try {
            token = req.cookies.token;

            // 2. Verificar el token con la clave secreta
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Obtener el usuario desde la base de datos usando el ID del token
            //    Seleccionamos los campos que necesitamos y excluimos información sensible.
            req.usuario = await Usuario.findByPk(decoded.id, {
                attributes: { exclude: ['token', 'estado', 'restringido', 'createdAt', 'updatedAt'] }
            });

            // Si el usuario se encuentra, continuamos a la siguiente función (el controlador)
            return next();
        } catch (error) {
            // Si el token no es válido (expirado, malformado, etc.)
            return res.status(401).json({ msg: "Token no válido" });
        }
    }

    // Si no se encontró ningún token en las cookies
    return res.status(401).json({ msg: "Token inexistente" });
};

export default authMiddleware;