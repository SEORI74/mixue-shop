const { Product } = require('../models');
const HttpError = require('../utils/HttpError');
const { validateProduct } = require('../utils/productValidation');

function parseId(raw) {
  const text = String(raw ?? '');
  const id = Number(text);
  if (!/^[1-9]\d*$/.test(text) || !Number.isSafeInteger(id) || id > 4294967295) {
    throw new HttpError(400, '饮品 ID 必须是正整数');
  }
  return id;
}

async function findProduct(rawId) {
  const product = await Product.findByPk(parseId(rawId));
  if (!product) throw new HttpError(404, '饮品不存在');
  return product;
}

function readProductBody(body) {
  const { values, errors } = validateProduct(body);
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, '请检查填写的饮品信息', errors);
  }
  return values;
}

async function listProducts(req, res) {
  const products = await Product.findAll({ order: [['id', 'ASC']] });
  res.json({ success: true, data: products });
}

async function getProduct(req, res) {
  const product = await findProduct(req.params.id);
  res.json({ success: true, data: product });
}

async function createProduct(req, res) {
  const values = readProductBody(req.body);
  const product = await Product.create(values);
  res.status(201).json({ success: true, message: '饮品新增成功', data: product });
}

async function updateProduct(req, res) {
  const product = await findProduct(req.params.id);
  const values = readProductBody(req.body);
  await product.update(values);
  res.json({ success: true, message: '饮品修改成功', data: product });
}

async function deleteProduct(req, res) {
  const product = await findProduct(req.params.id);
  await product.destroy();
  res.json({ success: true, message: '饮品删除成功', data: null });
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
};
