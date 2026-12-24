import { request } from './http';

export function listProducts() {
  return request('/api/products');
}

export function getProduct(id) {
  return request(`/api/products/${id}`);
}

export function createProduct(data) {
  return request('/api/products', { method: 'POST', body: JSON.stringify(data) });
}

export function updateProduct(id, data) {
  return request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteProduct(id) {
  return request(`/api/products/${id}`, { method: 'DELETE' });
}
