// src/config/axios.jsx
import axios from 'axios';

const clienteAxios = axios.create({
    // Asegúrate de que la URL base use http y no https para desarrollo
    baseURL: `${import.meta.env.VITE_BACKEND_URL}`,
    withCredentials: true // <-- AÑADE ESTA LÍNEA
});

export default clienteAxios;
