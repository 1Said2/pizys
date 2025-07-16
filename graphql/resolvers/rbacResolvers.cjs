const { Role, Function, User } = require('../../models/index.cjs');
const { getUserPermissions, checkPermission } = require('../../middleware/permissions.cjs');

const rbacResolvers = {
    Query: {
        users: async (parent, args, context) => {
            await checkPermission(context, 'listar_usuarios');
            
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
            await checkPermission(context, 'listar_roles');
            
            return await Role.findAll({
                where: { estado: true },
                include: [{
                    model: Function,
                    as: 'funciones'
                }]
            });
        },
        
        functions: async (parent, args, context) => {
            await checkPermission(context, 'listar_funciones');
            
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
        createUser: async (parent, { input }, context) => {
            await checkPermission(context, 'crear_usuarios');
            
            try {
                const existingUser = await User.findOne({ 
                    where: { correo: input.correo } 
                });
                if (existingUser) {
                    throw new Error('El correo ya está registrado');
                }

                const existingCedula = await User.findByPk(input.cedula);
                if (existingCedula) {
                    throw new Error('La cédula ya está registrada');
                }

                const newUser = await User.create(input);
                return {
                    cedula: newUser.cedula,
                    nombre: newUser.nombre,
                    correo: newUser.correo,
                    estado: newUser.estado
                };
            } catch (error) {
                console.error("Error al crear usuario:", error);
                throw new Error(error.message || 'No se pudo crear el usuario');
            }
        },

        assignRoleToUser: async (parent, { userCedula, roleId }, context) => {
            await checkPermission(context, 'asignar_roles');
            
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
            
            const existingRole = await user.getRoles({ where: { id: roleId } });
            if (existingRole.length > 0) {
                throw new Error('El rol ya está asignado a este usuario');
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
            await checkPermission(context, 'asignar_roles');
            
            if (context.user.cedula === userCedula) {
                throw new Error('No puedes modificar tus propios roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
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
            await checkPermission(context, 'cambiar_estado_usuarios');
            
            if (context.user.cedula === cedula) {
                throw new Error('No puedes cambiar tu propio estado');
            }
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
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
            await checkPermission(context, 'editar_usuarios');
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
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