const { User, Role, Function } = require('../models/index.cjs');

const getUserPermissions = async (userCedula) => {
    try {
        const user = await User.findByPk(userCedula, {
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

        if (!user) return [];

        const permissions = new Set();
        user.roles.forEach(role => {
            role.funciones.forEach(funcion => {
                permissions.add(funcion.nombre);
            });
        });

        return Array.from(permissions);
    } catch (error) {
        console.error('Error obteniendo permisos de usuario:', error);
        return [];
    }
};

const checkPermission = async (context, requiredPermission) => {
    if (!context || !context.user) {
        throw new Error('No autenticado');
    }

    const userPermissions = await getUserPermissions(context.user.cedula);
    
    if (!userPermissions.includes(requiredPermission)) {
        throw new Error(`Permiso denegado. Se requiere: ${requiredPermission}`);
    }
    
    return true;
};

const hasPermission = (requiredPermission) => {
    return async (resolve, parent, args, context, info) => {
        await checkPermission(context, requiredPermission);
        return resolve(parent, args, context, info);
    };
};

const hasPermissions = (requiredPermissions) => {
    return async (resolve, parent, args, context, info) => {
        if (!context || !context.user) {
            throw new Error('No autenticado');
        }

        const userPermissions = await getUserPermissions(context.user.cedula);
        
        const hasRequiredPermission = requiredPermissions.some(permission => 
            userPermissions.includes(permission)
        );
        
        if (!hasRequiredPermission) {
            throw new Error(`Permiso denegado. Se requiere uno de: ${requiredPermissions.join(', ')}`);
        }

        return resolve(parent, args, context, info);
    };
};

module.exports = {
    getUserPermissions,
    hasPermission,
    hasPermissions,
    checkPermission
};