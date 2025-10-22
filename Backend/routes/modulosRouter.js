import express from 'express'
const router = express.Router();
import {allModulos} from "../controller/moduloController.js";
import {allRegistros} from "../controller/historialController.js";
import {
    misModulos, 
    permiso_Usuario_Modulo, 
    quitar_Usuario_Modulo, 
    todos_Usuarios_Modulo, 
    actualizar_Usuario_Modulo
} from "../controller/miltiModuloController.js";

router.get('/modulos', allModulos);
router.get('/historial', allRegistros);
router.get('/multimodulo', misModulos);
router.post('/multimodulo', permiso_Usuario_Modulo);
router.delete('/multimodulo', quitar_Usuario_Modulo);
router.get('/t-multimodulo', todos_Usuarios_Modulo);
router.put('/a-multimodulo', actualizar_Usuario_Modulo);

export default router;