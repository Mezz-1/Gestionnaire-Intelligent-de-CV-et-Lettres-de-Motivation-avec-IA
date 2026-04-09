import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AITools() {
  const [experiences, setExperiences] = useState([]);
  const [jobOffers, setJobOffers] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [selectedJobOffer, setSelectedJobOffer] = useState(null);
  const [improvedText, setImprovedText] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [generatedSummary, setGeneratedSummary] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('improve');
  const [textForSuggestions, setTextForSuggestions] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [expRes, offersRes] = await Promise.all([
        api.get('/experiences'),
        api.get('/job-offers')
      ]);
      setExperiences(expRes.data);
      setJobOffers(offersRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    }
  };

  const handleImproveExperience = async () => {
    if (!selectedExperience) {
      toast.error('Sélectionnez une expérience');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(`/ai/improve-experience/${selectedExperience}`);
      setImprovedText(response.data.improved);
      toast.success('Description améliorée');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    setLoading(true);
    try {
      const response = await api.post('/ai/generate-summary');
      setGeneratedSummary(response.data.summary);
      toast.success('Résumé généré');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLetter = async () => {
    if (!selectedJobOffer) {
      toast.error('Sélectionnez une offre');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(`/ai/generate-cover-letter/${selectedJobOffer}`);
      setGeneratedLetter(response.data.letter);
      toast.success('Lettre générée');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEmail = async () => {
    if (!selectedJobOffer) {
      toast.error('Sélectionnez une offre');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(`/ai/generate-email/${selectedJobOffer}`);
      setGeneratedEmail(response.data.email);
      toast.success('Email généré');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleGetSuggestions = async () => {
    if (!textForSuggestions) {
      toast.error('Entrez un texte');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/ai/suggest-improvements', { text: textForSuggestions });
      setSuggestions(response.data.suggestions);
      toast.success('Suggestions générées');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copié');
  };

  const tabs = [
    { id: 'improve', label: '✏️ Améliorer expérience' },
    { id: 'summary', label: '📝 Résumé de profil' },
    { id: 'letter', label: '✉️ Lettre motivation' },
    { id: 'email', label: '📧 Email candidature' },
    { id: 'suggest', label: '💡 Suggestions' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Assistant IA</h1>
      <p className="text-gray-600 mb-6">Utilisez l'IA pour améliorer vos documents</p>

      <div className="flex flex-wrap gap-2 mb-6 border-b">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'improve' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Améliorer une description</h2>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            value={selectedExperience || ''}
            onChange={(e) => setSelectedExperience(e.target.value)}
          >
            <option value="">Choisir une expérience...</option>
            {experiences.map(exp => (
              <option key={exp._id} value={exp._id}>{exp.position} - {exp.company}</option>
            ))}
          </select>
          <button onClick={handleImproveExperience} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6 disabled:opacity-50">
            {loading ? 'Génération...' : 'Améliorer avec l\'IA'}
          </button>
          {improvedText && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Version améliorée :</h3>
                <button onClick={() => copyToClipboard(improvedText)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <p className="whitespace-pre-wrap">{improvedText}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'summary' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Générer un résumé</h2>
          <button onClick={handleGenerateSummary} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Génération...' : 'Générer mon résumé'}
          </button>
          {generatedSummary && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Résumé :</h3>
                <button onClick={() => copyToClipboard(generatedSummary)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <p>{generatedSummary}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'letter' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Lettre de motivation</h2>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            value={selectedJobOffer || ''}
            onChange={(e) => setSelectedJobOffer(e.target.value)}
          >
            <option value="">Choisir une offre...</option>
            {jobOffers.map(offer => (
              <option key={offer._id} value={offer._id}>{offer.title} - {offer.company}</option>
            ))}
          </select>
          <button onClick={handleGenerateLetter} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Génération...' : 'Générer la lettre'}
          </button>
          {generatedLetter && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Lettre générée :</h3>
                <button onClick={() => copyToClipboard(generatedLetter)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans">{generatedLetter}</pre>
            </div>
          )}
        </div>
      )}

      {activeTab === 'email' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Email de candidature</h2>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            value={selectedJobOffer || ''}
            onChange={(e) => setSelectedJobOffer(e.target.value)}
          >
            <option value="">Choisir une offre...</option>
            {jobOffers.map(offer => (
              <option key={offer._id} value={offer._id}>{offer.title} - {offer.company}</option>
            ))}
          </select>
          <button onClick={handleGenerateEmail} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Génération...' : 'Générer l\'email'}
          </button>
          {generatedEmail && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Email :</h3>
                <button onClick={() => copyToClipboard(generatedEmail)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans">{generatedEmail}</pre>
            </div>
          )}
        </div>
      )}

      {activeTab === 'suggest' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Suggestions d'amélioration</h2>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            rows="6"
            placeholder="Collez votre texte ici..."
            value={textForSuggestions}
            onChange={(e) => setTextForSuggestions(e.target.value)}
          />
          <button onClick={handleGetSuggestions} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Analyse...' : 'Analyser avec l\'IA'}
          </button>
          {suggestions && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Suggestions :</h3>
                <button onClick={() => copyToClipboard(suggestions)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans">{suggestions}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}