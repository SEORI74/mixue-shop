const path = require('node:path');
const dotenv = require('dotenv');

// 无论从根目录还是 server 目录启动，都读取项目根目录下的 .env。
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function port(value, fallback, name) {
  const parsed = Number(value || fallback);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`${name} 必须是 1 到 65535 之间的整数`);
  }
  return parsed;
}

const dbName = process.env.DB_NAME || 'mixue_shop';
if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
  throw new Error('DB_NAME 只能包含字母、数字和下划线');
}

module.exports = Object.freeze({
  host: process.env.HOST || '127.0.0.1',
  port: port(process.env.PORT, 3000, 'PORT'),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: port(process.env.DB_PORT, 3306, 'DB_PORT'),
    name: dbName,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    logging: process.env.DB_LOGGING === 'true'
  }
});
