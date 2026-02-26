const sequelize = require('../config/database');
const User = require('./User');
const Offer = require('./Offer');
const Reservation = require('./Reservation');

User.hasMany(Offer, { foreignKey: 'created_by', as: 'offers' });
Offer.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(Reservation, { foreignKey: 'id_user', as: 'reservations' });
Reservation.belongsTo(User, { foreignKey: 'id_user', as: 'user' });

Offer.hasMany(Reservation, { foreignKey: 'id_offer', as: 'reservations' });
Reservation.belongsTo(Offer, { foreignKey: 'id_offer', as: 'offer' });

User.hasMany(User, { foreignKey: 'company_admin_id', as: 'companyMembers' });
User.belongsTo(User, { foreignKey: 'company_admin_id', as: 'companyAdmin' });

module.exports = {
  sequelize,
  User,
  Offer,
  Reservation
};