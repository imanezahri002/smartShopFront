/**
 * Gère les erreurs HTTP et retourne un message approprié
 * @param {Error} error - L'erreur Axios
 * @returns {string} - Message d'erreur formaté
 */
export const handleApiError = (error) => {
  if (!error.response) {
    return 'Erreur de connexion au serveur. Vérifiez votre connexion internet.';
  }

  const { status, data } = error.response;

  switch (status) {
    case 400:
      return data.message || 'Requête invalide. Vérifiez les données envoyées.';
    
    case 401:
      return 'Non autorisé. Veuillez vous connecter.';
    
    case 404:
      return data.message || 'Ressource non trouvée.';
    
    case 422:
      // Erreur de validation (ex: stock insuffisant)
      return data.message || 'Erreur de validation des données.';
    
    case 500:
      return 'Erreur serveur. Veuillez réessayer plus tard.';
    
    default:
      return data.message || `Erreur ${status}. Une erreur est survenue.`;
  }
};

/**
 * Extrait le message d'erreur d'une réponse API
 * @param {Object} errorResponse - Réponse d'erreur de l'API
 * @returns {string} - Message d'erreur
 */
export const getErrorMessage = (errorResponse) => {
  if (typeof errorResponse === 'string') return errorResponse;
  if (errorResponse?.message) return errorResponse.message;
  if (errorResponse?.error) return errorResponse.error;
  return 'Une erreur est survenue';
};
