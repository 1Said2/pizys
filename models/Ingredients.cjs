const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const Ingredients = db.define('ingredients', {
  ing_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  ing_name: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  ing_calories: {
    type: DataTypes.DOUBLE,
    allowNull: false
  },
  ing_state: {
    type: DataTypes.BOOLEAN,
    allowNull: false
  }
}, {
  tableName: 'ingredients',
  timestamps: false
});

module.exports = Ingredients;
