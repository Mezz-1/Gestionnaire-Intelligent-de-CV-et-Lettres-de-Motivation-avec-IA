import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function JobOffers() {
  const [offers, setOffers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requirements: '',
    location: '',
    salary: ''
  });

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const response = await api.get('/job-offers');
      setOffers(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/job-offers/${editing}`, formData);
        toast.success('Offre modifiée');
      } else {
        await api.post('/job-offers', formData);
        toast.success('Offre ajoutée');
      }
      resetForm();
      fetchOffers();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette offre ?')) {
      try {
        await api.delete(`/job-offers/${id}`);
        toast.success('Offre supprimée');
        fetchOffers();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (offer) => {
    setEditing(offer._id);
    setFormData({
      title: offer.title,
      company: offer.company,
      description: offer.description,
      requirements: offer.requirements || '',
      location: offer.location || '',
      salary: offer.salary || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      company: '',
      description: '',
      requirements: '',
      location: '',
      salary: ''
    });
    setEditing(null);
    setShowForm(false);
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Offres d'Emploi Suivies</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Annuler' : '+ Ajouter une offre'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Titre du poste *"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Entreprise *"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.company}
                onChange={e => setFormData({...formData, company: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Localisation"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
              <input
                type="text"
                placeholder="Salaire proposé"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.salary}
                onChange={e => setFormData({...formData, salary: e.target.value})}
              />
            </div>
            
            <textarea
              placeholder="Description du poste *"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              required
            />
            
            <textarea
              placeholder="Prérequis / Compétences requises"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              value={formData.requirements}
              onChange={e => setFormData({...formData, requirements: e.target.value})}
            />
          </div>
          
          <div className="mt-4 flex justify-end space-x-2">
            <button type="button" onClick={resetForm} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">Annuler</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              {editing ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {offers.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Aucune offre enregistrée.
          </div>
        ) : (
          offers.map(offer => (
            <div key={offer._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{offer.title}</h3>
                  <p className="text-gray-600 font-medium">{offer.company}</p>
                  {offer.location && <p className="text-sm text-gray-500">📍 {offer.location}</p>}
                  {offer.salary && <p className="text-sm text-gray-500">💰 {offer.salary}</p>}
                  <p className="text-gray-700 mt-2">{offer.description.substring(0, 200)}...</p>
                  {offer.requirements && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700">Prérequis:</p>
                      <p className="text-sm text-gray-600">{offer.requirements.substring(0, 150)}...</p>
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Ajoutée le: {new Date(offer.addedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex space-x-2 ml-4">
                  <button onClick={() => handleEdit(offer)} className="text-blue-600 hover:text-blue-800">✏️</button>
                  <button onClick={() => handleDelete(offer._id)} className="text-red-600 hover:text-red-800">🗑️</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}