//backend/controller/usuarioController.js
import Usuario from "../models/usuario.js";
import generarJWT from "../helpers/generarJWT.js";
import { Client } from "@microsoft/microsoft-graph-client";
import * as msal from "@azure/msal-node";
import "isomorphic-fetch";
import conexionGraph from "../config/authConfig.js";
import emailConfirmar from "../helpers/emailConfirmar.js";
const EMPLOYEE_DOMAINS = process.env.EMPLOYEE_DOMAINS ? process.env.EMPLOYEE_DOMAINS.split(',') : ['fifomi.gob.mx'];
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000; // 1 day in milliseconds
import {registrarLogIn, registrarLogOut} from "../helpers/registrosInOut.js";

// Lógica para obtener el perfil de empleado de Microsoft Graph

const obtenerPerfilEmpleadoGraph = async (accessToken) => {
  if (!accessToken) {
    console.error("Error: Token de acceso de Microsoft no provisto");
    throw new Error("Token de acceso de Microsoft no provisto");
  }
  
  try {
    const client = Client.init({
      authProvider: (done) => done(null, accessToken),
    });
    const info = await client.api("/me").get();
    const { displayName, mail, businessPhones, jobTitle } = info;

    const photoBuffer = await client
      .api("/me/photo/$value")
      .responseType("arraybuffer")
      .get();

    const photoBase64 = Buffer.from(photoBuffer).toString("base64");

    return {
      nombre: displayName,
      email: mail,
      businessPhones,
      jobTitle,
      photo: photoBase64,
    };
  } catch (error) {
    console.error("Error al obtener perfil de empleado de Graph:", error); 
    throw new Error('Hubo un error al obtener la información del perfil de empleado');
  }
};


const perfilUsuario = async (req, res) => {
  // req.usuario viene de authMiddleware
  const { usuario } = req; 
  // req.accessToken debe ser adjuntado por un middleware o la función autenticar si es empleado
  const { accessToken } = req; 

  if (!usuario) {
    return res.status(401).json({ msg: "Usuario no autenticado o no encontrado" });
  }

  const email = usuario.email;
  const domain = email.split('@')[1];
  if (EMPLOYEE_DOMAINS.includes(domain)) {

    try {
      const perfilGraph = await obtenerPerfilEmpleadoGraph(accessToken);
      
      return res.json({
        id: usuario.id, // Se usa 'id' para consistencia con el cliente
        ...perfilGraph, 
      });
    } catch (error) {
       return res.status(500).json({ msg: error.message || 'Error al obtener el perfil de empleado' });
    }
  } else {
    // --- LÓGICA PARA CLIENTE (Anterior 'perfilCliente') ---
    // Se devuelven solo los campos necesarios del usuario (DB)
    return res.json({
        id: usuario.id,
        nombre: usuario.nombre,
        ap_P: usuario.ap_P,
        ap_M: usuario.ap_M,
        nombreCompleto: `${usuario.nombre} ${usuario.ap_P} ${usuario.ap_M}`,
        email: usuario.email,
        tema: usuario.tema,
        tamaño: usuario.tamaño,
    });
  }
};

const registrar = async (req, res) => {
  
  const { email, nombre, ap_P, ap_M } = req.body;

  // Prevenir usuarios duplicados
  const existeUsuario = await Usuario.findOne({ where: { email } });
  if (existeUsuario) {
    const error = new Error("Usuario ya registrado");
    return res.status(400).json({ msg: error.message });
  }

  try {
    // Guardar un Nuevo Usuario
    const usuarioGuardado = await Usuario.create({
      email,
      nombre,
      ap_P,
      ap_M,
      restringido: false // Asignar valor por defecto
    });
    res.json(usuarioGuardado);
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    res.status(500).json({ msg: "Hubo un error al registrar el usuario" });
  }
};

const actualizarPerfil = async (req, res) => {
  const usuario = await Usuario.findByPk(req.params.id);
  if (!usuario) {
    const error = new Error("Hubo un error");
    return res.status(400).json({ msg: error.message });
  }

  // CAMBIO: Se esperan los campos del nombre por separado 
  const { email, nombre, ap_P, ap_M } = req.body || {};

  if (usuario.email !== email && email) {
    const existeEmail = await Usuario.findOne({ where: { email } });
    if (existeEmail) {
      const error = new Error("Ese email ya esta en uso");
      return res.status(400).json({ msg: error.message });
    }
  }

  try {
    // CAMBIO: Se actualizan los campos del nombre si vienen en el body 
    usuario.nombre = nombre || usuario.nombre;
    usuario.ap_P = ap_P || usuario.ap_P;
    usuario.ap_M = ap_M || usuario.ap_M;
    usuario.email = email || usuario.email;

    const usuarioActualizado = await usuario.save();
    res.json(usuarioActualizado);
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({ msg: "Hubo un error al actualizar el perfil" });
  }
};

