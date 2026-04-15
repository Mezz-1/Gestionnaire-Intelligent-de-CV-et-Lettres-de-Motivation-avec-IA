import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import keycloak from '../config/keycloak';
import axios from 'axios';

const KeycloakContext = createContext();

export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within KeycloakProvider');
  }
  return context;
};

export const KeycloakProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initKeycloak = async () => {
      try {
        const auth = await keycloak.init({
          onLoad: 'login-required',
          checkLoginIframe: false, // Désactive l'iframe pour éviter certains blocages locaux
          pkceMethod: 'S256' // Sécurité recommandée
        });
        
        if (auth) {
          setAuthenticated(true);
          
          // Configurer axios avec le token immédiatement
          axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
          
          // Récupérer les infos utilisateur depuis NOTRE Backend (qui synchronise avec Mongo)
          try {
            const response = await axios.get('http://localhost:3001/api/auth/me');
            setUser(response.data);
          } catch (err) {
            console.error('Erreur lors de la synchronisation MongoDB:', err);
          }
          
          // Rafraîchir le token automatiquement
          setInterval(() => {
            keycloak.updateToken(70).then((refreshed) => {
              if (refreshed) {
                axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
              }
            }).catch((err) => {
              console.error('Échec du rafraîchissement token:', err);
            });
          }, 60000);
        }
      } catch (error) {
        console.error('Erreur d’initialisation Keycloak:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initKeycloak();
  }, []);

  const login = () => {
    keycloak.login();
  };

  const logout = () => {
    delete axios.defaults.headers.common['Authorization'];
    keycloak.logout();
  };

  const getToken = () => keycloak.token;

  return (
    <KeycloakContext.Provider value={{
      authenticated,
      loading,
      user,
      login,
      logout,
      getToken,
      keycloak
    }}>
      {children}
    </KeycloakContext.Provider>
  );
};