const { Pizza, Ingredients, PizzaIngredients } = require('../../models/index.cjs');
const db = require('../../config/database.cjs');

const pizzaResolvers = {
    Query: {
        async pizzas(root, {id}) {
            if (id === undefined) {
                return await Pizza.findAll({
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { 
                            attributes: ['piz_ing_quantity'],
                            as: 'pizza_ingredient'
                        }
                    }
                });
            } else {
                return await Pizza.findAll({
                    where: { piz_id: id },
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { 
                            attributes: ['piz_ing_quantity'],
                            as: 'pizza_ingredient'
                        }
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
        },
        
        // NUEVO: Query específica para ingredientes activos
        async activeIngredients(root, args) {
            return await Ingredients.findAll({
                where: { ing_state: true }
            });
        }
    },
    
    Mutation: {
        async createPizza(root, { input }) {
            const transaction = await db.transaction();
            
            try {
                // Validar que todos los ingredientes existan y estén activos
                const ingredientIds = input.ingredients.map(ing => ing.ing_id);
                const existingIngredients = await Ingredients.findAll({
                    where: { 
                        ing_id: ingredientIds,
                        ing_state: true 
                    }
                });
                
                if (existingIngredients.length !== ingredientIds.length) {
                    throw new Error('Algunos ingredientes no existen o no están activos');
                }
                
                // Crear la pizza
                const newPizza = await Pizza.create({
                    piz_name: input.piz_name,
                    piz_origin: input.piz_origin,
                    piz_state: input.piz_state
                }, { transaction });
                
                // Agregar los ingredientes
                const pizzaIngredients = input.ingredients.map(ing => ({
                    piz_id: newPizza.piz_id,
                    ing_id: ing.ing_id,
                    piz_ing_quantity: ing.piz_ing_quantity
                }));
                
                await PizzaIngredients.bulkCreate(pizzaIngredients, { transaction });
                
                await transaction.commit();
                
                // Retornar la pizza con sus ingredientes
                return await Pizza.findByPk(newPizza.piz_id, {
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { 
                            attributes: ['piz_ing_quantity'],
                            as: 'pizza_ingredient'
                        }
                    }
                });
                
            } catch (error) {
                await transaction.rollback();
                throw new Error(`Error al crear pizza: ${error.message}`);
            }
        },
        
        async updatePizza(root, { id, input }) {
            const transaction = await db.transaction();
            
            try {
                const pizza = await Pizza.findByPk(id);
                if (!pizza) {
                    throw new Error('Pizza no encontrada');
                }
                
                // Actualizar datos básicos de la pizza
                await pizza.update({
                    piz_name: input.piz_name || pizza.piz_name,
                    piz_origin: input.piz_origin || pizza.piz_origin,
                    piz_state: input.piz_state !== undefined ? input.piz_state : pizza.piz_state
                }, { transaction });
                
                // Si se proporcionan ingredientes, actualizar las relaciones
                if (input.ingredients) {
                    // Validar que todos los ingredientes existan y estén activos
                    const ingredientIds = input.ingredients.map(ing => ing.ing_id);
                    const existingIngredients = await Ingredients.findAll({
                        where: { 
                            ing_id: ingredientIds,
                            ing_state: true 
                        }
                    });
                    
                    if (existingIngredients.length !== ingredientIds.length) {
                        throw new Error('Algunos ingredientes no existen o no están activos');
                    }
                    
                    // Eliminar relaciones existentes
                    await PizzaIngredients.destroy({
                        where: { piz_id: id },
                        transaction
                    });
                    
                    // Crear nuevas relaciones
                    const pizzaIngredients = input.ingredients.map(ing => ({
                        piz_id: id,
                        ing_id: ing.ing_id,
                        piz_ing_quantity: ing.piz_ing_quantity
                    }));
                    
                    await PizzaIngredients.bulkCreate(pizzaIngredients, { transaction });
                }
                
                await transaction.commit();
                
                // Retornar la pizza actualizada con sus ingredientes
                return await Pizza.findByPk(id, {
                    include: {
                        model: Ingredients,
                        as: 'ingredients',
                        through: { 
                            attributes: ['piz_ing_quantity'],
                            as: 'pizza_ingredient'
                        }
                    }
                });
                
            } catch (error) {
                await transaction.rollback();
                throw new Error(`Error al actualizar pizza: ${error.message}`);
            }
        }
    },
    
    Pizza: {
        piz_calories: (parent) => {
            if (!parent.ingredients || parent.ingredients.length === 0) return 0;
            return parent.ingredients.reduce((total, ing) => {
                const qty = ing.pizza_ingredient?.piz_ing_quantity || ing.piz_ing_quantity || 0;
                const cal = ing.ing_calories || 0;
                return total + (qty * cal / 100); // Asumiendo que las calorías son por 100g
            }, 0);
        }
    },
    
    Ingredients: {
        piz_ing_quantity: (parent) => {
            // Si viene de la relación con pizza, extraer la cantidad
            return parent.pizza_ingredient?.piz_ing_quantity || parent.piz_ing_quantity || 0;
        }
    }
};

module.exports = pizzaResolvers;