const autenticar = async (req, res) => {
  const { email } = req.body;

  // Comprobar si el usuario existe
  try {
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      const error = new Error("Credenciales no válidas");
      return res.status(404).json({ msg: error.message });
    }
    // 💡 CORRECCIÓN: Comprobar si el usuario está restringido.
    // La lógica estaba invertida. Se debe bloquear si `restringido` es `true`.
    if (usuario.restringido) { // Esto es `true` si el usuario está restringido
      const error = new Error("Este usuario se encuentra restringido o bloqueado.");
      return res.status(403).json({ msg: error.message });
    }

  // Comprobar si el usuario es cliente o empleado
  const domain = email.split('@')[1];

    if (EMPLOYEE_DOMAINS.includes(domain)) {
      // --- LÓGICA PARA EMPLEADO ---/// 
      // Se asume que el frontend envía un 'code' de Microsoft para intercambiar por un token. 
      const authResult = await authEmpleado(req);
      if (!authResult.ok) {
        return res.status(403).json({ msg: authResult.message || 'Error de autenticación con Microsoft' });
      }

      // Generar JWT y guardarlo en una cookie
      const token = generarJWT(usuario.id);
      res.cookie('token', token, {
        httpOnly: true,
        // 💡 MEJORA: `secure` debe ser `true` si estás en producción o usando HTTPS en desarrollo.
        // Esta lógica asegura que funcione tanto en `http` como en `https://`.
        secure: process.env.NODE_ENV === "production" || req.protocol === 'https',
        sameSite: 'Lax',
        maxAge:  ONE_DAY_IN_MS // 1 día
      });

      res.json({
        id: usuario.id,
        nombre: authResult.account.name,
        email: authResult.account.username,
        accessToken: authResult.accessToken, // Token de MS para usar con Graph API 
      });
      usuario.estado = true;
      await usuario.save();
      await registrarLogIn(req,usuario);
    } else {
      // --- LÓGICA PARA CLIENTE --- 
      // Generar y enviar código de confirmación por correo. 
      const codigo = Math.floor(100000 + Math.random() * 900000).toString();
      usuario.token = codigo;
      await usuario.save();

      await emailConfirmar({
        email,
        codigo,
      });

      // Informar al frontend que debe pedir el código al usuario. 
      res.json({ msg: "Hemos enviado un código de confirmación a tu email" });
    }
  } catch (error) {
    console.error("Error en la autenticación:", error);
    res.status(500).json({ msg: "Hubo un error en el servidor" });
  }
};

const authEmpleado = async (req) => {
  const cca = new msal.ConfidentialClientApplication(conexionGraph);

  const tokenRequest = {
    // El código debe venir del frontend tras el redirect de Microsoft 
    code: req.body.code, 
    scopes: ['user.read'],
    redirectUri: process.env.REDIRECT_URI
  };

  try {
    const tokenResponse = await cca.acquireTokenByCode(tokenRequest); 
    return {
      ok: true,
      account: tokenResponse.account,
      accessToken: tokenResponse.accessToken,
    };
  } catch (error) {
    console.error("Error en MSAL:", error);
    return { ok: false, message: error.message };
  }
};

const actualizarTema = async (req, res) =>{
  const usuario = await Usuario.findByPk(req.params.id);
  if (!usuario) {
    const error = new Error("Hubo un error");
    return res.status(400).json({ msg: error.message });
  }
  try {
   
    const { tamaño, tema} = req.body;
 
    usuario.tema = tema;
    usuario.tamaño = `${tamaño}`; // Se guarda combinado 

    const temaGuardado = await usuario.save();
    res.json(temaGuardado);
  } catch (error) {
    console.error("Error al actualizar tema:", error);
    res.status(500).json({ msg: "Hubo un error al actualizar el tema" });
  }
};
const cerrar = async (req,res) =>{
  const {email} = req.body;
  const usuario = await Usuario.findOne({ where: { email } });
  
  // Limpiar la cookie del token para cerrar sesión 
  res.clearCookie('token');

  const domain = email.split('@')[1];
    if(EMPLOYEE_DOMAINS.includes(domain)){ //si es empleado 
      const frontend = process.env.FRONTEND_URL
      const logOutUrl=`https://login.microsoftonline.com/common/oauth2/v2.0/logout?post_logout_redirect_uri=${frontend}/`;
      await registrarLogOut(req,usuario);
      res.json({logOutUrl})
    } else {
      await registrarLogOut(req,usuario);
      res.json({msg: "Sesión cerrada correctamente"});
    }

}

const confirmarCliente = async (req, res) => {
  const { codigo, email } = req.body;
  const esCodigoValido = /^\d{6}$/.test(codigo);
  if (!esCodigoValido) {
    return res.status(400).json({ msg: 'Código de confirmación inválido' });
  }
  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) {
    return res.status(404).json({ msg: 'Usuario no encontrado' });
  }
  if (usuario.token !== codigo) {
    return res.status(400).json({ msg: 'Código de confirmación no coincide' });
  } 
  // Generar JWT y guardarlo en una cookie 
  const token = generarJWT(usuario.id);
  res.cookie('token', token, {
    httpOnly: true,
    // 💡 MEJORA: Aplicar la misma lógica aquí.
    secure: process.env.NODE_ENV === "production" || req.protocol === 'https' ,
    sameSite: 'strict',
    maxAge:  ONE_DAY_IN_MS // 1 día
  });

  res.json({
    id: usuario.id,
    nombre: usuario.nombre,
    ap_P: usuario.ap_P,
    ap_M: usuario.ap_M,
    nombreCompleto: `${usuario.nombre} ${usuario.ap_P} ${usuario.ap_M}`,
    email: usuario.email
  })
  usuario.token = null;
  usuario.estado = true;
  await usuario.save();
  await registrarLogIn(req,usuario);
};

const cambiarRestringido = async (req, res) => {
  const { id, restringido } = req.body;
  const usuario = await Usuario.findByPk(id);
  if (!usuario) {
    const error = new Error("Hubo un error");
    return res.status(400).json({ msg: error.message });
  }
  usuario.restringido = restringido;
  await usuario.save();
}


export { 
  registrar, 
  perfilUsuario, 
  actualizarPerfil, 
  autenticar,
  actualizarTema,
  cerrar,
  confirmarCliente,
  cambiarRestringido
};