import Multimodulo from "../models/MultiModulo.js";
import Usuario from "../models/usuario.js";
import Modulo from "../models/Modulo.js";

//obtener los modulos que tengo acceso
const misModulos = async (req, res) => {
    const {usuario_id} = req.body;
    const multimodulos = await Multimodulo.findAll({
        where: {
            usuario_id
        },
        include: {
            model: Modulo,
            attributes: ['nombre']
        }
    });
    res.json(multimodulos);
}

//dar permiso al usuario al modulo
const permiso_Usuario_Modulo = async (req, res) => {
    const { usuario_id, modulo_id, admin } = req.body;
    const usuario = await Usuario.findByPk(usuario_id);
    const modulo = await Modulo.findByPk(modulo_id);
    if (!usuario || !modulo) {
        const error = new Error("Hubo un error con el usuario o el modulo");
        return res.status(400).json({ msg: error.message });
    }
    const multimodulo = await Multimodulo.create({
        usuario_id,
        modulo_id,
        admin
    });
    res.json(multimodulo);
}
//quitar el permiso a los usuarios al modulo
const quitar_Usuario_Modulo = async (req, res) => {
    const { usuario_id, modulo_id, admin } = req.body;
    const multimodulo = await Multimodulo.findOne({
        where: {
            usuario_id,
            modulo_id
        }
    });
    if (!multimodulo) {
        const error = new Error("error al quitar el permiso");
        return res.status(400).json({ msg: error.message });
    
    }
    await multimodulo.destroy();
    res.json(multimodulo);
}
//Obtener todos los usuarios y sus modulos
const todos_Usuarios_Modulo = async (req, res) => {
    const multimodulos = await Multimodulo.findAll({
        include: [
            {
                model: Usuario,
                attributes: ['nombre', 'ap_P', 'ap_M', 'email']
            },
            {
                model: Modulo,
                attributes: ['nombre']
            }
        ], Selection: ['admin']
    });
    res.json(multimodulos);
}
//cambiar el permiso admin
const actualizar_Usuario_Modulo = async (req, res) => {
    const { usuario_id, modulo_id, admin } = req.body;
    const usuario = await Usuario.findByPk(usuario_id);
    const modulo = await Modulo.findByPk(modulo_id);
    if (!usuario || !modulo) {
        const error = new Error("Hubo un error con el usuario o el modulo");
        return res.status(400).json({ msg: error.message });
    }
    const multimodulo = await Multimodulo.findOne({
        where: {
            usuario_id,
            modulo_id
        }
    });
    if (!multimodulo) {
        const error = new Error("error al dar privilegios");
        return res.status(400).json({ msg: error.message });
    }
    multimodulo.admin = admin;
    await multimodulo.save();
    res.json(multimodulo);
}

export {
    misModulos,
    permiso_Usuario_Modulo,
    quitar_Usuario_Modulo,
    todos_Usuarios_Modulo,
    actualizar_Usuario_Modulo
}

