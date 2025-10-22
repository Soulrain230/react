import Multimodulo from "../models/MultiModulo.js";
import Usuario from "../models/usuario.js";
import Modulo from "../models/Modulo.js";

const esAdmin = async (req, res, next) =>{
    const {usuario_id, modulo_id} = req.body;
    const usuario = await Usuario.findByPk(usuario_id);
    const modulo = await Modulo.findByPk(modulo_id)
    if (!usuario) {
        const error = new Error("Hubo un error con el usuario");
        return res.status(400).json({ msg: error.message });
    }
    if (!modulo) {
        const error = new Error("Hubo un error con el modulo");
        return res.status(400).json({ msg: error.message });
    }
    const multimodulo = await Multimodulo.findOne({
        where: {
            usuario_id,
            modulo_id
        }
    });
    if (!multimodulo) {
        const error = new Error("No tienes permiso para acceder a este modulo");
        return res.status(400).json({ msg: error.message });
    }
    const rutaOrigen = req.originalUrl;
    if(!multimodulo.admin && rutaOrigen === modulo.ruta2 && modulo.ruta1 !== modulo.ruta2){
        //si no es admin y la ruta que quieres acceder es para admin y ruta1 y ruta2 son diferentes
        const error = new Error(`No tienes los privilegios para acceder a ${modulo.nombre}`);
        return res.status(400).json({ msg: error.message });
    }
    next();
}

export default esAdmin