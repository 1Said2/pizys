const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const RoleFunction = db.define('RoleFuncion', {
    rol_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'roles',
            key: 'id'
        }
    },
    funcion_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'funciones',
            key: 'id'
        }
    }
}, {
    tableName: 'roles_funciones',
    timestamps: false,
});

module.exports = RoleFunction;