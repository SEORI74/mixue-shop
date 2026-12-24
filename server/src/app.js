const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { sequelize } = require('./models');
const productRoutes = require('./routes/productRoutes');
const requestLogger = require('./middleware/requestLogger');
const { apiNotFound, errorHandler } = require('./middleware/errorHandler');
const asyncHandler = require('./utils/asyncHandler');
const HttpError = require('./utils/HttpError');

const app = express();
app.disable('x-powered-by');

// 全局中间件：访问日志、JSON 请求体解析。
app.use(requestLogger);
app.use(express.json({ limit: '100kb' }));

app.get(
  '/api/health',
  asyncHandler(async (req, res) => {
    await sequelize.authenticate();
    res.json({ success: true, data: { status: 'ok', database: 'connected' } });
  })
);

app.use('/api/products', productRoutes);
app.use('/api', apiNotFound);

// 构建过前端后，Express 同时托管页面；刷新前端路由时回退到 index.html。
const clientDist = path.resolve(__dirname, '../../client/dist');
const clientIndex = path.join(clientDist, 'index.html');
if (fs.existsSync(clientIndex)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(clientIndex);
  });
}

app.use((req, res, next) => {
  next(new HttpError(404, '页面不存在'));
});
app.use(errorHandler);

module.exports = app;
