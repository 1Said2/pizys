require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('apollo-server-express');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const fs = require('fs');
const path = require('path');

const resolvers = require('./graphql/resolvers/resolvers.cjs'); 
const db = require('./config/database.cjs');

// Importar middleware de contexto
const authContext = require('./middleware/authContext.cjs');

// Importar directivas de autorización
const {
  requireAuthDirective,
  requirePermissionsDirective,
  requireOwnerDirective
} = require('./graphql/directives/authDirectives.cjs');

const app = express();
const PORT = process.env.PORT || 4000;

// Leer el schema GraphQL
const typeDefs = fs.readFileSync(path.join(__dirname, 'graphql', 'schema.graphql'), 'utf8');

app.use(cors());
app.use(express.json());

db.authenticate()
    .then(() => console.log('Base de datos conectada...'))
    .catch(err => console.error('Error al conectar a la base de datos:', err));

console.log('⚠️  Sincronización automática deshabilitada para evitar conflictos con vistas existentes.');
console.log('💡 Usar el script SQL proporcionado para crear/actualizar las tablas RBAC.');

async function startApolloServer() {
    // Crear el schema base
    let schema = makeExecutableSchema({
        typeDefs: [
            // Agregar las directivas al schema
            requireAuthDirective().requireAuthDirectiveTypeDefs,
            requirePermissionsDirective().requirePermissionsDirectiveTypeDefs,
            requireOwnerDirective().requireOwnerDirectiveTypeDefs,
            typeDefs
        ],
        resolvers
    });

    // Aplicar las transformaciones de las directivas
    schema = requireAuthDirective().requireAuthDirectiveTransformer(schema);
    schema = requirePermissionsDirective().requirePermissionsDirectiveTransformer(schema);
    schema = requireOwnerDirective().requireOwnerDirectiveTransformer(schema);

    const server = new ApolloServer({
        schema,
        context: authContext,
        // Configuración adicional para development
        introspection: process.env.NODE_ENV !== 'production',
        playground: process.env.NODE_ENV !== 'production',
        formatError: (error) => {
            console.error('GraphQL Error:', error);
            return {
                message: error.message,
                code: error.extensions?.code,
                path: error.path
            };
        }
    });

    await server.start();
    server.applyMiddleware({ app, path: '/graphql' });

    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}${server.graphqlPath}`);
        console.log(`🔒 Sistema de autorización activado con directivas GraphQL`);
    });
}

startApolloServer();