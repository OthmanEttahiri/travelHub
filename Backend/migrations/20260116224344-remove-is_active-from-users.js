'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Safe remove only if column exists
    const table = await queryInterface.describeTable('users');

    if (table.is_active) {
      await queryInterface.removeColumn('users', 'is_active');
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('users');

    if (!table.is_active) {
      await queryInterface.addColumn('users', 'is_active', {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
      });
    }
  }
};
