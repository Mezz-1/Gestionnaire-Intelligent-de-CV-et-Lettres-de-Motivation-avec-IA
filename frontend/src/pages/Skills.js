import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    level: 'Intermédiaire',
    category: ''
  });

  const levels = ['Débutant', 'Intermédiaire', 'Avancé', 'Expert'];
  const categories = ['Technique', 'Langue', 'Soft Skill', 'Autre'];

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await api.get('/skills');
      setSkills(response.data);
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
        await api.put(`/skills/${editing}`, formData);
        toast.success('Compétence modifiée');
      } else {
        await api.post('/skills', formData);
        toast.success('Compétence ajoutée');
      }
      resetForm();
      fetchSkills();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette compétence ?')) {
      try {
        await api.delete(`/skills/${id}`);
        toast.success('Compétence supprimée');
        fetchSkills();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (skill) => {
    setEditing(skill._id);
    setFormData({
      name: skill.name,
      level: skill.level,
      category: skill.category || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ name: '', level: 'Intermédiaire', category: '' });
    setEditing(null);
    setShowForm(false);
  };

  const getLevelColor = (level) => {
    const colors = {
      'Débutant': 'bg-gray-100 text-gray-700',
      'Intermédiaire': 'bg-blue-100 text-blue-700',
      'Avancé': 'bg-green-100 text-green-700',
      'Expert': 'bg-purple-100 text-purple-700'
    };
    return colors[level] || 'bg-gray-100';
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Compétences</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Annuler' : '+ Ajouter une compétence'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Nom de la compétence *"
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
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
            
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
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
        {skills.length === 0 ? (
          <div className="col-span-2 bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Aucune compétence. Cliquez sur "Ajouter" pour commencer.
          </div>
        ) : (
          skills.map(skill => (
            <div key={skill._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{skill.name}</h3>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium mt-1 ${getLevelColor(skill.level)}`}>
                    {skill.level}
                  </span>
                  {skill.category && (
                    <p className="text-xs text-gray-500 mt-1">Catégorie: {skill.category}</p>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(skill)} className="text-blue-600 hover:text-blue-800">✏️</button>
                  <button onClick={() => handleDelete(skill._id)} className="text-red-600 hover:text-red-800">🗑️</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}