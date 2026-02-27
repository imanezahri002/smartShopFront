import apiClient, { API_BASE_URL } from './api';

export const orderService = {
  // Récupérer toutes les commandes
  async getAllOrders(params = {}) {
    const response = await apiClient.get('/api/orders', { params });
    return response.data;
  },

  // Récupérer une commande par ID
  async getOrderById(id) {
    const response = await apiClient.get(`/api/orders/${id}`);
    return response.data;
  },

  // Récupérer les commandes d'un client
  async getOrdersByClientId(clientId) {
    const response = await apiClient.get(`/api/orders/client/${clientId}`);
    return response.data;
  },

  // Récupérer les commandes par email client
  async getOrdersByClientEmail(email) {
    const response = await apiClient.get(`/api/orders/client/email/${email}`);
    return response.data;
  },

  // Créer une nouvelle commande
  async createOrder(orderData) {
    const response = await apiClient.post('/api/orders', orderData);
    return response.data;
  },

  // Mettre à jour une commande
  async updateOrder(id, orderData) {
    const response = await apiClient.put(`/api/orders/${id}`, orderData);
    return response.data;
  },

  // Confirmer une commande
  async confirmOrder(id) {
    const response = await apiClient.post(`/api/orders/${id}/confirm`);
    return response.data;
  },

  // Annuler une commande
  async cancelOrder(id) {
    const response = await apiClient.post(`/api/orders/${id}/cancel`);
    return response.data;
  },

  // Supprimer une commande
  async deleteOrder(id) {
    const response = await apiClient.delete(`/api/orders/${id}`);
    return response.data;
  },
};
