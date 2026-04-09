import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

// Configuration PDF.js - Version qui fonctionne
const getPdfJs = async () => {
  const pdfjs = await import('pdfjs-dist');
  // Utiliser le worker local depuis node_modules
  pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;
  return pdfjs;
};

export default function ImportCV() {
  const [file, setFile] = useState(null);
  const [manualText, setManualText] = useState('');
  const [importMethod, setImportMethod] = useState('file');
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const navigate = useNavigate();

  // Extraire le texte d'un PDF
  const extractTextFromPDF = async (file) => {
    try {
      setExtracting(true);
      const pdfjs = await getPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      return fullText;
    } catch (error) {
      console.error('PDF extraction error:', error);
      return null;
    } finally {
      setExtracting(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    setImportResult(null);
    setExtractedText('');
    
    // Si c'est un PDF, extraire le texte immédiatement
    if (selectedFile.type === 'application/pdf') {
      toast.loading('Extraction du texte du PDF...', { id: 'pdf-extract' });
      
      const text = await extractTextFromPDF(selectedFile);
      
      if (text && text.length > 50) {
        setExtractedText(text);
        toast.success(`Texte extrait (${text.length} caractères)`, { id: 'pdf-extract' });
      } else {
        toast.error('Impossible d\'extraire le texte. Utilisez l\'option "Coller manuellement".', { id: 'pdf-extract' });
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    maxSize: 5242880
  });

  const handleImport = async () => {
    setLoading(true);
    
    try {
      let response;
      
      if (importMethod === 'file') {
        if (!file) {
          toast.error('Veuillez sélectionner un fichier');
          setLoading(false);
          return;
        }
        
        // Pour les PDF, envoyer le texte extrait directement
        if (file.type === 'application/pdf') {
          if (!extractedText || extractedText.length < 50) {
            toast.error('Impossible d\'extraire le texte du PDF. Utilisez l\'option "Coller manuellement".');
            setLoading(false);
            return;
          }
          
          response = await api.post('/cv-import/import-manual', {
            cvText: extractedText
          });
        } else {
          // Pour DOCX et TXT, envoyer le fichier
          const formData = new FormData();
          formData.append('cvFile', file);
          
          response = await api.post('/cv-import/import-cv', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      } else {
        if (!manualText || manualText.length < 50) {
          toast.error('Veuillez entrer au moins 50 caractères');
          setLoading(false);
          return;
        }
        
        response = await api.post('/cv-import/import-manual', {
          cvText: manualText
        });
      }
      
      setImportResult(response.data.data);
      toast.success(response.data.message);
      
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
      
    } catch (error) {
      console.error('Import error:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'import');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Importer mon CV</h1>
      <p className="text-gray-600 mb-6">
        Importez votre CV pour analyser et extraire automatiquement vos informations
      </p>

      {/* Choix de la méthode */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setImportMethod('file')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            importMethod === 'file' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          📁 Importer un fichier
        </button>
        <button
          onClick={() => setImportMethod('manual')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            importMethod === 'manual' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          ✏️ Coller manuellement
        </button>
      </div>

      {/* Import par fichier */}
      {importMethod === 'file' && (
        <>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            <input {...getInputProps()} />
            <div className="text-5xl mb-4">📄</div>
            {isDragActive ? (
              <p className="text-blue-600">Déposez votre CV ici...</p>
            ) : (
              <div>
                <p className="text-gray-600">Glissez-déposez votre CV ici, ou cliquez pour sélectionner</p>
                <p className="text-sm text-gray-400 mt-2">Formats acceptés: PDF, DOCX, TXT (max 5MB)</p>
              </div>
            )}
          </div>

          {file && (
            <div className="mt-4 bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">
                    {file.name.endsWith('.pdf') ? '📕' : file.name.endsWith('.docx') ? '📘' : '📄'}
                  </span>
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <button onClick={() => setFile(null)} className="text-red-500 hover:text-red-700">
                  Supprimer
                </button>
              </div>
              
              {/* Statut d'extraction */}
              {file.type === 'application/pdf' && extracting && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <p className="text-sm text-blue-700">Extraction du texte en cours...</p>
                  </div>
                </div>
              )}
              
              {file.type === 'application/pdf' && extractedText && (
                <div className="mt-3 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700 font-medium">✓ Texte extrait avec succès</p>
                  <p className="text-xs text-green-600 mt-1">{extractedText.length} caractères</p>
                </div>
              )}
              
              {file.type === 'application/pdf' && !extractedText && !extracting && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-700">⚠️ En attente d'extraction...</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Import manuel */}
      {importMethod === 'manual' && (
        <div className="bg-white rounded-lg shadow p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Collez le contenu de votre CV ici
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            rows={15}
            placeholder="Copiez et collez le texte de votre CV ici...
            
Exemple:
Jean Dupont
jean.dupont@email.com
06 12 34 56 78

EXPÉRIENCES PROFESSIONNELLES
Développeur Full Stack - Tech Company (2022 - Présent)
Développement d'applications web avec React et Node.js...

FORMATIONS
Master Informatique - Université Paris (2019 - 2021)

COMPÉTENCES
JavaScript, React, Node.js, MongoDB, Git"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
          />
          <p className="text-sm text-gray-500 mt-2">
            {manualText.length} caractères
          </p>
        </div>
      )}

      {/* Bouton d'import */}
      <button
        onClick={handleImport}
        disabled={loading || extracting}
        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Analyse en cours...
          </span>
        ) : (
          'Analyser et importer mon CV'
        )}
      </button>

      {/* Résultats */}
      {importResult && (
        <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-green-800 mb-4">✅ Import réussi !</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-white rounded p-3 text-center">
              <p className="text-sm text-gray-500">Compétences</p>
              <p className="text-xl font-bold">{importResult.skillsCount}</p>
            </div>
            <div className="bg-white rounded p-3 text-center">
              <p className="text-sm text-gray-500">Expériences</p>
              <p className="text-xl font-bold">{importResult.experiencesCount}</p>
            </div>
            <div className="bg-white rounded p-3 text-center">
              <p className="text-sm text-gray-500">Formations</p>
              <p className="text-xl font-bold">{importResult.educationsCount}</p>
            </div>
            <div className="bg-white rounded p-3 text-center">
              <p className="text-sm text-gray-500">Langues</p>
              <p className="text-xl font-bold">{importResult.languagesCount || 0}</p>
            </div>
          </div>
          <p className="text-sm text-green-700">Redirection vers votre profil...</p>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 bg-blue-50 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">📌 Conseils :</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Pour les PDF, l'extraction se fait automatiquement dans votre navigateur</li>
          <li>• Si l'extraction échoue, utilisez l'option "Coller manuellement"</li>
          <li>• Les CV avec mise en page complexe peuvent être difficiles à analyser</li>
          <li>• Après l'import, vérifiez et complétez vos informations dans chaque section</li>
        </ul>
      </div>
    </div>
  );
}