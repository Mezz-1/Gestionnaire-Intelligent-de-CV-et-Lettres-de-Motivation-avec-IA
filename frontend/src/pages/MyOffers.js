import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function MyOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyOffers();
  }, []);

  const fetchMyOffers = async () => {
    try {
      const response = await api.get('/job-offers');
      setOffers(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette offre ?')) {
      try {
        await api.delete(`/job-offers/${id}`);
        toast.success('Offre supprimée');
        fetchMyOffers();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mes offres publiées</h1>
        <Link to="/post-offer" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Publier une offre
        </Link>
      </div>

      {offers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          <div className="text-5xl mb-4">📋</div>
          <p>Vous n'avez pas encore publié d'offres.</p>
          <Link to="/post-offer" className="text-blue-600 hover:underline mt-2 inline-block">
            Publier ma première offre →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map(offer => (
            <div key={offer._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{offer.title}</h3>
                  <p className="text-gray-600">{offer.company}</p>
                  {offer.location && <p className="text-sm text-gray-500">📍 {offer.location}</p>}
                  {offer.salary && <p className="text-sm text-gray-500">💰 {offer.salary}</p>}
                  <p className="text-gray-700 mt-2">{offer.description.substring(0, 200)}...</p>
                  <p className="text-xs text-gray-400 mt-2">
                    Publiée le: {new Date(offer.addedAt).toLocaleDateString()}
                  </p>
                  
                  {/* Nombre de candidats */}
                  {offer.applicants && offer.applicants.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-green-600">
                        📥 {offer.applicants.length} candidat(s) postulé(s)
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex space-x-2 ml-4">
                  <Link 
                    to={`/edit-offer/${offer._id}`} 
                    className="text-blue-600 hover:text-blue-800"
                  >
                    ✏️
                  </Link>
                  <button
                    onClick={() => handleDelete(offer._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}