const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const PizzaIngredients = db.define('pizza_ingredients', {
  piz_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'pizza',
      key: 'piz_id'
    }
  },
  ing_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'ingredients',
      key: 'ing_id'
    }
  },
  piz_ing_quantity: {
    type: DataTypes.DOUBLE,
    allowNull: false
  }
}, {
  tableName: 'pizza_ingredients',
  timestamps: false
});

module.exports = PizzaIngredients;
