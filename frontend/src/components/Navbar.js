import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useKeycloak } from '../contexts/KeycloakContext';

export default function Navbar() {
  const location = useLocation();
  const { logout, user } = useKeycloak();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/profile', label: 'Profil', icon: '👤' },
    { path: '/import-cv', label: 'Importer CV', icon: '📁' }, 
    { path: '/experiences', label: 'Expériences', icon: '💼' },
    { path: '/educations', label: 'Formations', icon: '🎓' },
    { path: '/skills', label: 'Compétences', icon: '⚡' },
    { path: '/languages', label: 'Langues', icon: '🌐' },
    { path: '/job-offers', label: 'Offres', icon: '📌' },
    { path: '/documents', label: 'Documents', icon: '📄' },
    { path: '/ai-tools', label: 'IA', icon: '🤖' }
  ];
  
  return (
    <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold text-blue-600">CV AI Manager</Link>
          
          <div className="hidden md:flex space-x-4">
            {navItems.map(item => (
              <Link 
                key={item.path} 
                to={item.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === item.path 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="mr-1">{item.icon}</span>{item.label}
              </Link>
            ))}
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              👤 {user?.given_name || user?.preferred_username || 'Utilisateur'}
            </span>
            <button 
              onClick={logout} 
              className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}