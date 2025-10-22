import Modulo  from "../models/Modulo.js";


const allModulos = async (req, res) => {
    try {
        const modulos = await Modulo.findAll();
        res.json(modulos.nombre);
        
    } catch (error) {
        console.error("Error al obtener los modulos:", error);
        res.status(500).json({ msg: "Hubo un error en el servidor al obtener los modulos." });
    }
}

export {
    allModulos
}