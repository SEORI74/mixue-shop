const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/env');
const defineProduct = require('./Product');

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: config.db.logging ? (sql) => console.log(`[SQL] ${sql}`) : false,
  define: {
    underscored: true,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci'
  },
  dialectOptions: {
    charset: 'utf8mb4'
  }
});

const Product = defineProduct(sequelize, DataTypes);

module.exports = { sequelize, Product };
