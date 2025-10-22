import Registros from "../models/Historial.js";
 
//obtener todo los datos del historial
const obtenerHistorial = async (req, res) => {
    todos = await Registros.findAll({
        include:[
            {
                model: Usuario,
                attributes: ['nombre', 'ap_P', 'ap_M', 'email']
            }
        ], Selection: [
            'ip','device','signin', 'signout'
        ]
    });
    res.json(todos);
}

export {
  obtenerHistorial
}
