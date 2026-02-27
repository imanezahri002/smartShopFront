import apiClient, { API_BASE_URL } from './api';

export const promoCodeService = {
  // Récupérer tous les codes promo
  async getAllPromoCodes(params = {}) {
    const response = await apiClient.get('/api/promo-codes', { params });
    return response.data;
  },

  // Récupérer un code promo par ID
  async getPromoCodeById(id) {
    const response = await apiClient.get(`/api/promo-codes/${id}`);
    return response.data;
  },

  // Créer un code promo
  async createPromoCode(promoData) {
    const response = await apiClient.post('/api/promo-codes', promoData);
    return response.data;
  },

  // Mettre à jour un code promo
  async updatePromoCode(id, promoData) {
    const response = await apiClient.put(`/api/promo-codes/${id}`, promoData);
    return response.data;
  },

  // Supprimer un code promo
  async deletePromoCode(id) {
    const response = await apiClient.delete(`/api/promo-codes/${id}`);
    return response.data;
  },
};
