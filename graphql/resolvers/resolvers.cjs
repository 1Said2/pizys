const userResolvers = require('./userResolvers.cjs');
const rbacResolvers = require('./rbacResolvers.cjs');
const pizzaResolvers = require('./pizzaResolvers.cjs');
const ingredientResolvers = require('./ingredientResolvers.cjs');

const combinedResolvers = {
    Query: {
        ...userResolvers.Query,
        ...rbacResolvers.Query,
        ...pizzaResolvers.Query,
    },
    Mutation: {
        ...userResolvers.Mutation,
        ...rbacResolvers.Mutation,
        ...pizzaResolvers.Mutation,
        ...ingredientResolvers.Mutation,
    },
    User: {
        ...userResolvers.User,
    },
    Pizza: pizzaResolvers.Pizza,
    Ingredients: pizzaResolvers.Ingredients
};

module.exports = combinedResolvers;