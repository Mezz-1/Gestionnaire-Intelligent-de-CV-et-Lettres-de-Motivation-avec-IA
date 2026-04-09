import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Languages() {
  const [languages, setLanguages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    level: 'B1'
  });

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Natif'];

  useEffect(() => {
    fetchLanguages();
  }, []);

  const fetchLanguages = async () => {
    try {
      const response = await api.get('/languages');
      setLanguages(response.data);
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
        await api.put(`/languages/${editing}`, formData);
        toast.success('Langue modifiée');
      } else {
        await api.post('/languages', formData);
        toast.success('Langue ajoutée');
      }
      resetForm();
      fetchLanguages();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette langue ?')) {
      try {
        await api.delete(`/languages/${id}`);
        toast.success('Langue supprimée');
        fetchLanguages();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (lang) => {
    setEditing(lang._id);
    setFormData({
      name: lang.name,
      level: lang.level
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ name: '', level: 'B1' });
    setEditing(null);
    setShowForm(false);
  };

  const getLevelLabel = (level) => {
    const labels = {
      'A1': 'Débutant',
      'A2': 'Élémentaire',
      'B1': 'Intermédiaire',
      'B2': 'Intermédiaire supérieur',
      'C1': 'Avancé',
      'C2': 'Courant',
      'Natif': 'Natif'
    };
    return labels[level] || level;
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Langues</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Annuler' : '+ Ajouter une langue'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Langue *"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
            
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.level}
              onChange={e => setFormData({...formData, level: e.target.value})}
            >
              {levels.map(level => (
                <option key={level} value={level}>
                  {level} - {getLevelLabel(level)}
                </option>
              ))}
            </select>
          </div>
          
          <div className="mt-4 flex justify-end space-x-2">
            <button type="button" onClick={resetForm} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">Annuler</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              {editing ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {languages.length === 0 ? (
          <div className="col-span-2 bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Aucune langue. Cliquez sur "Ajouter" pour commencer.
          </div>
        ) : (
          languages.map(lang => (
            <div key={lang._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{lang.name}</h3>
                  <div className="mt-2">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">
                      {lang.level} - {getLevelLabel(lang.level)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(lang)} className="text-blue-600 hover:text-blue-800">✏️</button>
                  <button onClick={() => handleDelete(lang._id)} className="text-red-600 hover:text-red-800">🗑️</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}