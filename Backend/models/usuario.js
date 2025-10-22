import { DataTypes } from 'sequelize';
import db from '../config/db.js'; 
const Usuario = db.define('Usuario', {
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ap_M: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ap_P: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  token: {
    type: DataTypes.STRING,
    defaultValue: null
  },
  estado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  restringido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  tema: {
    type: DataTypes.STRING,
    defaultValue: "claro"
  },
 
  tamaño: {
    type: DataTypes.STRING,
    defaultValue: '16' 
  },
}, {
  tableName: 'Usuarios' // Especifica el nombre exacto de la tabla
});


export default Usuario;