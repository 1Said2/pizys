require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('apollo-server-express');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const resolvers = require('./graphql/resolvers/resolvers.cjs'); 
const db = require('./config/database.cjs');
const { User, Role, Function } = require('./models/index.cjs');

const app = express();
const PORT = process.env.PORT || 4000;

const typeDefs = fs.readFileSync(path.join(__dirname, 'graphql', 'schema.graphql'), 'utf8');

app.use(cors());
app.use(express.json());

db.authenticate()
    .then(() => console.log('Base de datos conectada...'))
    .catch(err => console.error('Error al conectar a la base de datos:', err));

// DESHABILITAR sincronización automática para evitar conflictos con vistas
console.log('⚠️  Sincronización automática deshabilitada para evitar conflictos con vistas existentes.');
console.log('💡 Usar el script SQL proporcionado para crear/actualizar las tablas RBAC.');

async function startApolloServer() {
    const server = new ApolloServer({
        typeDefs,
        resolvers,
        context: async ({ req }) => {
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
                    console.error('Error al verificar JWT o buscar usuario:', error.message);
                }
            }
            return { user: null };
        },
        playground: process.env.NODE_ENV !== 'production',
        introspection: process.env.NODE_ENV !== 'production',
    });

    await server.start();
    server.applyMiddleware({ app, path: '/graphql', cors: false });

    app.get('/', (req, res) => {
        res.send('🍕 PIZYS API GraphQL en funcionamiento!');
    });

    app.listen(PORT, () => {
        console.log(`🚀 Servidor Express listo en http://localhost:${PORT}`);
        console.log(`🎮 GraphQL Playground disponible en http://localhost:${PORT}/graphql`);
        console.log(`📊 Panel de administración disponible para usuarios autorizados`);
    });
}

startApolloServer();