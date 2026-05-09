'use client';

import { useState, useEffect } from 'react';
import { FiUsers, FiUser, FiBook, FiCheck, FiAlertCircle, FiRefreshCw, FiArrowRight } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

type User = {
  id: number;
  email: string | null;
  nom: string | null;
  prenom: string | null;
  role: string;
  statut: string;
  elementClasse: string | null;
};

type Classe = {
  id: number;
  nom: string;
};

type ClasseWithCount = Classe & { etudiantsCount: number };

export default function AttributionClasse() {
  const [tab, setTab] = useState<'attribuer' | 'reassigner'>('attribuer');

  // --- Attribuer state ---
  const [etudiants, setEtudiants] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClasseWithCount[]>([]);
  const [selectedEtudiantId, setSelectedEtudiantId] = useState<number | null>(null);
  const [selectedClasseId, setSelectedClasseId] = useState<number | null>(null);

  // --- Reassigner state ---
  const [allEtudiants, setAllEtudiants] = useState<User[]>([]);
  const [reEtudiantId, setReEtudiantId] = useState<number | null>(null);
  const [reClasseId, setReClasseId] = useState<number | null>(null);

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadAll = async () => {
    try {
      const [usersRes, classesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/classes'),
      ]);
      if (usersRes.ok && classesRes.ok) {
        const allUsers: User[] = await usersRes.json();
        const classesData: Classe[] = await classesRes.json();

        // sans classe
        setEtudiants(allUsers.filter(u => u.role === 'ETUDIANT' && u.statut === 'ACTIF' && !u.elementClasse));
        // tous les étudiants actifs
        setAllEtudiants(allUsers.filter(u => u.role === 'ETUDIANT' && u.statut === 'ACTIF'));

        const withCount: ClasseWithCount[] = classesData.map(c => ({
          ...c,
          etudiantsCount: allUsers.filter(u => u.elementClasse === c.nom).length,
        }));
        setClasses(withCount);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleAttribuer = async () => {
    if (!selectedEtudiantId || !selectedClasseId) {
      showMessage('error', 'Veuillez sélectionner un étudiant et une classe.');
      return;
    }
    try {
      const res = await fetch(`/api/users/${selectedEtudiantId}/assigner-classe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classeId: selectedClasseId }),
      });
      if (res.ok) {
        showMessage('success', 'Classe attribuée avec succès !');
        setSelectedEtudiantId(null);
        setSelectedClasseId(null);
        loadAll();
      } else {
        showMessage('error', await res.text() || 'Erreur lors de l\'attribution.');
      }
    } catch {
      showMessage('error', 'Impossible de contacter le serveur.');
    }
  };

  const handleReassigner = async () => {
    if (!reEtudiantId || !reClasseId) {
      showMessage('error', 'Veuillez sélectionner un étudiant et une nouvelle classe.');
      return;
    }
    const etudiant = allEtudiants.find(e => e.id === reEtudiantId);
    const classe = classes.find(c => c.id === reClasseId);
    if (etudiant?.elementClasse === classe?.nom) {
      showMessage('error', 'L\'étudiant est déjà dans cette classe.');
      return;
    }
    try {
      const res = await fetch(`/api/users/${reEtudiantId}/assigner-classe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classeId: reClasseId }),
      });
      if (res.ok) {
        showMessage('success', 'Classe réassignée avec succès !');
        setReEtudiantId(null);
        setReClasseId(null);
        loadAll();
      } else {
        showMessage('error', await res.text() || 'Erreur lors de la réassignation.');
      }
    } catch {
      showMessage('error', 'Impossible de contacter le serveur.');
    }
  };

  const isClasseSaturee = (classe: ClasseWithCount) => classe.etudiantsCount >= 15;

  const getClasseStatus = (classe: ClasseWithCount) => {
    if (classe.etudiantsCount >= 15) return { color: 'text-red-600 bg-red-50 border-red-200', text: 'Complet' };
    if (classe.etudiantsCount >= 12) return { color: 'text-orange-600 bg-orange-50 border-orange-200', text: 'Presque plein' };
    return { color: 'text-green-600 bg-green-50 border-green-200', text: 'Disponible' };
  };

  const selectedEtudiant = etudiants.find(e => e.id === selectedEtudiantId);
  const selectedClasse   = classes.find(c => c.id === selectedClasseId);
  const reEtudiant       = allEtudiants.find(e => e.id === reEtudiantId);
  const reClasse         = classes.find(c => c.id === reClasseId);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-xl">
          <FiUsers className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attribution des Classes</h1>
          <p className="text-gray-600">Assignez ou réassignez les étudiants aux classes</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setTab('attribuer')}
          className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all ${
            tab === 'attribuer' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiUser className="inline mr-2" />
          Attribuer une classe
        </button>
        <button
          onClick={() => setTab('reassigner')}
          className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all ${
            tab === 'reassigner' ? 'bg-white text-orange-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiRefreshCw className="inline mr-2" />
          Changer de classe
        </button>
      </div>

      {/* Notification */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl mb-6 border ${
              message.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="font-medium">{message.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== TAB: ATTRIBUER ===== */}
      {tab === 'attribuer' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8"
        >
          <h2 className="text-xl font-semibold mb-6 text-gray-900 flex items-center gap-2">
            <FiUser className="text-blue-600" />
            Attribution d'une classe
            <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">{etudiants.length} sans classe</span>
          </h2>

          {etudiants.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FiCheck className="w-10 h-10 mx-auto mb-2 text-green-500" />
              <p className="font-medium">Tous les étudiants ont une classe assignée.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Étudiant */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant sans classe</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                    value={selectedEtudiantId || ''}
                    onChange={e => setSelectedEtudiantId(Number(e.target.value) || null)}
                  >
                    <option value="">Choisir un étudiant</option>
                    {etudiants.map(e => (
                      <option key={e.id} value={e.id}>{e.prenom} {e.nom} ({e.email})</option>
                    ))}
                  </select>
                  {selectedEtudiant && (
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800 font-medium">{selectedEtudiant.prenom} {selectedEtudiant.nom}</p>
                      <p className="text-xs text-blue-600">{selectedEtudiant.email}</p>
                    </div>
                  )}
                </div>

                {/* Classe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Classe disponible</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                    value={selectedClasseId || ''}
                    onChange={e => setSelectedClasseId(Number(e.target.value) || null)}
                  >
                    <option value="">Choisir une classe</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id} disabled={isClasseSaturee(c)}>
                        {c.nom} ({c.etudiantsCount}/15 étudiants){isClasseSaturee(c) ? ' — Complet' : ''}
                      </option>
                    ))}
                  </select>
                  {selectedClasse && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200 flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">{selectedClasse.nom}</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getClasseStatus(selectedClasse).color}`}>
                        {selectedClasse.etudiantsCount}/15
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <motion.button
                onClick={handleAttribuer}
                disabled={!selectedEtudiantId || !selectedClasseId}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold flex items-center gap-2"
              >
                <FiCheck /> Attribuer la classe
              </motion.button>
            </>
          )}
        </motion.div>
      )}

      {/* ===== TAB: REASSIGNER ===== */}
      {tab === 'reassigner' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-orange-200 mb-8"
        >
          <h2 className="text-xl font-semibold mb-2 text-gray-900 flex items-center gap-2">
            <FiRefreshCw className="text-orange-600" />
            Changer un étudiant de classe
          </h2>
          <p className="text-sm text-gray-500 mb-6">Sélectionnez un étudiant déjà assigné et choisissez sa nouvelle classe.</p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Étudiant avec classe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant</label>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 bg-gray-50 text-gray-900"
                value={reEtudiantId || ''}
                onChange={e => { setReEtudiantId(Number(e.target.value) || null); setReClasseId(null); }}
              >
                <option value="">Choisir un étudiant</option>
                {allEtudiants.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.prenom} {e.nom} — {e.elementClasse ? `Classe: ${e.elementClasse}` : 'Sans classe'}
                  </option>
                ))}
              </select>
              {reEtudiant && (
                <div className="mt-2 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-sm text-orange-800 font-medium">{reEtudiant.prenom} {reEtudiant.nom}</p>
                  <p className="text-xs text-orange-600">
                    Classe actuelle : <strong>{reEtudiant.elementClasse || 'Aucune'}</strong>
                  </p>
                </div>
              )}
            </div>

            {/* Nouvelle classe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nouvelle classe</label>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 bg-gray-50 text-gray-900"
                value={reClasseId || ''}
                onChange={e => setReClasseId(Number(e.target.value) || null)}
              >
                <option value="">Choisir une classe</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id} disabled={isClasseSaturee(c) && reEtudiant?.elementClasse !== c.nom}>
                    {c.nom} ({c.etudiantsCount}/15){isClasseSaturee(c) ? ' — Complet' : ''}
                  </option>
                ))}
              </select>
              {reClasse && (
                <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200 flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{reClasse.nom}</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getClasseStatus(reClasse).color}`}>
                    {reClasse.etudiantsCount}/15
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Preview arrow */}
          {reEtudiant && reClasse && (
            <div className="flex items-center gap-3 mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl text-sm">
              <span className="font-medium text-gray-700">{reEtudiant.prenom} {reEtudiant.nom}</span>
              <span className="px-2 py-1 bg-gray-200 text-gray-700 rounded-lg">{reEtudiant.elementClasse || 'Sans classe'}</span>
              <FiArrowRight className="text-orange-500 flex-shrink-0" />
              <span className="px-2 py-1 bg-orange-200 text-orange-800 rounded-lg font-semibold">{reClasse.nom}</span>
            </div>
          )}

          <motion.button
            onClick={handleReassigner}
            disabled={!reEtudiantId || !reClasseId}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold flex items-center gap-2"
          >
            <FiRefreshCw /> Changer de classe
          </motion.button>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <div className="flex items-center gap-3">
            <FiUsers className="text-blue-600 text-xl" />
            <div>
              <p className="text-2xl font-bold text-blue-600">{etudiants.length}</p>
              <p className="text-sm text-blue-700">Sans classe</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-3">
            <FiBook className="text-green-600 text-xl" />
            <div>
              <p className="text-2xl font-bold text-green-600">{classes.length}</p>
              <p className="text-sm text-green-700">Classes</p>
            </div>
          </div>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
          <div className="flex items-center gap-3">
            <FiAlertCircle className="text-orange-600 text-xl" />
            <div>
              <p className="text-2xl font-bold text-orange-600">{classes.filter(c => c.etudiantsCount >= 15).length}</p>
              <p className="text-sm text-orange-700">Classes complètes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
          <FiAlertCircle className="text-gray-600" /> Informations
        </h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Attribuer</strong> : pour les étudiants sans classe uniquement</li>
          <li>• <strong>Changer de classe</strong> : pour déplacer un étudiant d'une classe à une autre</li>
          <li>• Capacité maximale par classe : <strong>15 étudiants</strong></li>
        </ul>
      </div>
    </div>
  );
}