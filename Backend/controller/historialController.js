import Registro from "../models/Historial.js";
import Usuario from "../models/usuario.js";
 
//obtener todo los datos del historial
const allRegistros = async (req, res) => {
    try {
        const registros = await Registro.findAll({
            include: {
                model: Usuario,
                attributes: ['id', 'nombre', 'ap_P', 'ap_M', 'email']
            },
            order: [
                ['signin', 'DESC']
            ]
        });
        res.json(registros);
    } catch (error) {
        console.error("Error al obtener el historial:", error);
        res.status(500).json({ msg: "Hubo un error en el servidor al obtener el historial." });
    }
}

export {
  allRegistros
}