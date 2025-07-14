const User = require('./User.cjs');
const Role = require('./Role.cjs');
const Function = require('./Function.cjs');
const UserRole = require('./UserRole.cjs');
const RoleFunction = require('./RoleFunction.cjs');
const Pizza = require('./Pizza.cjs');
const Ingredients = require('./Ingredients.cjs');
const PizzaIngredients = require('./PizzaIngredients.cjs');

// Definir asociaciones
User.belongsToMany(Role, { 
    through: UserRole, 
    foreignKey: 'usuario_cedula',
    as: 'roles'
});

Role.belongsToMany(User, { 
    through: UserRole, 
    foreignKey: 'rol_id',
    as: 'usuarios'
});

Role.belongsToMany(Function, { 
    through: RoleFunction, 
    foreignKey: 'rol_id',
    as: 'funciones'
});

Function.belongsToMany(Role, { 
    through: RoleFunction, 
    foreignKey: 'funcion_id',
    as: 'roles'
});

// Asociación muchos a muchos entre Pizza e Ingredients
Pizza.belongsToMany(Ingredients, {
  through: PizzaIngredients,
  foreignKey: 'piz_id',
  otherKey: 'ing_id',
  as: 'ingredients'
});
Ingredients.belongsToMany(Pizza, {
  through: PizzaIngredients,
  foreignKey: 'ing_id',
  otherKey: 'piz_id',
  as: 'pizzas'
});

module.exports = {
    User,
    Role,
    Function,
    UserRole,
    RoleFunction,
    Pizza,
    Ingredients,
    PizzaIngredients
};