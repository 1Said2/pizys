const jwt = require('jsonwebtoken');
const { User, Role, Function } = require('../../models/index.cjs');
const { getUserPermissions } = require('../../middleware/permissions.cjs');

const userResolvers = {
    Query: {
        me: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }

            const user = await User.findByPk(context.user.cedula, {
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

            if (!user || !user.estado) {
                throw new Error('Usuario no encontrado o inactivo.');
            }

            return user;
        }
    },

    Mutation: {
        login: async (parent, { correo, contrasena }) => {
            const user = await User.findOne({ where: { correo } });
            if (!user) {
                throw new Error('Credenciales inválidas');
            }
            if (!user.estado) {
                throw new Error('Tu cuenta está inactiva. Contacta al administrador para reactivarla.');
            }

            const isMatch = await user.isValidPassword(contrasena);
            if (!isMatch) {
                throw new Error('Credenciales inválidas');
            }

            const token = jwt.sign(
                { cedula: user.cedula },
                process.env.JWT_SECRET,
                { expiresIn: '8h' }
            );
            return token;
        },

        createUser: async (parent, { input }) => {
            try {
                const newUser = await User.create(input);
                return {
                    cedula: newUser.cedula,
                    nombre: newUser.nombre,
                    correo: newUser.correo,
                    estado: newUser.estado
                };
            } catch (error) {
                console.error("Error al crear usuario:", error);
                if (error.name === 'SequelizeUniqueConstraintError') {
                    throw new Error('El correo o la cédula ya están registrados.');
                }
                throw new Error('No se pudo crear el usuario. Verifica los datos ingresados.');
            }
        }
    },

    User: {
        permissions: (parent) => {
            if (!parent.roles) {
                return [];
            }
            const permissions = new Set();
            parent.roles.forEach(role => {
                if (role.funciones) {
                    role.funciones.forEach(funcion => {
                        permissions.add(funcion.nombre);
                    });
                }
            });
            return Array.from(permissions);
        }
    }
};

module.exports = userResolvers;