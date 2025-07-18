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
    },
    async updateIngredient(_, { ing_id, ing_name, ing_calories, ing_state }) {
      const updatedIngredient = await Ingredients.update({
        ing_name,
        ing_calories,
        ing_state
      }, {
        where: { ing_id }
      });
      return await Ingredients.findByPk(ing_id);
    }
  }
};

module.exports = ingredientResolvers;
