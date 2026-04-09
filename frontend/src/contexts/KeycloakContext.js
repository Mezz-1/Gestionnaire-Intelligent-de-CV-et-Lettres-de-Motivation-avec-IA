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
          silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
        });
        
        if (auth) {
          setAuthenticated(true);
          
          // Récupérer les infos utilisateur
          const userInfo = await keycloak.loadUserInfo();
          setUser(userInfo);
          
          // Configurer axios avec le token
          axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
          
          // Enregistrer l'utilisateur dans le backend
          try {
            await axios.post('http://localhost:3001/api/auth/keycloak-callback', {
              keycloakId: userInfo.sub,
              email: userInfo.email,
              firstName: userInfo.given_name || 'User',
              lastName: userInfo.family_name || ''
            });
          } catch (err) {
            console.error('Backend registration error:', err);
          }
          
          // Rafraîchir le token automatiquement
          setInterval(() => {
            keycloak.updateToken(70).then((refreshed) => {
              if (refreshed) {
                axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
              }
            }).catch((err) => {
              console.error('Token refresh failed:', err);
            });
          }, 60000);
        }
      } catch (error) {
        console.error('Keycloak error:', error);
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