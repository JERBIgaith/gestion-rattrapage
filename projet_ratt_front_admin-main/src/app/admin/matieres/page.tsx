'use client';

import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiBook, FiPlus } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

type Matiere = {
  id: number;
  nom: string;
};

export default function GestionMatieres() {
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [nom, setNom] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editNom, setEditNom] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/matieres');
        if (res.ok) setMatieres(await res.json());
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;
    
    try {
      const res = await fetch('/api/matieres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom }),
      });
      if (res.ok) {
        const newMatiere = await res.json();
        setMatieres([...matieres, newMatiere]);
        setNom('');
        showMessage('success', 'Matière ajoutée avec succès !');
      } else {
        showMessage('error', 'Erreur lors de l\'ajout de la matière.');
      }
    } catch (error) {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleUpdate = async () => {
    if (!editNom.trim() || editId === null) return;
    
    try {
      const res = await fetch(`/api/matieres/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: editNom }),
      });
      if (res.ok) {
        setMatieres(matieres.map(m => m.id === editId ? { ...m, nom: editNom } : m));
        setEditId(null);
        showMessage('success', 'Matière modifiée avec succès !');
      } else {
        showMessage('error', 'Erreur lors de la modification.');
      }
    } catch (error) {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette matière ?')) return;
    
    try {
      const res = await fetch(`/api/matieres/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMatieres(matieres.filter(m => m.id !== id));
        showMessage('success', 'Matière supprimée avec succès !');
      } else {
        showMessage('error', 'Erreur lors de la suppression.');
      }
    } catch (error) {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* En-tête */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-xl">
          <FiBook className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Matières</h1>
          <p className="text-gray-600">Ajoutez et gérez les matières de l'institut</p>
        </div>
      </div>

      {/* Message de notification */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl mb-6 border ${
              message.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              <span className="font-medium">{message.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Formulaire d'ajout */}
      <motion.form 
        onSubmit={handleAdd}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8"
      >
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nouvelle matière
            </label>
            <div className="relative">
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex: Mathématiques, Physique, Informatique..."
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 text-gray-900"
                required
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200"
                title="Ajouter la matière"
              >
                <FiPlus className="text-lg" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.form>

      {/* Liste des matières */}
      <div className="space-y-3">
        <AnimatePresence>
          {matieres.map((matiere, index) => (
            <motion.div
              key={matiere.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                {editId === matiere.id ? (
                  <div className="flex-1 flex gap-3 items-center">
                    <input
                      type="text"
                      value={editNom}
                      onChange={(e) => setEditNom(e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-gray-900"
                      autoFocus
                    />
                    <motion.button
                      onClick={handleUpdate}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors duration-200"
                      title="Valider la modification"
                    >
                      <FiCheck className="text-lg" />
                    </motion.button>
                    <motion.button
                      onClick={() => setEditId(null)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl transition-colors duration-200"
                      title="Annuler"
                    >
                      <FiTrash2 className="text-lg" />
                    </motion.button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FiBook className="text-blue-600" />
                      </div>
                      <span className="text-lg font-medium text-gray-900">{matiere.nom}</span>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => { setEditId(matiere.id); setEditNom(matiere.nom); }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors duration-200"
                        title="Modifier la matière"
                      >
                        <FiEdit2 className="text-lg" />
                      </motion.button>
                      <motion.button
                        onClick={() => handleDelete(matiere.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors duration-200"
                        title="Supprimer la matière"
                      >
                        <FiTrash2 className="text-lg" />
                      </motion.button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* État vide */}
        {matieres.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiBook className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune matière</h3>
            <p className="text-gray-500">Commencez par ajouter votre première matière</p>
          </motion.div>
        )}
      </div>

      {/* Statistiques */}
      {matieres.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-6 px-6 py-3 bg-gray-50 rounded-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{matieres.length}</div>
              <div className="text-sm text-gray-600">Matière(s)</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}