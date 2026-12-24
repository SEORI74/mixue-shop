// Express 4 不会自动捕获 async 函数抛出的异常，这里统一交给错误中间件。
module.exports = function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};
