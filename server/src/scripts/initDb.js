const mysql = require('mysql2/promise');
const config = require('../config/env');
const { sequelize, Product } = require('../models');

async function createDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password
    });
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } catch (error) {
    // 如果账号只有某个库的权限，而库已经提前建好，则直接尝试同步表结构。
    const canTryExistingDb =
      error.code === 'ER_DBACCESS_DENIED_ERROR' || error.code === 'ER_SPECIFIC_ACCESS_DENIED_ERROR';
    if (!canTryExistingDb) throw error;
    console.warn('当前账号没有自动建库权限，将尝试直接连接已有数据库。');
  } finally {
    if (connection) await connection.end();
  }
}

async function main() {
  await createDatabase();
  await sequelize.authenticate();
  await sequelize.sync();
  console.log(`数据库连接成功：${config.db.host}:${config.db.port}/${config.db.name}`);
  console.log(`数据表已就绪：${Product.getTableName()}（只同步表结构，不写入任何业务数据）`);
  await sequelize.close();
}

main().catch(async (error) => {
  console.error('数据库初始化失败。');
  console.error('请确认 MySQL 已启动，且根目录 .env 里的数据库地址、端口、账号和密码正确。');
  console.error(`错误信息：${error.message}`);
  try {
    await sequelize.close();
  } catch {
    // 忽略关闭连接时的错误
  }
  process.exitCode = 1;
});
