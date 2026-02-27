import apiClient, { API_BASE_URL } from './api';

export const paymentService = {
  // Créer un paiement
  async createPayment(paymentData) {
    const response = await apiClient.post('/api/payments', paymentData);
    return response.data;
  },

  // Récupérer les paiements d'une commande
  async getPaymentsByOrderId(orderId) {
    const response = await apiClient.get(`/api/payments/order/${orderId}`);
    return response.data;
  },
};
