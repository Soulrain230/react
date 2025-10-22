// backend/routes/usuariosRoutes.js
import express from 'express'
const router = express.Router();
import {
    registrar, 
    actualizarPerfil, 
    autenticar, 
    actualizarTema, 
    confirmarCliente,
    cerrar,
    perfilUsuario} from "../controller/usuarioController.js";
import authMiddleware from '../middleware/authMiddleware.js'; // 🛑 IMPORTAR MIDDLEWARE

//area publica
router.post('/login',autenticar);

//Intermedio
router.post('/confirmar',confirmarCliente);

//area privada (Requieren authMiddleware)
router.get('/perfil', authMiddleware, perfilUsuario); // 🛑 PROTEGER
router.put('/act-perfil/:id', authMiddleware, actualizarPerfil); // 🛑 PROTEGER
router.put('/act-tema/:id', authMiddleware, actualizarTema); // 🛑 PROTEGER
router.post('/cerrar', authMiddleware, cerrar); // 🛑 PROTEGER
router.post('/registrar',registrar); // Generalmente para registro, no necesita auth

export default router;