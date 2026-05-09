'use client';

import { useState, useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiClock, FiUser, FiFileText, FiDownload, FiAlertCircle, FiEye, FiX } from 'react-icons/fi';
import { MdClass, MdSchool } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

type Justification = {
  id: number;
  raison: string;
  fichierNom?: string;
  cheminFichier?: string;
  dateEnvoi: string;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  etudiant: { id: number; prenom: string; nom: string; email: string };
  absence: {
    id: number;
    date: string;
    motif: string;
    enseignant: { prenom: string; nom: string };
    classe: { nom: string };
    departement: { nom: string };
  };
};

export default function GestionJustifications() {
  const [justifications, setJustifications] = useState<Justification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'TOUS' | 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'>('EN_ATTENTE');
  const [selected, setSelected] = useState<Justification | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const load = async () => {
    try {
      const res = await fetch('/api/justifications');
      if (res.ok) setJustifications(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDecision = async (id: number, statut: 'ACCEPTEE' | 'REFUSEE') => {
    setProcessing(id);
    try {
      const res = await fetch(`/api/justifications/${id}/statut`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut }),
      });
      if (res.ok) {
        showMessage('success', statut === 'ACCEPTEE' ? 'Justification acceptée !' : 'Justification refusée.');
        setSelected(null);
        load();
      } else {
        showMessage('error', 'Erreur lors de la mise à jour.');
      }
    } catch {
      showMessage('error', 'Impossible de contacter le serveur.');
    } finally {
      setProcessing(null);
    }
  };

  const filtered = justifications.filter(j => filter === 'TOUS' || j.statut === filter);

  const counts = {
    TOUS: justifications.length,
    EN_ATTENTE: justifications.filter(j => j.statut === 'EN_ATTENTE').length,
    ACCEPTEE: justifications.filter(j => j.statut === 'ACCEPTEE').length,
    REFUSEE: justifications.filter(j => j.statut === 'REFUSEE').length,
  };

  const statusBadge = (statut: string) => {
    switch (statut) {
      case 'EN_ATTENTE': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-full text-xs font-medium flex items-center gap-1"><FiClock className="w-3 h-3" /> En attente</span>;
      case 'ACCEPTEE':  return <span className="px-3 py-1 bg-green-100 text-green-700 border border-green-200 rounded-full text-xs font-medium flex items-center gap-1"><FiCheckCircle className="w-3 h-3" /> Acceptée</span>;
      case 'REFUSEE':   return <span className="px-3 py-1 bg-red-100 text-red-700 border border-red-200 rounded-full text-xs font-medium flex items-center gap-1"><FiXCircle className="w-3 h-3" /> Refusée</span>;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-xl">
          <FiFileText className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Justifications d'absences</h1>
          <p className="text-gray-600">Examinez et validez les justificatifs soumis par les étudiants</p>
        </div>
      </div>

      {/* Notification */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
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

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {(['TOUS', 'EN_ATTENTE', 'ACCEPTEE', 'REFUSEE'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`p-4 rounded-xl border text-left transition-all ${
              filter === s
                ? s === 'EN_ATTENTE' ? 'bg-yellow-50 border-yellow-300 shadow-sm'
                : s === 'ACCEPTEE'  ? 'bg-green-50 border-green-300 shadow-sm'
                : s === 'REFUSEE'   ? 'bg-red-50 border-red-300 shadow-sm'
                : 'bg-blue-50 border-blue-300 shadow-sm'
                : 'bg-white border-gray-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-2xl font-bold ${
              filter === s
                ? s === 'EN_ATTENTE' ? 'text-yellow-700'
                : s === 'ACCEPTEE'  ? 'text-green-700'
                : s === 'REFUSEE'   ? 'text-red-700'
                : 'text-blue-700'
                : 'text-gray-900'
            }`}>{counts[s]}</p>
            <p className="text-sm text-gray-600 mt-1">
              {s === 'TOUS' ? 'Total' : s === 'EN_ATTENTE' ? 'En attente' : s === 'ACCEPTEE' ? 'Acceptées' : 'Refusées'}
            </p>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiFileText className="text-gray-400 text-2xl" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Aucune justification</h3>
          <p className="text-gray-500">
            {filter === 'EN_ATTENTE' ? 'Aucune justification en attente de validation.' : 'Aucun résultat pour ce filtre.'}
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {filtered.map((j, i) => (
            <motion.div
              key={j.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-700 font-bold text-sm">
                          {j.etudiant.prenom.charAt(0)}{j.etudiant.nom.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{j.etudiant.prenom} {j.etudiant.nom}</p>
                        <p className="text-xs text-gray-500">{j.etudiant.email}</p>
                      </div>
                    </div>
                    {statusBadge(j.statut)}
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MdClass className="text-gray-400" />
                      <span>{j.absence.classe.nom}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MdSchool className="text-gray-400" />
                      <span>{j.absence.departement.nom}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiUser className="text-gray-400" />
                      <span>{j.absence.enseignant.prenom} {j.absence.enseignant.nom}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiClock className="text-gray-400" />
                      <span>Absence du {new Date(j.absence.date).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1 font-medium">Raison soumise :</p>
                    <p className="text-sm text-gray-800">{j.raison}</p>
                  </div>

                  {j.fichierNom && (
                    <a
                      href={`/uploads/${j.fichierNom}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                    >
                      <FiDownload className="w-4 h-4" />
                      {j.fichierNom}
                    </a>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 min-w-[160px]">
                  <button
                    onClick={() => setSelected(j)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <FiEye className="w-4 h-4" /> Détails
                  </button>
                  {j.statut === 'EN_ATTENTE' && (
                    <>
                      <button
                        onClick={() => handleDecision(j.id, 'ACCEPTEE')}
                        disabled={processing === j.id}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                      >
                        <FiCheckCircle className="w-4 h-4" /> Accepter
                      </button>
                      <button
                        onClick={() => handleDecision(j.id, 'REFUSEE')}
                        disabled={processing === j.id}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                      >
                        <FiXCircle className="w-4 h-4" /> Refuser
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setSelected(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
                {/* Modal header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">Détails de la justification</h2>
                    <p className="text-blue-100 text-sm">#{selected.id} — soumise le {new Date(selected.dateEnvoi).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {/* Student */}
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-700 font-bold">{selected.etudiant.prenom.charAt(0)}{selected.etudiant.nom.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selected.etudiant.prenom} {selected.etudiant.nom}</p>
                      <p className="text-sm text-gray-500">{selected.etudiant.email}</p>
                    </div>
                    <div className="ml-auto">{statusBadge(selected.statut)}</div>
                  </div>

                  {/* Absence info */}
                  <div className="p-4 bg-red-50 border border-red-100 rounded-xl space-y-2">
                    <p className="text-sm font-semibold text-red-800 flex items-center gap-1"><FiAlertCircle className="w-4 h-4" /> Absence concernée</p>
                    <p className="text-sm text-red-700">Date : <strong>{new Date(selected.absence.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
                    <p className="text-sm text-red-700">Motif déclaré : <strong>{selected.absence.motif}</strong></p>
                    <p className="text-sm text-red-700">Enseignant : <strong>{selected.absence.enseignant.prenom} {selected.absence.enseignant.nom}</strong></p>
                    <p className="text-sm text-red-700">Classe : <strong>{selected.absence.classe.nom}</strong> — {selected.absence.departement.nom}</p>
                  </div>

                  {/* Justification */}
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <p className="text-sm font-semibold text-blue-800 mb-2">Raison de l'étudiant :</p>
                    <p className="text-sm text-blue-900">{selected.raison}</p>
                  </div>

                  {/* File */}
                  {selected.fichierNom && (
                    <a
                      href={`/uploads/${selected.fichierNom}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <FiFileText className="w-6 h-6 text-blue-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{selected.fichierNom}</p>
                        <p className="text-xs text-gray-500">Cliquez pour télécharger</p>
                      </div>
                      <FiDownload className="w-5 h-5 text-gray-400" />
                    </a>
                  )}

                  {/* Decision buttons */}
                  {selected.statut === 'EN_ATTENTE' && (
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleDecision(selected.id, 'REFUSEE')}
                        disabled={processing === selected.id}
                        className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <FiXCircle className="w-5 h-5" /> Refuser
                      </button>
                      <button
                        onClick={() => handleDecision(selected.id, 'ACCEPTEE')}
                        disabled={processing === selected.id}
                        className="flex-1 py-3 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <FiCheckCircle className="w-5 h-5" /> Accepter
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
