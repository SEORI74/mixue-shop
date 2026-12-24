const { UniqueConstraintError, ValidationError } = require('sequelize');
const HttpError = require('../utils/HttpError');

function apiNotFound(req, res, next) {
  next(new HttpError(404, '接口不存在'));
}

// 统一错误处理：接口始终返回 JSON，不把堆栈信息发给前端。
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: '请求体不是合法的 JSON' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: '请求内容过大，请缩短填写的文字' });
  }

  if (err instanceof ValidationError) {
    const errors = {};
    for (const item of err.errors || []) {
      if (item.path) errors[item.path] = item.message;
    }
    return res.status(400).json({ success: false, message: '数据校验失败', errors });
  }

  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ success: false, message: '数据已存在，请勿重复提交' });
  }

  const status = Number.isInteger(err.status) ? err.status : 500;
  if (status >= 500) {
    console.error('[server error]', err);
  }

  const payload = {
    success: false,
    message: status >= 500 ? '服务器内部错误，请稍后重试' : (err.message || '请求失败')
  };
  if (err.errors && status < 500) payload.errors = err.errors;
  return res.status(status).json(payload);
}

module.exports = { apiNotFound, errorHandler };
