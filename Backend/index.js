// backend/index.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors"; // <-- Importar CORS
import cookieParser from "cookie-parser";
import { conectarDB } from "./config/db.js";
import http from 'http'; // Cambiado de https a http
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import usuarioRoutes from "./routes/usuariosRoutes.js";


const app = express();
app.use(express.json());
app.use(cookieParser());

dotenv.config();

const corsOptions = {
  origin: process.env.FRONTEND_URL, // ej: http://localhost:5173
  credentials: true // Muy importante para permitir el envío de cookies
};

app.use(cors(corsOptions));

conectarDB();

app.use("/api/usuarios",usuarioRoutes);

//////-----servidor--------////

const port = process.env.PUERTO_SERVER || 3000

// Servidor HTTP para desarrollo local
http.createServer(app).listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);

});