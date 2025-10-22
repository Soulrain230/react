// src/hooks/useAuth.js

import { useContext } from "react";
import AuthContext from "../context/AuthProvider"; // Asegúrate de que la ruta es correcta

/**
 * Hook personalizado para acceder al contexto de autenticación.
 * Proporciona acceso a 'auth', 'setAuth', 'cargando', 'cerrarSesion', y 'confirmarCliente'.
 */
const useAuth = () => {
    return useContext(AuthContext);
}

export default useAuth;