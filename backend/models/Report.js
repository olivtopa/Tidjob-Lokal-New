const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Report = sequelize.define('Report', {
  targetType: {
    type: DataTypes.STRING, // 'service' | 'profile' | 'request'
    allowNull: false
  },
  targetId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  targetTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  reporterEmail: {
    type: DataTypes.STRING,
    allowNull: true
  },
  reporterId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING, // 'pending' | 'resolved' | 'dismissed'
    allowNull: false,
    defaultValue: 'pending'
  },
  resolutionNote: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Report;
