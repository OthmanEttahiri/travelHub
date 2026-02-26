const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Offer = sequelize.define('Offer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  depart: {
    type: DataTypes.STRING,
    allowNull: false
  },
  arrive: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true
  },
  number_places: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  disponible_places: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  company: {
    type: DataTypes.STRING,
    allowNull: false
  },
  company_type: {
    type: DataTypes.ENUM('bus', 'flight'),
    allowNull: false
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'offers',
  timestamps: true
});

module.exports = Offer;