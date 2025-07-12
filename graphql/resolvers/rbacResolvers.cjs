const { Role, Function, User } = require('../../models/index.cjs');
const { getUserPermissions } = require('../../middleware/permissions.cjs');

const rbacResolvers = {
    Query: {
        users: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('listar_usuarios')) {
                throw new Error('Permiso denegado para listar usuarios');
            }
            
            return await User.findAll({
                include: [{
                    model: Role,
                    as: 'roles',
                    include: [{
                        model: Function,
                        as: 'funciones'
                    }]
                }]
            });
        },
        
        roles: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('listar_roles')) {
                throw new Error('Permiso denegado para listar roles');
            }
            
            return await Role.findAll({
                include: [{
                    model: Function,
                    as: 'funciones'
                }]
            });
        },
        
        functions: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('listar_funciones')) {
                throw new Error('Permiso denegado para listar funciones');
            }
            
            return await Function.findAll();
        },
        
        userPermissions: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            return await getUserPermissions(context.user.cedula);
        }
    },
    
    Mutation: {
        assignRoleToUser: async (parent, { userCedula, roleId }, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('listar_usuarios')) {
                throw new Error('Permiso denegado para asignar roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
            await user.addRole(role);
            
            return await User.findByPk(userCedula, {
                include: [{
                    model: Role,
                    as: 'roles',
                    include: [{
                        model: Function,
                        as: 'funciones'
                    }]
                }]
            });
        },
        
        removeRoleFromUser: async (parent, { userCedula, roleId }, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('listar_usuarios')) {
                throw new Error('Permiso denegado para remover roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
            await user.removeRole(role);
            
            return await User.findByPk(userCedula, {
                include: [{
                    model: Role,
                    as: 'roles',
                    include: [{
                        model: Function,
                        as: 'funciones'
                    }]
                }]
            });
        }
    }
};

module.exports = rbacResolvers;