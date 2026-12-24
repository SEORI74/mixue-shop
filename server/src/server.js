const app = require('./app');
const config = require('./config/env');
const { sequelize } = require('./models');

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const server = app.listen(config.port, config.host, () => {
      console.log(`后端已启动：http://${config.host}:${config.port}`);
      console.log(`健康检查：http://${config.host}:${config.port}/api/health`);
    });

    let closing = false;
    const shutdown = (signal) => {
      if (closing) return;
      closing = true;
      console.log(`收到 ${signal}，正在关闭服务...`);
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 5000).unref();
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('后端启动失败。');
    console.error('请确认 MySQL 已启动、根目录 .env 配置正确，并且已执行 npm run db:init。');
    console.error(`错误信息：${error.message}`);
    process.exit(1);
  }
}

start();
