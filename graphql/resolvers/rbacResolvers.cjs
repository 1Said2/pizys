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
                    where: { estado: true },
                    required: false,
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
            if (!userPermissions.includes('listar_usuarios')) {
                throw new Error('Permiso denegado para listar roles');
            }
            
            return await Role.findAll({
                where: { estado: true },
                include: [{
                    model: Function,
                    as: 'funciones'
                }]
            });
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
            if (!userPermissions.includes('asignar_roles')) {
                throw new Error('Permiso denegado para asignar roles');
            }
            
            // Prevenir auto-asignación de roles
            if (context.user.cedula === userCedula) {
                throw new Error('No puedes modificar tus propios roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
            if (!role.estado) {
                throw new Error('El rol no está activo');
            }
            
            await user.addRole(role);
            
            return await User.findByPk(userCedula, {
                include: [{
                    model: Role,
                    as: 'roles',
                    where: { estado: true },
                    required: false,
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
            if (!userPermissions.includes('asignar_roles')) {
                throw new Error('Permiso denegado para remover roles');
            }
            
            // Prevenir auto-modificación de roles
            if (context.user.cedula === userCedula) {
                throw new Error('No puedes modificar tus propios roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
            // Verificar que el rol no sea crítico (Super Administrador)
            if (role.nombre === 'Super Administrador') {
                const superAdminCount = await User.count({
                    include: [{
                        model: Role,
                        as: 'roles',
                        where: { nombre: 'Super Administrador' }
                    }]
                });
                
                if (superAdminCount <= 1) {
                    throw new Error('No se puede remover el último Super Administrador del sistema');
                }
            }
            
            await user.removeRole(role);
            
            return await User.findByPk(userCedula, {
                include: [{
                    model: Role,
                    as: 'roles',
                    where: { estado: true },
                    required: false,
                    include: [{
                        model: Function,
                        as: 'funciones'
                    }]
                }]
            });
        },
        
        updateUserStatus: async (parent, { cedula, estado }, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('activar_usuarios')) {
                throw new Error('Permiso denegado para cambiar estado de usuarios');
            }
            
            // Prevenir auto-modificación
            if (context.user.cedula === cedula) {
                throw new Error('No puedes cambiar tu propio estado');
            }
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
            // Verificar si es el último Super Administrador activo
            if (!estado && user.estado) {
                const userRoles = await user.getRoles();
                const isSuperAdmin = userRoles.some(role => role.nombre === 'Super Administrador');
                
                if (isSuperAdmin) {
                    const activeSuperAdminCount = await User.count({
                        where: { estado: true },
                        include: [{
                            model: Role,
                            as: 'roles',
                            where: { nombre: 'Super Administrador' }
                        }]
                    });
                    
                    if (activeSuperAdminCount <= 1) {
                        throw new Error('No se puede desactivar el último Super Administrador activo');
                    }
                }
            }
            
            await user.update({ estado });
            return user;
        },
        
        updateUserInfo: async (parent, { cedula, input }, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            
            const userPermissions = await getUserPermissions(context.user.cedula);
            if (!userPermissions.includes('editar_usuarios')) {
                throw new Error('Permiso denegado para editar usuarios');
            }
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
            // Verificar si el correo ya existe (si se está cambiando)
            if (input.correo && input.correo !== user.correo) {
                const existingUser = await User.findOne({ 
                    where: { correo: input.correo } 
                });
                if (existingUser) {
                    throw new Error('El correo ya está registrado por otro usuario');
                }
            }
            
            await user.update(input);
            return user;
        }
    }
};

module.exports = rbacResolvers;