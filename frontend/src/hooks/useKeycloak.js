import React, { createContext, useContext, useState, useEffect } from 'react';
import Keycloak from 'keycloak-js';

const KeycloakContext = createContext();

const keycloakConfig = {
  url: process.env.REACT_APP_KEYCLOAK_URL,
  realm: process.env.REACT_APP_KEYCLOAK_REALM,
  clientId: process.env.REACT_APP_KEYCLOAK_CLIENT_ID
};

let keycloak = null;

export function KeycloakProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    keycloak = new Keycloak(keycloakConfig);
    
    keycloak.init({ onLoad: 'check-sso' })
      .then(async (auth) => {
        setAuthenticated(auth);
        
        if (auth) {
          const userInfo = await keycloak.loadUserInfo();
          setUser(userInfo);
          
          // Register user with backend
          await fetch(`${process.env.REACT_APP_API_URL}/auth/keycloak-callback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              keycloakId: userInfo.sub,
              email: userInfo.email,
              firstName: userInfo.given_name,
              lastName: userInfo.family_name
            })
          });
        }
        
        setLoading(false);
      })
      .catch((err) => {
        console.error('Keycloak init error:', err);
        setLoading(false);
      });
  }, []);

  const login = () => keycloak?.login();
  const logout = () => keycloak?.logout();
  const getToken = () => keycloak?.token;

  return (
    <KeycloakContext.Provider value={{
      authenticated,
      loading,
      user,
      login,
      logout,
      getToken
    }}>
      {children}
    </KeycloakContext.Provider>
  );
}

export const useKeycloak = () => useContext(KeycloakContext);