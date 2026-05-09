'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FiUsers,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiMapPin,
  FiSave,
  FiCheck,
  FiLoader,
  FiUser,
  FiFilter,
  FiBook,
  FiAlertCircle,
  FiX,
  FiInfo,
  FiClock,
  FiChevronDown
} from 'react-icons/fi';
import { MdSchool, MdClass, MdAccessTime, MdDoneAll } from 'react-icons/md';

interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
}

interface Etudiant {
  id: number;
  prenom: string;
  nom: string;
}

interface Rattrapage {
  id: number;
  classe: { id: number; nom: string };
  dateDebut: string;
  dateFin: string;
  local: string;
  terminerSeance: boolean;
  departement?: { nom: string };
}

interface PresenceResponse {
  etudiant: Etudiant;
  absent: boolean;
}

// Composant de notification toast
function Toast({ 
  message, 
  type = 'success', 
  duration = 3000 
}: { 
  message: string; 
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number 
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'error':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'info':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'warning':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FiCheckCircle className="w-5 h-5" />;
      case 'error':
        return <FiXCircle className="w-5 h-5" />;
      case 'info':
        return <FiInfo className="w-5 h-5" />;
      case 'warning':
        return <FiAlertCircle className="w-5 h-5" />;
      default:
        return <FiInfo className="w-5 h-5" />;
    }
  };

  return (
    <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl border shadow-lg ${getStyles()} animate-in slide-in-from-right duration-300`}>
      <div className="flex items-center space-x-3">
        {getIcon()}
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
}

// Composant de fenêtre de confirmation intégrée (même design que le formulaire de chapitres)
function ConfirmationWindow({ 
  isOpen, 
  onClose, 
  onConfirm,
  title = "Terminer la séance",
  message = "Êtes-vous sûr de vouloir terminer cette séance ?",
  confirmText = "Terminer la séance",
  cancelText = "Annuler"
}: { 
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}) {
  if (!isOpen) return null;

  return (
    <>
      {/* Overlay avec effet blur léger */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Fenêtre de confirmation */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
        <div 
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FiAlertCircle className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{title}</h2>
                  <p className="text-yellow-100/90">Confirmation requise</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="mb-6">
              <p className="text-gray-700 text-lg">{message}</p>
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-100 rounded-lg">
                <div className="flex items-start space-x-2">
                  <FiAlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-yellow-800">
                    <span className="font-semibold">Attention :</span> Cette action est irréversible. Une fois terminée, vous ne pourrez plus modifier l'appel.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                {cancelText}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="flex-1 py-3 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white font-semibold rounded-xl hover:from-yellow-700 hover:to-yellow-800 transition-colors flex items-center justify-center space-x-2 shadow-md"
              >
                <FiCheck className="w-5 h-5" />
                <span>{confirmText}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Composant de message de succès/erreur
function MessageWindow({ 
  isOpen, 
  onClose, 
  type = 'success',
  title = "",
  message = ""
}: { 
  isOpen: boolean;
  onClose: () => void;
  type?: 'success' | 'error';
  title?: string;
  message?: string;
}) {
  if (!isOpen) return null;

  const getStyles = () => {
    if (type === 'success') {
      return {
        bg: 'from-green-600 to-green-700',
        icon: <FiCheckCircle className="w-7 h-7" />,
        textColor: 'text-green-100/90'
      };
    } else {
      return {
        bg: 'from-red-600 to-red-700',
        icon: <FiXCircle className="w-7 h-7" />,
        textColor: 'text-red-100/90'
      };
    }
  };

  const styles = getStyles();

  return (
    <>
      {/* Overlay avec effet blur léger */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Fenêtre de message */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
        <div 
          className={`bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in slide-in-from-bottom-4 duration-300`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className={`bg-gradient-to-r ${styles.bg} p-6 text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  {styles.icon}
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{title}</h2>
                  <p className={styles.textColor}>
                    {type === 'success' ? 'Opération réussie' : 'Erreur rencontrée'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="mb-6">
              <p className="text-gray-700 text-lg">{message}</p>
              <div className={`mt-4 p-4 ${type === 'success' ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'} border rounded-lg`}>
                <div className="flex items-start space-x-2">
                  {type === 'success' ? (
                    <>
                      <FiCheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-green-800">
                        L'action a été effectuée avec succès. Vous pouvez continuer à gérer vos autres séances.
                      </p>
                    </>
                  ) : (
                    <>
                      <FiXCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-red-800">
                        Une erreur s'est produite. Veuillez vérifier votre connexion et réessayer.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-colors flex items-center justify-center space-x-2 shadow-md"
              >
                <FiCheck className="w-5 h-5" />
                <span>Fermer</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AppelEnseignant() {
  const [user, setUser] = useState<User | null>(null);
  const [seances, setSeances] = useState<Rattrapage[]>([]);
  const [selectedSeanceId, setSelectedSeanceId] = useState<number | null>(null);
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [presences, setPresences] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [terminating, setTerminating] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [stats, setStats] = useState({ total: 0, presents: 0, absents: 0 });
  
  // États pour les notifications
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const [showConfirmWindow, setShowConfirmWindow] = useState(false);
  const [showMessageWindow, setShowMessageWindow] = useState(false);
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  const [messageContent, setMessageContent] = useState({ title: '', message: '' });
  const [userLoading, setUserLoading] = useState(true);

  // Charger l'utilisateur enseignant
  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) { setUserLoading(false); return; }
    const parsed: User = JSON.parse(u);
    if (parsed.role !== 'ENSEIGNANT') { setUserLoading(false); return; }
    setUser(parsed);
    setUserLoading(false);
  }, []);

  // Charger les séances non terminées
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    fetch(`/api/rattrapages/enseignant?enseignantId=${user.id}`)
      .then(r => r.json())
      .then((data: Rattrapage[]) => {
        setSeances(data || []);
        if (data.length > 0) {
          setSelectedSeanceId(data[0].id);
        }
      })
      .catch(err => {
        console.error('Erreur chargement séances:', err);
        showToast('Impossible de charger les séances. Veuillez réessayer.', 'error');
      })
      .finally(() => setLoading(false));
  }, [user]);

  // Charger étudiants + présences
  useEffect(() => {
    if (!selectedSeanceId) return;

    const seance = seances.find(s => s.id === selectedSeanceId);
    if (!seance) return;

    setLoadingStudents(true);
    setEtudiants([]);
    setPresences({});

    // Charger étudiants de la classe
    fetch(`/api/users/etudiants/classe?classeId=${seance.classe.id}`)
      .then(r => r.json())
      .then((list: Etudiant[]) => {
        setEtudiants(list || []);

        // Tous présents par défaut
        const base: Record<number, boolean> = {};
        list.forEach(e => (base[e.id] = false));
        setPresences(base);
      })
      .catch(err => {
        console.error('Erreur chargement étudiants:', err);
        showToast('Impossible de charger la liste des étudiants.', 'error');
      });

    // Charger présences déjà enregistrées
    fetch(`/api/presence/seance?rattrapageId=${selectedSeanceId}`)
      .then(r => r.json())
      .then((data: PresenceResponse[]) => {
        const map: Record<number, boolean> = {};
        data.forEach(p => {
          map[p.etudiant.id] = p.absent;
        });

        setPresences(prev => ({ ...prev, ...map }));
      })
      .catch(err => {
        console.error('Erreur chargement présences:', err);
        showToast('Impossible de charger les présences enregistrées.', 'error');
      })
      .finally(() => setLoadingStudents(false));
  }, [selectedSeanceId, seances]);

  // Mettre à jour les statistiques quand les présences changent
  useEffect(() => {
    if (etudiants.length === 0) {
      setStats({ total: 0, presents: 0, absents: 0 });
      return;
    }

    const total = etudiants.length;
    const absents = Object.values(presences).filter(val => val === true).length;
    const presents = total - absents;

    setStats({ total, presents, absents });
  }, [presences, etudiants]);

  // Fonctions d'affichage des notifications
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  };

  const showMessage = (type: 'success' | 'error', title: string, message: string) => {
    setMessageType(type);
    setMessageContent({ title, message });
    setShowMessageWindow(true);
  };

  const closeMessage = () => {
    setShowMessageWindow(false);
  };

  // Toggle présence
  const togglePresence = (id: number) => {
    setPresences(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Marquer tous présents
  const markAllPresent = () => {
    const allPresent: Record<number, boolean> = {};
    etudiants.forEach(e => (allPresent[e.id] = false));
    setPresences(allPresent);
    showToast('Tous les étudiants ont été marqués comme présents', 'success');
  };

  // Marquer tous absents
  const markAllAbsent = () => {
    const allAbsent: Record<number, boolean> = {};
    etudiants.forEach(e => (allAbsent[e.id] = true));
    setPresences(allAbsent);
    showToast('Tous les étudiants ont été marqués comme absents', 'warning');
  };

  // Sauvegarder (sans terminer)
  const savePresence = async () => {
    if (!user || !selectedSeanceId) return;

    setSaving(true);
    const absentIds = Object.keys(presences)
      .filter(id => presences[Number(id)] === true)
      .map(Number);

    try {
      const response = await fetch(`/api/presence/save?enseignantId=${user.id}&rattrapageId=${selectedSeanceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(absentIds),
      });

      if (response.ok) {
        showToast('Appel sauvegardé avec succès !', 'success');
      } else {
        showToast('Erreur lors de la sauvegarde de l\'appel.', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showToast('Impossible de sauvegarder l\'appel.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Ouvrir la fenêtre de confirmation pour terminer la séance
  const openTerminerConfirmation = () => {
    if (!user || !selectedSeanceId) return;
    setShowConfirmWindow(true);
  };

  // Confirmer la terminaison
  const confirmTerminerSeance = async () => {
    if (!user || !selectedSeanceId) return;

    setTerminating(true);
    const absentIds = Object.keys(presences)
      .filter(id => presences[Number(id)] === true)
      .map(Number);

    try {
      const response = await fetch(`/api/presence/terminer?enseignantId=${user.id}&rattrapageId=${selectedSeanceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(absentIds),
      });

      if (response.ok) {
        showMessage('success', 'Séance terminée', '✅ La séance a été terminée avec succès !');
        setSelectedSeanceId(null);

        // Recharger séances restantes
        fetch(`/api/rattrapages/enseignant?enseignantId=${user.id}`)
          .then(r => r.json())
          .then((data: Rattrapage[]) => setSeances(data || []))
          .catch(err => {
            console.error('Erreur rechargement:', err);
            showToast('Erreur lors du rechargement des séances', 'error');
          });
      } else {
        showMessage('error', 'Erreur', '❌ Erreur lors de la terminaison de la séance.');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showMessage('error', 'Erreur', 'Impossible de terminer la séance.');
    } finally {
      setTerminating(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <FiLoader className="w-12 h-12 text-blue-600" />
          <p className="text-gray-600 text-lg">Session expirée ou accès non autorisé.</p>
          <a href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Toast notifications */}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Fenêtre de confirmation pour terminer la séance */}
      <ConfirmationWindow
        isOpen={showConfirmWindow}
        onClose={() => setShowConfirmWindow(false)}
        onConfirm={confirmTerminerSeance}
      />

      {/* Fenêtre de message pour succès/erreur */}
      <MessageWindow
        isOpen={showMessageWindow}
        onClose={closeMessage}
        type={messageType}
        title={messageContent.title}
        message={messageContent.message}
      />

      {/* Header avec navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
            <FiUsers className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Appel de présence</h1>
            <p className="text-gray-600">
              Gérez vos cours, absences et rattrapages
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-xl">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="font-semibold text-blue-700">
                {user.prenom.charAt(0)}{user.nom.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user.prenom} {user.nom}</p>
              <p className="text-xs text-gray-500">Enseignant : iset kliebia</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Panel de gauche - Sélection de séance */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sélection de séance */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FiCalendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Sélectionnez une séance</h2>
                  <p className="text-gray-600 text-sm">
                    Bonjour <span className="font-semibold text-blue-700">{user.prenom} {user.nom}</span>, gérez les présences de vos séances
                  </p>
                </div>
              </div>
              {seances.length > 0 && (
                <span className="px-3 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium">
                  {seances.length} séance{seances.length > 1 ? 's' : ''} disponible{seances.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                  <FiCalendar className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-600" />
                </div>
                <p className="text-gray-600">Chargement des séances...</p>
              </div>
            ) : seances.length === 0 ? (
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-12 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <FiAlertCircle className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Aucune séance disponible</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  Toutes vos séances de rattrapage ont été terminées ou aucune séance n'est planifiée pour le moment.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <FiCalendar className="inline-block w-5 h-5 mr-2" />
                    Actualiser les séances
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <select
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-gray-50 text-gray-900"
                    value={selectedSeanceId ?? ""}
                    onChange={e => setSelectedSeanceId(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">Choisissez une séance...</option>
                    {seances.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.classe.nom} • {format(new Date(s.dateDebut), "dd/MM HH:mm", { locale: fr })} • {s.local}
                      </option>
                    ))}
                  </select>
                  <FiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>

                {/* Info séance sélectionnée */}
                {selectedSeanceId && seances.find(s => s.id === selectedSeanceId) && (
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FiBook className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Informations de la séance</h3>
                        <p className="text-sm text-gray-600">Détails de la séance sélectionnée</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg">
                          <MdClass className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Classe</p>
                          <p className="font-medium text-gray-900">
                            {seances.find(s => s.id === selectedSeanceId)?.classe.nom}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg">
                          <FiMapPin className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Salle</p>
                          <p className="font-medium text-gray-900">
                            {seances.find(s => s.id === selectedSeanceId)?.local}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg">
                          <FiCalendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Date</p>
                          <p className="font-medium text-gray-900">
                            {format(new Date(seances.find(s => s.id === selectedSeanceId)!.dateDebut), "dd/MM/yyyy", { locale: fr })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg">
                          <MdAccessTime className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Horaires</p>
                          <p className="font-medium text-gray-900">
                            {format(new Date(seances.find(s => s.id === selectedSeanceId)!.dateDebut), "HH:mm")} - 
                            {format(new Date(seances.find(s => s.id === selectedSeanceId)!.dateFin), "HH:mm")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Liste des étudiants */}
          {selectedSeanceId && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <FiUsers className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Liste des étudiants</h2>
                      <p className="text-gray-600 text-sm">Cliquez sur le statut pour modifier</p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={markAllPresent}
                    className="px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg hover:bg-green-200 transition-colors flex items-center space-x-2 border border-green-200"
                  >
                    <FiCheckCircle className="w-4 h-4" />
                    <span>Tous présents</span>
                  </button>
                  <button
                    onClick={markAllAbsent}
                    className="px-4 py-2 bg-red-100 text-red-700 font-medium rounded-lg hover:bg-red-200 transition-colors flex items-center space-x-2 border border-red-200"
                  >
                    <FiXCircle className="w-4 h-4" />
                    <span>Tous absents</span>
                  </button>
                </div>
              </div>

              {loadingStudents ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                    <FiUsers className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-gray-600">Chargement des étudiants...</p>
                </div>
              ) : etudiants.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-12 text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <FiUser className="w-12 h-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Aucun étudiant trouvé</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    Cette classe ne contient pas d'étudiants ou les données n'ont pas pu être chargées.
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <FiUser className="inline-block w-5 h-5 mr-2" />
                    Réessayer le chargement
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                    {etudiants.map(et => (
                      <div
                        key={et.id}
                        className={`p-4 rounded-xl border transition-all duration-200 ${
                          presences[et.id]
                            ? 'bg-red-50 border-red-200 hover:bg-red-100'
                            : 'bg-green-50 border-green-200 hover:bg-green-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              presences[et.id] ? 'bg-red-100' : 'bg-green-100'
                            }`}>
                              <FiUser className={`w-5 h-5 ${
                                presences[et.id] ? 'text-red-600' : 'text-green-600'
                              }`} />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900">{et.prenom} {et.nom}</h3>
                              <p className="text-sm text-gray-600">Étudiant</p>
                            </div>
                          </div>
                          <button
                            onClick={() => togglePresence(et.id)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
                              presences[et.id]
                                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200'
                            }`}
                          >
                            {presences[et.id] ? (
                              <>
                                <FiXCircle className="w-4 h-4" />
                                <span>Absent</span>
                              </>
                            ) : (
                              <>
                                <FiCheckCircle className="w-4 h-4" />
                                <span>Présent</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex space-x-4 pt-6 mt-6 border-t border-gray-200">
                    <button
                      onClick={savePresence}
                      disabled={saving || terminating}
                      className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-md"
                    >
                      {saving ? (
                        <>
                          <FiLoader className="w-5 h-5 animate-spin" />
                          <span>Sauvegarde...</span>
                        </>
                      ) : (
                        <>
                          <FiSave className="w-5 h-5" />
                          <span>Sauvegarder l'appel</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={openTerminerConfirmation}
                      disabled={saving || terminating}
                      className="flex-1 py-3 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white font-semibold rounded-xl hover:from-yellow-700 hover:to-yellow-800 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-md"
                    >
                      {terminating ? (
                        <>
                          <FiLoader className="w-5 h-5 animate-spin" />
                          <span>Terminaison...</span>
                        </>
                      ) : (
                        <>
                          <MdDoneAll className="w-5 h-5" />
                          <span>Terminer la séance</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-center text-gray-500 text-sm mt-4">
                    <FiInfo className="inline-block w-4 h-4 mr-1" />
                    ⓘ Le bouton "Sauvegarder" enregistre l'appel sans terminer la séance.
                    <br />
                    Le bouton "Terminer la séance" clôture définitivement l'appel.
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Panel de droite - Statistiques */}
        <div className="space-y-6">
          {/* Statistiques */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FiFilter className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Statistiques</h2>
                <p className="text-gray-600 text-sm">Résumé des présences</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FiUsers className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total étudiants</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <FiCheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Présents</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.presents}</p>
                    </div>
                  </div>
                  {stats.total > 0 && (
                    <span className="text-lg font-bold text-green-700">
                      {Math.round((stats.presents / stats.total) * 100)}%
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <FiXCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Absents</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.absents}</p>
                    </div>
                  </div>
                  {stats.total > 0 && (
                    <span className="text-lg font-bold text-red-700">
                      {Math.round((stats.absents / stats.total) * 100)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <FiAlertCircle className="w-5 h-5 text-blue-600" />
              <span>Instructions</span>
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex items-start space-x-3">
                <FiCheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span><strong>Sélectionnez une séance</strong> dans la liste déroulante</span>
              </li>
              <li className="flex items-start space-x-3">
                <FiCheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span><strong>Marquez les présences/absences</strong> en cliquant sur les boutons</span>
              </li>
              <li className="flex items-start space-x-3">
                <FiCheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span><strong>Sauvegardez régulièrement</strong> pour ne pas perdre vos modifications</span>
              </li>
              <li className="flex items-start space-x-3">
                <FiCheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span><strong>Terminez la séance</strong> uniquement quand l'appel est complet</span>
              </li>
            </ul>
          </div>

          {/* Info utilisateur */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                <FiUser className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{user.prenom} {user.nom}</h3>
                <p className="text-sm text-gray-600">Enseignant : ITBS</p>
                <div className="mt-2">
                  <div className="flex items-center space-x-1">
                    <FiClock className="w-4 h-4 text-blue-600" />
                    <p className="text-xs text-blue-600 font-medium">
                      {seances.length} séance{seances.length !== 1 ? 's' : ''} à gérer
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <FiCalendar className="w-4 h-4 text-green-600" />
                    <p className="text-xs text-green-600 font-medium">
                      Session {new Date().getFullYear()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}