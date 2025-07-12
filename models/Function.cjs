const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const Function = db.define('Funcion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
    descripcion: {
        type: DataTypes.TEXT,
    }
}, {
    tableName: 'funciones',
    timestamps: false,
});

module.exports = Function;