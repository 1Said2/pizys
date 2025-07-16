const { Ingredients } = require('../../models/index.cjs');

const ingredientResolvers = {
  Mutation: {
    async createIngredient(_, { ing_name, ing_calories, ing_state }) {
      const newIngredient = await Ingredients.create({
        ing_name,
        ing_calories,
        ing_state
      });
      return newIngredient;
    }
  }
};

module.exports = ingredientResolvers;
