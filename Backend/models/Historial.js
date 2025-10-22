//backend/Models/registro.js
import { DataTypes } from "sequelize";
import db from "../config/db.js";
const Registro = db.define("registro", {
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  ip: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  device: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  signin: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  signout: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

export default Registro;
  