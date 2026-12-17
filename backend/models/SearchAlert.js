const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SearchAlert = sequelize.define('SearchAlert', {
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  query: {
    type: DataTypes.STRING,
    allowNull: true
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true
  },
  zipCode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  radiusKm: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 10
  }
});

module.exports = SearchAlert;
