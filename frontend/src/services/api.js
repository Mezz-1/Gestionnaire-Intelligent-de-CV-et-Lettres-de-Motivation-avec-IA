import axios from 'axios';
import keycloak from '../config/keycloak';

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  async (config) => {
    try {
      await keycloak.updateToken(30);
      const token = keycloak.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      keycloak.login();
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;