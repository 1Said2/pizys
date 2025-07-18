const { Role, Function, User } = require('../../models/index.cjs');
const { getUserPermissions, checkPermission } = require('../../middleware/permissions.cjs');

const rbacResolvers = {
    Query: {
        users: async (parent, args, context) => {
            await checkPermission(context, 'gestionar_usuarios');
            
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
            await checkPermission(context, 'gestionar_roles');
            
            return await Role.findAll({
                where: { estado: true },
                include: [{
                    model: Function,
                    as: 'funciones'
                }]
            });
        },
        
        rolesForAssignment: async (parent, args, context) => {
            await checkPermission(context, 'gestionar_usuarios');
            
            return await Role.findAll({
                where: { estado: true },
                attributes: ['id', 'nombre', 'descripcion', 'estado']
            });
        },
        
        functions: async (parent, args, context) => {
            await checkPermission(context, 'gestionar_roles');
            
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
            await checkPermission(context, 'gestionar_usuarios');
            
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
            await checkPermission(context, 'gestionar_usuarios');
            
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
            
            await user.addRoles(role);
            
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
            await checkPermission(context, 'gestionar_usuarios');
            
            if (context.user.cedula === userCedula) {
                throw new Error('No puedes modificar tus propios roles');
            }
            
            const user = await User.findByPk(userCedula);
            const role = await Role.findByPk(roleId);
            
            if (!user || !role) {
                throw new Error('Usuario o rol no encontrado');
            }
            
            if (role.nombre === 'Administrador') {
                const adminCount = await User.count({
                    include: [{
                        model: Role,
                        as: 'roles',
                        where: { nombre: 'Administrador' }
                    }]
                });
                
                if (adminCount <= 1) {
                    throw new Error('No se puede remover el último Administrador del sistema');
                }
            }
            
            await user.removeRoles(role);
            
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
            await checkPermission(context, 'gestionar_usuarios');
            
            if (context.user.cedula === cedula) {
                throw new Error('No puedes cambiar tu propio estado');
            }
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
            if (!estado && user.estado) {
                const userRoles = await user.getRoles();
                const isAdmin = userRoles.some(role => role.nombre === 'Administrador');
                
                if (isAdmin) {
                    const activeAdminCount = await User.count({
                        where: { estado: true },
                        include: [{
                            model: Role,
                            as: 'roles',
                            where: { nombre: 'Administrador' }
                        }]
                    });
                    
                    if (activeAdminCount <= 1) {
                        throw new Error('No se puede desactivar el último Administrador activo');
                    }
                }
            }
            
            await user.update({ estado });
            return user;
        },
        
        updateUserInfo: async (parent, { cedula, input }, context) => {
            await checkPermission(context, 'gestionar_usuarios');
            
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
        },

        // NUEVA FUNCIÓN: Cambiar contraseña de usuario
        changeUserPassword: async (parent, { input }, context) => {
            await checkPermission(context, 'gestionar_usuarios');
            
            const { cedula, nuevaContrasena } = input;
            
            if (!nuevaContrasena || nuevaContrasena.length < 6) {
                throw new Error('La contraseña debe tener al menos 6 caracteres');
            }
            
            const user = await User.findByPk(cedula);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            
            // Actualizar contraseña (el hook beforeUpdate en el modelo se encarga del hash)
            await user.update({ contrasena: nuevaContrasena });
            
            return await User.findByPk(cedula, {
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

        assignFunctionToRole: async (parent, { roleId, functionId }, context) => {
            await checkPermission(context, 'gestionar_roles');
            
            const role = await Role.findByPk(roleId);
            const func = await Function.findByPk(functionId);
            
            if (!role || !func) {
                throw new Error('Rol o función no encontrada');
            }
            
            const existingFunction = await role.getFunciones({ where: { id: functionId } });
            if (existingFunction.length > 0) {
                throw new Error('La función ya está asignada a este rol');
            }
            
            await role.addFunciones(func);
            
            return await Role.findByPk(roleId, {
                include: [{ 
                    model: Function, 
                    as: 'funciones' 
                }]
            });
        },
        
        removeFunctionFromRole: async (parent, { roleId, functionId }, context) => {
            await checkPermission(context, 'gestionar_roles');
            
            const role = await Role.findByPk(roleId);
            const func = await Function.findByPk(functionId);
            
            if (!role || !func) {
                throw new Error('Rol o función no encontrada');
            }
            
            if (role.nombre === 'Administrador') {
                const criticalFunctions = ['gestionar_usuarios', 'gestionar_roles'];
                if (criticalFunctions.includes(func.nombre)) {
                    throw new Error(`No se puede remover ${func.nombre} del rol Administrador. Este permiso es crítico para el sistema.`);
                }
                
                const roleFunctions = await role.getFunciones();
                if (roleFunctions.length <= 1) {
                    throw new Error('El rol Administrador debe tener al menos una función asignada');
                }
            }
            
            await role.removeFunciones(func);
            
            return await Role.findByPk(roleId, {
                include: [{ 
                    model: Function, 
                    as: 'funciones' 
                }]
            });
        }
    }
};

module.exports = rbacResolvers;