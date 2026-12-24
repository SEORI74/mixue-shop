const priceFormatter = new Intl.NumberFormat('zh-CN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) ? priceFormatter.format(price) : '0.00';
}
