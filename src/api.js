import axios from 'axios';

export const API_BASE = process.env.REACT_APP_API_BASE || '';

export function getProducts(params) {
  return axios.get(`${API_BASE}/api/products`, { params });
}

export function createProduct(data) {
  return axios.post(`${API_BASE}/api/products`, data);
}

export function searchProducts(name) {
  return axios.get(`${API_BASE}/api/products/search`, { params: { name } });
}

export function updateProduct(id, data) {
  return axios.put(`${API_BASE}/api/products/${id}`, data);
}

export function deleteProduct(id) {
  return axios.delete(`${API_BASE}/api/products/${id}`);
}

export function importProducts(formData) {
  return axios.post(`${API_BASE}/api/products/import`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

export function exportProducts() {
  return axios.get(`${API_BASE}/api/products/export`, { responseType: 'blob' });
}

export function getProductHistory(id) {
  return axios.get(`${API_BASE}/api/products/${id}/history`);
}
