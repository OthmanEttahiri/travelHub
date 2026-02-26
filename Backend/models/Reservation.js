const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_offer: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'offers',
      key: 'id'
    }
  },
  id_user: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  number_places_reserved: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  luggage_type: {
    type: DataTypes.ENUM('free', '10kg', '20kg'),
    defaultValue: 'free'
  },
  meal_type: {
    type: DataTypes.ENUM('none', 'snack', 'light', 'standard', 'premium', 'deluxe'),
    defaultValue: 'none'
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending'
  }
}, {
  tableName: 'reservations',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['id_offer', 'id_user']
    }
  ]
});

module.exports = Reservation;