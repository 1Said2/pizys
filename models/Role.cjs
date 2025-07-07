const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs'); // CAMBIO: Añade .cjs

const Role = db.define('Role', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
    },
    descripcion: {
        type: DataTypes.TEXT,
    },
    estado: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    tableName: 'roles',
    timestamps: false,
});

module.exports = Role;