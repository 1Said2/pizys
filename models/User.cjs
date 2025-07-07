const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs'); // CAMBIO: Añade .cjs
const bcrypt = require('bcryptjs');

const User = db.define('Usuario', {
    cedula: {
        type: DataTypes.STRING(20),
        primaryKey: true,
        allowNull: false,
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    correo: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
    contrasena: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    estado: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    tableName: 'usuarios',
    timestamps: false,
    hooks: {
        beforeCreate: async (user) => {
            const salt = await bcrypt.genSalt(10);
            user.contrasena = await bcrypt.hash(user.contrasena, salt);
        },
        beforeUpdate: async (user) => {
            if (user.changed('contrasena')) {
                const salt = await bcrypt.genSalt(10);
                user.contrasena = await bcrypt.hash(user.contrasena, salt);
            }
        }
    }
});

User.prototype.isValidPassword = async function(password) {
    return await bcrypt.compare(password, this.contrasena);
};

module.exports = User;