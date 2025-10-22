import { DataTypes } from "sequelize";
import db from "../config/db.js";
const Modulo = db.define("Modulo", {
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  ruta1: { //ruta normal
    type: DataTypes.STRING,
    allowNull: false,
  },
  ruta2: { //ruta admin
    type: DataTypes.STRING,
    allowNull: false,
  },imagen: {
    type: DataTypes.STRING,
    allowNull: true,
  }
},{
  tableName: "Modulos",
});

export default Modulo;