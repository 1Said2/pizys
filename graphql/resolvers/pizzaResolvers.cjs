const { Pizza, Ingredients } = require('../../models/index.cjs');

const pizzaResolvers = {
    Query: {
        async pizzas(root, {id}) {
            if (id === undefined) {
                return await Pizza.findAll({
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { attributes: ['piz_ing_quantity'] }
                    }
                });
            } else {
                return await Pizza.findAll({
                    where: { piz_id: id },
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { attributes: ['piz_ing_quantity'] }
                    }
                });
            }
        },
        async ingredients(root, {id}) {
            if (id === undefined) {
                return await Ingredients.findAll();
            } else {
                return await Ingredients.findAll({ where: { ing_id: id } });
            }
        }
    },
    pizza: {
        piz_calories: (parent) => {
            if (!parent.ingredients || parent.ingredients.length === 0) return null;
            // Suma las calorías de cada ingrediente por su cantidad
            return parent.ingredients.reduce((total, ing) => {
                // piz_ing_quantity puede venir de la tabla intermedia
                const qty = ing.piz_ing_quantity || 0;
                const cal = ing.ing_calories || 0;
                return total + (qty * cal);
            }, 0);
        }
    }
};

module.exports = pizzaResolvers;