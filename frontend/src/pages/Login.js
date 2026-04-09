import React from 'react';
import { useKeycloak } from '../contexts/KeycloakContext';

export default function Login() {
  const { login, loading } = useKeycloak();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
          <p className="mt-4">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4 text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">CV AI Manager</h1>
        <p className="text-gray-600 mb-6">Gestionnaire intelligent de CV et lettres de motivation avec IA</p>
        
        <button
          onClick={login}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Se connecter avec Keycloak
        </button>
        
        <p className="text-xs text-gray-500 mt-6">
          Authentification sécurisée via Keycloak
        </p>
      </div>
    </div>
  );
}