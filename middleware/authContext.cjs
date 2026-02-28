const jwt = require('jsonwebtoken');
const { User } = require('../models/index.cjs');

const authContext = async ({ req }) => {
    const token = req.headers.authorization || '';
    if (token) {
        try {
            const tokenValue = token.split(' ')[1];
            const userPayload = jwt.verify(tokenValue, process.env.JWT_SECRET);
            const user = await User.findByPk(userPayload.cedula);
            if (user && user.estado) {
                return { user };
            }
        } catch (error) {
            console.error('Error al verificar JWT:', error.message);
        }
    }
    return { user: null };
};

module.exports = authContext;
