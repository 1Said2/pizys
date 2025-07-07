const userResolvers = require('./userResolvers.cjs'); // Importa los resolvers de usuario


const combinedResolvers = {
    Query: {
        ...userResolvers.Query,
    },
    Mutation: {
        ...userResolvers.Mutation,
    },

};

module.exports = combinedResolvers;