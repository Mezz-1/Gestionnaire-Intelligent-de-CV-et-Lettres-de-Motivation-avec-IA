import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import DownloadButton from '../components/DownloadButton';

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
  const [fullCV, setFullCV] = useState(''); // Nouvel état pour le CV complet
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
    if (!selectedExperience) return toast.error('Sélectionnez une expérience');
    setLoading(true);
    try {
      const response = await api.post(`/ai/improve-experience/${selectedExperience}`);
      setImprovedText(response.data.improved);
      toast.success('Description améliorée');
    } catch (error) { toast.error('Erreur'); } finally { setLoading(false); }
  };

  const handleGenerateSummary = async () => {
    setLoading(true);
    try {
      const response = await api.post('/ai/generate-summary');
      setGeneratedSummary(response.data.summary);
      toast.success('Résumé généré');
    } catch (error) { toast.error('Erreur'); } finally { setLoading(false); }
  };

  const handleGenerateLetter = async () => {
    if (!selectedJobOffer) return toast.error('Sélectionnez une offre');
    setLoading(true);
    try {
      const response = await api.post(`/ai/generate-cover-letter/${selectedJobOffer}`);
      setGeneratedLetter(response.data.letter);
      toast.success('Lettre générée');
    } catch (error) { toast.error('Erreur'); } finally { setLoading(false); }
  };

  const handleGenerateFullCV = async () => {
    setLoading(true);
    try {
      // Appel à ton endpoint backend qui regroupe profil + experiences + skills
      const response = await api.post('/ai/generate-full-cv'); 
      setFullCV(response.data.cvContent);
      toast.success('CV complet généré !');
    } catch (error) { toast.error('Erreur lors de la génération du CV'); } finally { setLoading(false); }
  };

  const handleGenerateEmail = async () => {
    if (!selectedJobOffer) return toast.error('Sélectionnez une offre');
    setLoading(true);
    try {
      const response = await api.post(`/ai/generate-email/${selectedJobOffer}`);
      setGeneratedEmail(response.data.email);
      toast.success('Email généré');
    } catch (error) { toast.error('Erreur'); } finally { setLoading(false); }
  };

  const handleGetSuggestions = async () => {
    if (!textForSuggestions) return toast.error('Entrez un texte');
    setLoading(true);
    try {
      const response = await api.post('/ai/suggest-improvements', { text: textForSuggestions });
      setSuggestions(response.data.suggestions);
      toast.success('Suggestions générées');
    } catch (error) { toast.error('Erreur'); } finally { setLoading(false); }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copié');
  };

  const tabs = [
    { id: 'full-cv', label: '📄 Générer CV Complet' },
    { id: 'improve', label: '✏️ Améliorer expérience' },
    { id: 'summary', label: '📝 Résumé de profil' },
    { id: 'letter', label: '✉️ Lettre motivation' },
    { id: 'email', label: '📧 Email candidature' },
    { id: 'suggest', label: '💡 Suggestions' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Assistant IA Professional</h1>
      <p className="text-gray-600 mb-6">Optimisez votre carrière avec la puissance de GPT-3.5</p>

      <div className="flex flex-wrap gap-2 mb-6 border-b overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium whitespace-nowrap rounded-t-lg transition-colors ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ONGLET CV COMPLET */}
      {activeTab === 'full-cv' && (
        <div className="bg-white rounded-lg shadow p-6 border-t-4 border-blue-600">
          <h2 className="text-lg font-semibold mb-2">Générateur de CV Intelligent</h2>
          <p className="text-sm text-gray-500 mb-6">L'IA va compiler vos informations de profil et vos expériences pour créer un CV complet.</p>
          <button onClick={handleGenerateFullCV} disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold disabled:opacity-50">
            {loading ? 'Analyse des données...' : 'Générer mon CV complet'}
          </button>
          {fullCV && (
            <div className="mt-6 bg-gray-50 border rounded-lg p-6">
              <div className="flex justify-between mb-4">
                <h3 className="font-bold text-blue-800">Votre CV généré :</h3>
                <button onClick={() => copyToClipboard(fullCV)} className="text-blue-600 text-sm font-semibold">Copier le texte</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{fullCV}</pre>
              <DownloadButton content={fullCV} fileName="Mon_CV_AI_Manager" />
            </div>
          )}
        </div>
      )}

      {/* AMELIORER EXPERIENCE */}
      {activeTab === 'improve' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Améliorer une description</h2>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" value={selectedExperience || ''} onChange={(e) => setSelectedExperience(e.target.value)}>
            <option value="">Choisir une expérience...</option>
            {experiences.map(exp => <option key={exp._id} value={exp._id}>{exp.position} - {exp.company}</option>)}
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
              <DownloadButton content={improvedText} fileName="Experience_Amelioree" />
            </div>
          )}
        </div>
      )}

      {/* RESUME DE PROFIL */}
      {activeTab === 'summary' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Générer un résumé</h2>
          <button onClick={handleGenerateSummary} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Génération...' : 'Générer mon résumé'}
          </button>
          {generatedSummary && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold text-blue-800">Résumé professionnel :</h3>
                <button onClick={() => copyToClipboard(generatedSummary)} className="text-blue-600 text-sm font-bold">Copier</button>
              </div>
              <p>{generatedSummary}</p>
              <DownloadButton content={generatedSummary} fileName="Resume_Profil" />
            </div>
          )}
        </div>
      )}

      {/* LETTRE DE MOTIVATION */}
      {activeTab === 'letter' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Lettre de motivation</h2>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" value={selectedJobOffer || ''} onChange={(e) => setSelectedJobOffer(e.target.value)}>
            <option value="">Choisir une offre...</option>
            {jobOffers.map(offer => <option key={offer._id} value={offer._id}>{offer.title} - {offer.company}</option>)}
          </select>
          <button onClick={handleGenerateLetter} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Génération de la lettre...' : 'Générer la lettre'}
          </button>
          {generatedLetter && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Lettre générée :</h3>
                <button onClick={() => copyToClipboard(generatedLetter)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm">{generatedLetter}</pre>
              <DownloadButton content={generatedLetter} fileName="Lettre_Motivation" />
            </div>
          )}
        </div>
      )}

      {/* EMAIL */}
      {activeTab === 'email' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Email de candidature</h2>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" value={selectedJobOffer || ''} onChange={(e) => setSelectedJobOffer(e.target.value)}>
            <option value="">Choisir une offre...</option>
            {jobOffers.map(offer => <option key={offer._id} value={offer._id}>{offer.title} - {offer.company}</option>)}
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
              <pre className="whitespace-pre-wrap font-sans text-sm">{generatedEmail}</pre>
              <DownloadButton content={generatedEmail} fileName="Email_Candidature" />
            </div>
          )}
        </div>
      )}

      {/* SUGGESTIONS */}
      {activeTab === 'suggest' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Suggestions d'amélioration</h2>
          <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" rows="6" placeholder="Collez votre texte ici..." value={textForSuggestions} onChange={(e) => setTextForSuggestions(e.target.value)} />
          <button onClick={handleGetSuggestions} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-6">
            {loading ? 'Analyse en cours...' : 'Analyser avec l\'IA'}
          </button>
          {suggestions && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <h3 className="font-semibold">Suggestions :</h3>
                <button onClick={() => copyToClipboard(suggestions)} className="text-blue-600 text-sm">Copier</button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm">{suggestions}</pre>
              <DownloadButton content={suggestions} fileName="Suggestions_AI" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}