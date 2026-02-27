import apiClient, { API_BASE_URL } from './api';

export const productService = {
  // Récupérer tous les produits
  async getAllProducts(params = {}) {
    const response = await apiClient.get('/api/products', { params });
    return response.data;
  },

  // Récupérer un produit par ID
  async getProductById(id) {
    const response = await apiClient.get(`/api/products/${id}`);
    return response.data;
  },

  // Créer un nouveau produit
  async createProduct(productData) {
    const response = await apiClient.post('/api/products', productData);
    return response.data;
  },

  // Mettre à jour un produit
  async updateProduct(id, productData) {
    const response = await apiClient.put(`/api/products/${id}`, productData);
    return response.data;
  },

  // Supprimer un produit (soft delete si lié à des commandes)
  async deleteProduct(id) {
    const response = await apiClient.delete(`/api/products/${id}`);
    return response.data;
  },
};
