import Registro from "../models/Historial.js";

const registrarLogIn = async (req,dato) => {
    try {
        const {id} = dato
        const {ip ,userAgent}= req;
        const deviceInfo = userAgent
            ? `${userAgent.browser} ${userAgent.version} - ${userAgent.os.split(' ')[0]}`
            : req.headers['user-agent'];


        
        const nuevoRegistro = await Registro.create({
            usuario_id : id,
            ip: ip.split(":").pop(),
            deviceInfo
        });
        console.log(nuevoRegistro);
        
    } catch (error) {
        console.log('error al reagistrar el login: ',error);
    }
};

const registrarLogOut = async (req,dato) => {
    try {
        const {id} = dato
        const {ip ,userAgent}= req;
        const deviceInfo = userAgent
            ? `${userAgent.browser} ${userAgent.version} - ${userAgent.os.split(' ')[0]}`
            : req.headers['user-agent'];
        const ultimoLogin = await Registro.findOne({
            usuario_id:id,
            ip: ip.split(":").pop(),
            deviceInfo
        });
        ultimoLogin.signout = new Date.now();
        await ultimoLogin.save();
        

    } catch (error) {
        console.log('error al reagistrar el logout: ',error);
    }
};

export {
    registrarLogIn,
    registrarLogOut
}