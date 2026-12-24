const LIMITS = Object.freeze({
  name: 60,
  category: 30,
  description: 500,
  imageUrl: 500,
  maxPrice: 999999.99,
  maxStock: 999999
});

/**
 * 校验并整理新增/修改饮品时提交的数据。
 * 只接收白名单字段，返回整理后的值，以及在字段上展示的错误信息。
 */
function validateProduct(body) {
  const source = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const errors = {};

  const rawName = source.name;
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  if (!name) errors.name = '请输入饮品名称';
  else if (name.length > LIMITS.name) errors.name = `饮品名称不能超过 ${LIMITS.name} 个字符`;

  const rawCategory = source.category;
  const category = typeof rawCategory === 'string' ? rawCategory.trim() : '';
  if (!category) errors.category = '请输入饮品分类';
  else if (category.length > LIMITS.category) errors.category = `饮品分类不能超过 ${LIMITS.category} 个字符`;

  let price = null;
  const priceText = source.price === undefined || source.price === null ? '' : String(source.price).trim();
  if (!priceText) {
    errors.price = '请输入价格';
  } else if (!/^\d+(\.\d{1,2})?$/.test(priceText)) {
    errors.price = '价格应为非负数字，最多保留两位小数';
  } else if (Number(priceText) > LIMITS.maxPrice) {
    errors.price = `价格不能超过 ${LIMITS.maxPrice}`;
  } else {
    price = Number(priceText);
  }

  let stock = null;
  const stockText = source.stock === undefined || source.stock === null ? '' : String(source.stock).trim();
  if (!stockText) {
    errors.stock = '请输入库存数量';
  } else if (!/^\d+$/.test(stockText)) {
    errors.stock = '库存应为非负整数';
  } else if (Number(stockText) > LIMITS.maxStock) {
    errors.stock = `库存不能超过 ${LIMITS.maxStock}`;
  } else {
    stock = Number(stockText);
  }

  let description = '';
  if (source.description !== undefined && source.description !== null) {
    if (typeof source.description !== 'string') {
      errors.description = '饮品简介格式不正确';
    } else {
      description = source.description.trim();
      if (description.length > LIMITS.description) {
        errors.description = `饮品简介不能超过 ${LIMITS.description} 个字符`;
      }
    }
  }

  let imageUrl = '';
  if (source.imageUrl !== undefined && source.imageUrl !== null) {
    if (typeof source.imageUrl !== 'string') {
      errors.imageUrl = '图片地址格式不正确';
    } else {
      imageUrl = source.imageUrl.trim();
      if (imageUrl.length > LIMITS.imageUrl) {
        errors.imageUrl = `图片地址不能超过 ${LIMITS.imageUrl} 个字符`;
      } else if (imageUrl && !/^(\/(?!\/)|https?:\/\/)\S+$/i.test(imageUrl)) {
        errors.imageUrl = '图片地址应为以 / 开头的站内路径，或 http(s) 地址';
      }
    }
  }

  return {
    values: { name, category, price, stock, description, imageUrl },
    errors
  };
}

module.exports = { validateProduct };
