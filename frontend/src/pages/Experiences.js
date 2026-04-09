import React, { useState, useEffect } from 'react';
import api from '../services/api';  // ← Utiliser api au lieu de axios
import toast from 'react-hot-toast';

export default function Experiences() {
  const [experiences, setExperiences] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    position: '',
    company: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
    skills: ''
  });

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      const response = await api.get('/experiences');  // ← api au lieu de axios
      setExperiences(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim())
      };
      
      if (editing) {
        await api.put(`/experiences/${editing}`, data);
        toast.success('Expérience modifiée');
      } else {
        await api.post('/experiences', data);
        toast.success('Expérience ajoutée');
      }
      
      resetForm();
      fetchExperiences();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette expérience ?')) {
      try {
        await api.delete(`/experiences/${id}`);
        toast.success('Expérience supprimée');
        fetchExperiences();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (exp) => {
    setEditing(exp._id);
    setFormData({
      position: exp.position,
      company: exp.company,
      startDate: exp.startDate.split('T')[0],
      endDate: exp.endDate ? exp.endDate.split('T')[0] : '',
      current: exp.current,
      description: exp.description,
      skills: exp.skills.join(', ')
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      position: '',
      company: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      skills: ''
    });
    setEditing(null);
    setShowForm(false);
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Expériences Professionnelles</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Annuler' : '+ Ajouter une expérience'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Poste occupé *"
                className="input-field"
                value={formData.position}
                onChange={e => setFormData({...formData, position: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Entreprise *"
                className="input-field"
                value={formData.company}
                onChange={e => setFormData({...formData, company: e.target.value})}
                required
              />
              <input
                type="date"
                placeholder="Date début"
                className="input-field"
                value={formData.startDate}
                onChange={e => setFormData({...formData, startDate: e.target.value})}
                required
              />
              <input
                type="date"
                placeholder="Date fin"
                className="input-field"
                value={formData.endDate}
                onChange={e => setFormData({...formData, endDate: e.target.value})}
                disabled={formData.current}
              />
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.current}
                  onChange={e => setFormData({...formData, current: e.target.checked, endDate: ''})}
                />
                <span>Poste actuel</span>
              </label>
            </div>
            
            <textarea
              placeholder="Description des missions *"
              className="input-field"
              rows="4"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              required
            />
            
            <input
              type="text"
              placeholder="Compétences (séparées par des virgules)"
              className="input-field"
              value={formData.skills}
              onChange={e => setFormData({...formData, skills: e.target.value})}
            />
          </div>
          
          <div className="mt-4 flex justify-end space-x-2">
            <button type="button" onClick={resetForm} className="btn-secondary">Annuler</button>
            <button type="submit" className="btn-primary">
              {editing ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {experiences.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Aucune expérience. Cliquez sur "Ajouter" pour commencer.
          </div>
        ) : (
          experiences.map(exp => (
            <div key={exp._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{exp.position}</h3>
                  <p className="text-gray-600">{exp.company}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(exp.startDate).toLocaleDateString()} - {exp.current ? 'Présent' : new Date(exp.endDate).toLocaleDateString()}
                  </p>
                  <p className="text-gray-700 mt-2">{exp.description}</p>
                  {exp.skills.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {exp.skills.map(skill => (
                        <span key={skill} className="bg-gray-100 px-2 py-1 rounded text-xs">{skill}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(exp)} className="text-blue-600">✏️</button>
                  <button onClick={() => handleDelete(exp._id)} className="text-red-600">🗑️</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}