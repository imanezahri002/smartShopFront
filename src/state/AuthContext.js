dimport React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';
import { clientService } from '../services/clientService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Vérifiersi l'utilisateur est connecté au chargement
  useEffect(() => {
    const checkAuth = () => {
      if (authService.isAuthenticated()) {
        const storedUser = localStorage.getItem('authUser');
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
            setIsAuthenticated(true);
          } catch (error) {
            console.error('Erreur de parsing du user:', error);
            authService.logout();
          }
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    try {
      const response = await authService.login({ username, password });
      // Le backend retourne l'utilisateur dans la réponse
      if (response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        // Sauvegarder l'utilisateur dans localStorage
        localStorage.setItem('authUser', JSON.stringify(response.user));
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await clientService.registerClient(userData);
      // Auto-login après inscription
      await login(userData.username, userData.password);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem('authUser');
    setUser(null);
    setIsAuthenticated(false);
  };

  const refreshUser = async () => {
    try {
      // Récupérer l'utilisateur depuis localStorage
      const storedUser = localStorage.getItem('authUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Erreur de rafraîchissement du profil:', error);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
