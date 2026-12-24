function requestLogger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const elapsed = Date.now() - startedAt;
    console.log(`[${new Date().toLocaleTimeString('zh-CN', { hour12: false })}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${elapsed}ms)`);
  });
  next();
}

module.exports = requestLogger;
