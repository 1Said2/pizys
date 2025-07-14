const { DataTypes } = require('sequelize');
const db = require('../config/database.cjs');

const Pizza = db.define('pizza', {
  piz_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  piz_name: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  piz_origin: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  piz_state: {
    type: DataTypes.BOOLEAN,
    allowNull: false
  }
}, {
  tableName: 'pizzas',
  timestamps: false
});

module.exports = Pizza;
