import apiClient, { API_BASE_URL } from './api';

export const clientService = {
  // Récupérer tous les clients
  async getAllClients(params = {}) {
    const response = await apiClient.get('/api/clients', { params });
    return response.data;
  },

  // Récupérer un client par ID
  async getClientById(id) {
    const response = await apiClient.get(`/api/clients/${id}`);
    return response.data;
  },

  // Récupérer le profil du client connecté
  async getClientProfile() {
    const response = await apiClient.get('/api/clients/profile');
    return response.data;
  },

  // Créer un nouveau client
  async registerClient(clientData) {
    const response = await apiClient.post('/api/clients/register', clientData);
    return response.data;
  },

  // Mettre à jour un client
  async updateClient(id, clientData) {
    const response = await apiClient.put(`/api/clients/${id}`, clientData);
    return response.data;
  },

  // Supprimer un client
  async deleteClient(id) {
    const response = await apiClient.delete(`/api/clients/${id}`);
    return response.data;
  },
};
