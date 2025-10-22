// src/context/AuthProvider.jsx
import { useState,useEffect,createContext } from "react";
import clienteAxios from "../config/axios"; 

const AuthContext = createContext()
const AuthProvider = ({children}) => {
    
    const [cargando, setCargando] = useState(true)
    const [auth, setAuth] = useState({})

    useEffect(() => {
        const autenticarUsuario = async () =>{
            try {
                // CORRECCIÓN: Usar la ruta relativa /usuarios/perfil
                const {data} = await clienteAxios('/usuarios/perfil');
                setAuth(data);
            } catch (error) {
                console.log(error.response?.data?.msg || 'No hay sesión activa');
                setAuth({});
            }
            setCargando(false);
        }
        autenticarUsuario();
    }, []);

    const cerrarSesion = async () => {
        try {
            const email = auth.email; 
            if (email) {
                // CORRECCIÓN: Usar la ruta relativa /usuarios/cerrar
                await clienteAxios.post('/usuarios/cerrar', { email });
            }
            setAuth({});
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
            setAuth({});
        }
    };

    const confirmarCliente = async (codigo, email) => {
        try {
            // CORRECCIÓN: Usar la ruta relativa /usuarios/confirmar
            const { data } = await clienteAxios.post('/usuarios/confirmar', { codigo, email });
            
            setAuth(data); 
            return { msg: 'Cliente confirmado correctamente', error: false };

        } catch (error) {
            return { msg: error.response?.data?.msg || 'Hubo un error al confirmar el cliente', error: true };
        }
    };
  
    return(
        <AuthContext.Provider
            value={{
                auth,
                setAuth,
                cargando,
                cerrarSesion,
                confirmarCliente,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export{
    AuthProvider
}

export default AuthContext