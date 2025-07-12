const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const UserRole = db.define('RoleUsuario', {
    usuario_cedula: {
        type: DataTypes.STRING(20),
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'cedula'
        }
    },
    rol_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'roles',
            key: 'id'
        }
    }
}, {
    tableName: 'roles_usuarios',
    timestamps: false,
});

module.exports = UserRole;