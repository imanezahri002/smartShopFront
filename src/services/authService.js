import apiClient, { API_BASE_URL } from './api';

export const authService = {
  // Inscription
  async register(userData) {
    const response = await apiClient.post('/api/auth/register', userData);
    return response.data;
  },

  // Connexion
  async login(credentials) {
    const response = await apiClient.post('/api/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
    }
    return response.data;
  },

  // Déconnexion
  logout() {
    localStorage.removeItem('authToken');
  },

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  },

  // Récupérer le token
  getToken() {
    return localStorage.getItem('authToken');
  },
};
