import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents');
      setDocuments(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce document ?')) {
      try {
        await api.delete(`/documents/${id}`);
        toast.success('Document supprimé');
        if (selectedDoc?._id === id) setSelectedDoc(null);
        fetchDocuments();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copié dans le presse-papier');
  };

  const getTypeIcon = (type) => {
    const icons = { 'CV': '📄', 'LM': '✉️', 'EMAIL': '📧' };
    return icons[type] || '📄';
  };

  const getTypeLabel = (type) => {
    const labels = { 'CV': 'Curriculum Vitae', 'LM': 'Lettre de Motivation', 'EMAIL': 'Email de Candidature' };
    return labels[type] || type;
  };

  if (loading) return <div className="text-center py-8">Chargement...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Mes Documents Générés</h1>
      
      {documents.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          <div className="text-5xl mb-4">📄</div>
          <p>Aucun document généré.</p>
          <p className="text-sm mt-2">Allez dans l'onglet "IA" pour générer des documents.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3">
            <h2 className="font-semibold text-gray-700 mb-3">Documents récents</h2>
            {documents.map(doc => (
              <div
                key={doc._id}
                className={`bg-white rounded-lg shadow p-3 cursor-pointer hover:shadow-md transition-all ${
                  selectedDoc?._id === doc._id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedDoc(doc)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getTypeIcon(doc.type)}</span>
                    <div>
                      <p className="font-medium">{getTypeLabel(doc.type)}</p>
                      <p className="text-xs text-gray-500">{new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(doc._id); }}
                    className="text-red-500 hover:text-red-700"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="lg:col-span-2">
            {selectedDoc ? (
              <div className="bg-white rounded-lg shadow">
                <div className="border-b p-4 flex justify-between items-center">
                  <div>
                    <h2 className="font-semibold text-lg">{getTypeLabel(selectedDoc.type)}</h2>
                    {selectedDoc.jobOfferId && (
                      <p className="text-sm text-gray-500">
                        Pour: {selectedDoc.jobOfferId.title} - {selectedDoc.jobOfferId.company}
                      </p>
                    )}
                    <p className="text-xs text-gray-400">
                      Généré le {new Date(selectedDoc.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(selectedDoc.content)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm"
                  >
                    📋 Copier
                  </button>
                </div>
                <div className="p-6">
                  <pre className="whitespace-pre-wrap font-sans text-gray-700">
                    {selectedDoc.content}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                <div className="text-5xl mb-4">📄</div>
                <p>Sélectionnez un document pour l'afficher</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}