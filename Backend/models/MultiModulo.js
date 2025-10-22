
import { DataTypes } from "sequelize";
import db from "../config/db.js";
const MultiModulo = db.define('MultiModulo', {
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  modulo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  admin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'Multimodulo' // Especifica el nombre exacto de la tabla
});


export default MultiModulo;