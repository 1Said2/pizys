const User = require('./User.cjs');
const Role = require('./Role.cjs');
const Function = require('./Function.cjs');
const UserRole = require('./UserRole.cjs');
const RoleFunction = require('./RoleFunction.cjs');

// Definir asociaciones
User.belongsToMany(Role, { 
    through: UserRole, 
    foreignKey: 'usuario_cedula',
    as: 'roles'
});

Role.belongsToMany(User, { 
    through: UserRole, 
    foreignKey: 'rol_id',
    as: 'usuarios'
});

Role.belongsToMany(Function, { 
    through: RoleFunction, 
    foreignKey: 'rol_id',
    as: 'funciones'
});

Function.belongsToMany(Role, { 
    through: RoleFunction, 
    foreignKey: 'funcion_id',
    as: 'roles'
});

module.exports = {
    User,
    Role,
    Function,
    UserRole,
    RoleFunction
};