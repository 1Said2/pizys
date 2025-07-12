const userResolvers = require('./userResolvers.cjs');
const rbacResolvers = require('./rbacResolvers.cjs');

const combinedResolvers = {
    Query: {
        ...userResolvers.Query,
        ...rbacResolvers.Query,
    },
    Mutation: {
        ...userResolvers.Mutation,
        ...rbacResolvers.Mutation,
    },
    User: {
        ...userResolvers.User,
    }
};

module.exports = combinedResolvers;