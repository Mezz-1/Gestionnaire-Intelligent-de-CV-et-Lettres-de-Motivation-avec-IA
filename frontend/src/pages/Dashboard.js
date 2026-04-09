import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useKeycloak } from '../contexts/KeycloakContext';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { getToken, user: keycloakUser } = useKeycloak();
  const [stats, setStats] = useState({
    experiences: 0,
    educations: 0,
    skills: 0,
    languages: 0,
    jobOffers: 0,
    documents: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = getToken();
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [experiences, educations, skills, languages, jobOffers, documents] = await Promise.all([
        axios.get('http://localhost:3001/api/experiences', config),
        axios.get('http://localhost:3001/api/educations', config),
        axios.get('http://localhost:3001/api/skills', config),
        axios.get('http://localhost:3001/api/languages', config),
        axios.get('http://localhost:3001/api/job-offers', config),
        axios.get('http://localhost:3001/api/documents', config)
      ]);
      
      setStats({
        experiences: experiences.data.length,
        educations: educations.data.length,
        skills: skills.data.length,
        languages: languages.data.length,
        jobOffers: jobOffers.data.length,
        documents: documents.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { title: 'Ajouter expérience', path: '/experiences', icon: '💼', color: 'bg-blue-500' },
    { title: 'Ajouter formation', path: '/educations', icon: '🎓', color: 'bg-green-500' },
    { title: 'Ajouter compétence', path: '/skills', icon: '⚡', color: 'bg-yellow-500' },
    { title: 'Ajouter langue', path: '/languages', icon: '🌐', color: 'bg-purple-500' },
    { title: 'Enregistrer offre', path: '/job-offers', icon: '📌', color: 'bg-pink-500' },
    { title: 'Assistant IA', path: '/ai-tools', icon: '🤖', color: 'bg-indigo-500' }
  ];

  const statCards = [
    { label: 'Expériences', value: stats.experiences, icon: '💼' },
    { label: 'Formations', value: stats.educations, icon: '🎓' },
    { label: 'Compétences', value: stats.skills, icon: '⚡' },
    { label: 'Langues', value: stats.languages, icon: '🌐' },
    { label: 'Offres', value: stats.jobOffers, icon: '📌' },
    { label: 'Documents', value: stats.documents, icon: '📄' }
  ];

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Bonjour, {keycloakUser?.given_name || keycloakUser?.preferred_username || 'Utilisateur'} 👋
        </h1>
        <p className="text-blue-100">Bienvenue sur votre assistant de candidature IA</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {quickActions.map((action, index) => (
          <Link key={index} to={action.path} className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition-all">
            <div className={`${action.color} w-12 h-12 rounded-full flex items-center justify-center text-2xl mx-auto mb-3`}>
              {action.icon}
            </div>
            <div className="text-sm font-medium text-gray-700">{action.title}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}