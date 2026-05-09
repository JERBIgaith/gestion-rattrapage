'use client';

import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiPlus, FiX, FiUsers } from 'react-icons/fi';
import { MdClass } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

type Classe = {
  id: number;
  nom: string;
  capacite: number;
};

type ClasseWithCount = Classe & { etudiantsCount: number };

export default function GestionClasses() {
  const [classes, setClasses] = useState<ClasseWithCount[]>([]);
  const [nom, setNom] = useState('');
  const [capacite, setCapacite] = useState<number>(30);
  const [editId, setEditId] = useState<number | null>(null);
  const [editNom, setEditNom] = useState('');
  const [editCapacite, setEditCapacite] = useState<number>(30);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadClasses = async () => {
    try {
      const [classesRes, usersRes] = await Promise.all([
        fetch('/api/classes'),
        fetch('/api/users'),
      ]);
      if (classesRes.ok && usersRes.ok) {
        const classesData: Classe[] = await classesRes.json();
        const users: { elementClasse?: string | null }[] = await usersRes.json();
        const withCount: ClasseWithCount[] = classesData.map((c) => ({
          ...c,
          // fallback to 30 if backend doesn't return capacite yet
          capacite: c.capacite ?? 30,
          etudiantsCount: users.filter((u) => u.elementClasse === c.nom).length,
        }));
        setClasses(withCount);
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;

    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, capacite }),
      });
      if (res.ok) {
        setNom('');
        setCapacite(30);
        showMessage('success', 'Classe ajoutée avec succès !');
        loadClasses();
      } else {
        const err = await res.text();
        showMessage('error', err || "Erreur lors de l'ajout.");
      }
    } catch {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleUpdate = async () => {
    if (!editNom.trim() || editId === null) return;

    try {
      const res = await fetch(`/api/classes/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: editNom, capacite: editCapacite }),
      });
      if (res.ok) {
        setEditId(null);
        showMessage('success', 'Classe modifiée avec succès !');
        loadClasses();
      } else {
        showMessage('error', 'Erreur lors de la modification.');
      }
    } catch {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette classe ?')) return;

    try {
      const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setClasses(classes.filter((c) => c.id !== id));
        showMessage('success', 'Classe supprimée avec succès !');
      } else {
        showMessage('error', 'Erreur lors de la suppression.');
      }
    } catch {
      showMessage('error', 'Erreur de connexion.');
    }
  };

  const getStatus = (c: ClasseWithCount) => {
    const pct = c.etudiantsCount / c.capacite;
    if (pct >= 1) return { label: 'Complet', cls: 'bg-red-100 text-red-600' };
    if (pct >= 0.8) return { label: 'Presque plein', cls: 'bg-orange-100 text-orange-600' };
    return null;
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
          <MdClass className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Classes</h1>
          <p className="text-gray-600">Ajoutez et gérez les classes de l'institut</p>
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
              <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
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
        <h2 className="text-base font-semibold text-gray-700 mb-4">Nouvelle classe</h2>
        <div className="flex gap-4 items-end">
          {/* Nom */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex: L1, L2, M1..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50 text-gray-900"
              required
            />
          </div>

          {/* Capacité */}
          <div className="w-40">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Capacité
            </label>
            <input
              type="number"
              min={1}
              value={capacite}
              onChange={(e) => setCapacite(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50 text-gray-900"
              required
            />
          </div>

          {/* Bouton */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
            title="Ajouter la classe"
          >
            <FiPlus className="text-xl" />
          </motion.button>
        </div>
      </motion.form>

      {/* Liste des classes */}
      <div className="space-y-3">
        <AnimatePresence>
          {classes.map((classe, index) => {
            const status = getStatus(classe);
            const fillPct = Math.min((classe.etudiantsCount / classe.capacite) * 100, 100);

            return (
              <motion.div
                key={classe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all"
              >
                {editId === classe.id ? (
                  /* ── Edit mode ── */
                  <div className="flex flex-wrap gap-3 items-center">
                    <input
                      type="text"
                      value={editNom}
                      onChange={(e) => setEditNom(e.target.value)}
                      className="flex-1 min-w-0 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                      autoFocus
                      placeholder="Nom de la classe"
                    />
                    <div className="flex items-center gap-2">
                      <FiUsers className="text-gray-400" />
                      <input
                        type="number"
                        min={1}
                        value={editCapacite}
                        onChange={(e) => setEditCapacite(Number(e.target.value))}
                        className="w-24 px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                        placeholder="Capacité"
                      />
                    </div>
                    <motion.button
                      onClick={handleUpdate}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl"
                      title="Valider"
                    >
                      <FiCheck className="text-lg" />
                    </motion.button>
                    <motion.button
                      onClick={() => setEditId(null)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-3 bg-gray-400 hover:bg-gray-500 text-white rounded-xl"
                      title="Annuler"
                    >
                      <FiX className="text-lg" />
                    </motion.button>
                  </div>
                ) : (
                  /* ── View mode ── */
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                        <MdClass className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg font-medium text-gray-900">{classe.nom}</span>
                          {status && (
                            <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${status.cls}`}>
                              {status.label}
                            </span>
                          )}
                        </div>
                        {/* Progress bar */}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                fillPct >= 100
                                  ? 'bg-red-500'
                                  : fillPct >= 80
                                  ? 'bg-orange-400'
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {classe.etudiantsCount} / {classe.capacite}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <motion.button
                        onClick={() => {
                          setEditId(classe.id);
                          setEditNom(classe.nom);
                          setEditCapacite(classe.capacite);
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
                        title="Modifier"
                      >
                        <FiEdit2 className="text-lg" />
                      </motion.button>
                      <motion.button
                        onClick={() => handleDelete(classe.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl"
                        title="Supprimer"
                      >
                        <FiTrash2 className="text-lg" />
                      </motion.button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {classes.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MdClass className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune classe</h3>
            <p className="text-gray-500">Commencez par ajouter votre première classe</p>
          </motion.div>
        )}
      </div>

      {/* Statistiques */}
      {classes.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-8 px-8 py-4 bg-gray-50 rounded-xl border border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{classes.length}</div>
              <div className="text-sm text-gray-600">Classe(s)</div>
            </div>
            <div className="w-px h-8 bg-gray-300" />
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {classes.filter((c) => c.etudiantsCount < c.capacite).length}
              </div>
              <div className="text-sm text-gray-600">Disponible(s)</div>
            </div>
            <div className="w-px h-8 bg-gray-300" />
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {classes.filter((c) => c.etudiantsCount >= c.capacite).length}
              </div>
              <div className="text-sm text-gray-600">Complète(s)</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
