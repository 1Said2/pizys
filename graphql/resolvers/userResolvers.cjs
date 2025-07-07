// PIZYS/graphql/resolvers/userResolvers.cjs
const jwt = require('jsonwebtoken');
const User = require('../../models/User.cjs'); // La ruta sigue siendo la misma desde esta ubicación

const userResolvers = {
    Query: {
        me: async (parent, args, context) => {
            if (!context.user) {
                throw new Error('No autenticado');
            }
            // Aquí puedes buscar el usuario de nuevo si quieres asegurar que siempre sea la data más reciente,
            // o simplemente retornar context.user si confías en que el middleware ya lo cargó completamente.
            // Para asegurar, podemos buscarlo de nuevo:
            const user = await User.findByPk(context.user.cedula);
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

            const isMatch = await user.isValidPassword(contrasena);
            if (!isMatch) {
                throw new Error('Credenciales inválidas');
            }

            const token = jwt.sign(
                { cedula: user.cedula },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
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
                throw new Error('No se pudo crear el usuario. Por favor, inténtalo de nuevo.');
            }
        }
    }
};

module.exports = userResolvers;