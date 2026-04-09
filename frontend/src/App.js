import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { KeycloakProvider, useKeycloak } from './contexts/KeycloakContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Experiences from './pages/Experiences';
import Educations from './pages/Educations';
import Skills from './pages/Skills';
import Languages from './pages/Languages';
import JobOffers from './pages/JobOffers';
import Documents from './pages/Documents';
import AITools from './pages/AITools';
import ImportCV from './pages/ImportCV';

const PrivateRoute = ({ children }) => {
  const { authenticated, loading } = useKeycloak();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de l'authentification...</p>
        </div>
      </div>
    );
  }
  
  return authenticated ? children : <Navigate to="/login" />;
};

function AppContent() {
  const { authenticated } = useKeycloak();

  return (
    <div className="min-h-screen bg-gray-50">
      {authenticated && <Navbar />}
      <div className={authenticated ? 'pt-16' : ''}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/experiences" element={<PrivateRoute><Experiences /></PrivateRoute>} />
          <Route path="/educations" element={<PrivateRoute><Educations /></PrivateRoute>} />
          <Route path="/skills" element={<PrivateRoute><Skills /></PrivateRoute>} />
          <Route path="/languages" element={<PrivateRoute><Languages /></PrivateRoute>} />
          <Route path="/job-offers" element={<PrivateRoute><JobOffers /></PrivateRoute>} />
          <Route path="/documents" element={<PrivateRoute><Documents /></PrivateRoute>} />
          <Route path="/ai-tools" element={<PrivateRoute><AITools /></PrivateRoute>} />
          <Route path="/import-cv" element={<PrivateRoute><ImportCV /></PrivateRoute>} />
        </Routes>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <KeycloakProvider>
      <AppContent />
    </KeycloakProvider>
  );
}

export default App;