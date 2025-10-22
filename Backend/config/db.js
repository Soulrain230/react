import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const db = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  dialect: 'mysql',
  define: {
    timestamps: true // Esto habilita createdAt y updatedAt automáticamente
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const conectarDB = async () => {
  try {
    await db.authenticate();
    console.log(`MySQL conectado correctamente.`);
  } catch (error) {
    console.log(`Error al conectar a MySQL: ${error.message}`);
    process.exit(1);
  }
};

export default db; // Exportamos la instancia de Sequelize para usarla en los modelos
export { conectarDB }; // Mantenemos la función para el index.js