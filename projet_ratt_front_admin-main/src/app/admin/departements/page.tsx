'use client';

import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiPlus, FiLayers } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

type Departement = {
  id: number;
  nom: string;
};

export default function GestionDepartements() {
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [nom, setNom] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editNom, setEditNom] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/departements');
        if (res.ok) setDepartements(await res.json());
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
      const res = await fetch('/api/departements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom }),
      });
      if (res.ok) {
        const newDep = await res.json();
        setDepartements([...departements, newDep]);
        setNom('');
        showMessage('success', 'Département ajouté avec succès !');
      } else {
        showMessage('error', 'Erreur lors de l\'ajout du département.');
      }
    } catch (error) {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleUpdate = async () => {
    if (!editNom.trim() || editId === null) return;
    
    try {
      const res = await fetch(`/api/departements/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: editNom }),
      });
      if (res.ok) {
        setDepartements(departements.map(d => d.id === editId ? { ...d, nom: editNom } : d));
        setEditId(null);
        showMessage('success', 'Département modifié avec succès !');
      } else {
        showMessage('error', 'Erreur lors de la modification.');
      }
    } catch (error) {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce département ?')) return;
    
    try {
      const res = await fetch(`/api/departements/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDepartements(departements.filter(d => d.id !== id));
        showMessage('success', 'Département supprimé avec succès !');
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
          <FiLayers className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Départements</h1>
          <p className="text-gray-600">Ajoutez et gérez les départements de l'institut</p>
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
              Nouveau département
            </label>
            <div className="relative">
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex: Informatique, Mathématiques, Physique..."
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 text-gray-900"
                required
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200"
                title="Ajouter le département"
              >
                <FiPlus className="text-lg" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.form>

      {/* Liste des départements */}
      <div className="space-y-3">
        <AnimatePresence>
          {departements.map((departement, index) => (
            <motion.div
              key={departement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                {editId === departement.id ? (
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
                        <FiLayers className="text-blue-600" />
                      </div>
                      <span className="text-lg font-medium text-gray-900">{departement.nom}</span>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => { setEditId(departement.id); setEditNom(departement.nom); }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors duration-200"
                        title="Modifier le département"
                      >
                        <FiEdit2 className="text-lg" />
                      </motion.button>
                      <motion.button
                        onClick={() => handleDelete(departement.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors duration-200"
                        title="Supprimer le département"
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
        {departements.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiLayers className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun département</h3>
            <p className="text-gray-500">Commencez par ajouter votre premier département</p>
          </motion.div>
        )}
      </div>

      {/* Statistiques */}
      {departements.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-6 px-6 py-3 bg-gray-50 rounded-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{departements.length}</div>
              <div className="text-sm text-gray-600">Département(s)</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}