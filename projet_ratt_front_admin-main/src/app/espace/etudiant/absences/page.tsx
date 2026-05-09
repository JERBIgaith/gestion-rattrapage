'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  FiCalendar, 
  FiUser, 
  FiBook, 
  FiClock, 
  FiAlertCircle, 
  FiCheckCircle, 
  FiXCircle,
  FiSearch,
  FiDownload,
  FiPrinter,
  FiUsers,
  FiChevronRight,
  FiInfo,
  FiUpload,
  FiFileText,
  FiSend,
  FiChevronDown,
  FiChevronUp,
  FiX
} from 'react-icons/fi';
import { MdSchool, MdClass, MdAccessTime } from 'react-icons/md';

interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
  departement?: { id: number };
  classe?: { id: number };
}

interface Absence {
  id: number;
  motif: string;
  date: string;
  enseignant: { prenom: string; nom: string };
  departement: { nom: string };
  classe: { nom: string };
  heureDebut?: string;
  heureFin?: string;
  matiere?: string;
  justification?: {
    raison: string;
    fichierNom?: string;
    statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  };
}

type JustifForm = {
  raison: string;
  fichier: File | null;
  submitting: boolean;
  submitted: boolean;
  error: string;
};

export default function AbsencesEtudiant() {
  const [user, setUser] = useState<User | null>(null);
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [stats, setStats] = useState({ total: 0, today: 0, thisWeek: 0 });
  const [expandedJustif, setExpandedJustif] = useState<number | null>(null);
  const [justifForms, setJustifForms] = useState<Record<number, JustifForm>>({});

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      try {
        const parsed = JSON.parse(u);
        if (parsed.role === 'ETUDIANT') {
          setUser(parsed);
        }
      } catch (error) {
        console.error('Erreur parsing user:', error);
      }
    }
    setUserLoading(false);
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    if (!user?.departement?.id || !user?.classe?.id) {
      setLoading(false);
      return;
    }

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    fetch(
      `/api/absences/for-etudiant?departementId=${user.departement.id}&classeId=${user.classe.id}&date=${dateStr}`
    )
      .then(res => res.json())
      .then((data: Absence[]) => {
        setAbsences(data);
        // Calculer les statistiques
        const total = data.length;
        const todayAbsences = data.filter(a => a.date === dateStr).length;
        const thisWeek = data.filter(a => {
          const absenceDate = new Date(a.date);
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - today.getDay());
          return absenceDate >= weekStart;
        }).length;
        
        setStats({ total, today: todayAbsences, thisWeek });
      })
      .catch(err => console.error('Erreur:', err))
      .finally(() => setLoading(false));
  }, [user]);

  const filteredAbsences = absences.filter(absence => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        absence.enseignant.nom.toLowerCase().includes(searchLower) ||
        absence.enseignant.prenom.toLowerCase().includes(searchLower) ||
        absence.motif.toLowerCase().includes(searchLower) ||
        absence.classe.nom.toLowerCase().includes(searchLower) ||
        absence.matiere?.toLowerCase().includes(searchLower)
      );
    }
    if (selectedDate) {
      return absence.date === selectedDate;
    }
    return true;
  });

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hier';
    } else {
      return format(date, 'EEEE d MMMM yyyy', { locale: fr });
    }
  };

  const getDayName = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'EEEE', { locale: fr });
  };

  const exportToPDF = () => {
    alert('Fonctionnalité d\'export PDF en cours de développement...');
  };

  const getJustifForm = (id: number): JustifForm =>
    justifForms[id] || { raison: '', fichier: null, submitting: false, submitted: false, error: '' };

  const updateJustifForm = (id: number, patch: Partial<JustifForm>) => {
    setJustifForms(prev => ({ ...prev, [id]: { ...getJustifForm(id), ...patch } }));
  };

  const handleJustifSubmit = async (absenceId: number) => {
    const form = getJustifForm(absenceId);
    if (!form.raison.trim()) {
      updateJustifForm(absenceId, { error: 'Veuillez saisir une raison.' });
      return;
    }
    updateJustifForm(absenceId, { submitting: true, error: '' });

    try {
      const fd = new FormData();
      fd.append('absenceId', absenceId.toString());
      fd.append('etudiantId', user!.id.toString());
      fd.append('raison', form.raison);
      if (form.fichier) fd.append('certificat', form.fichier);

      const res = await fetch('/api/absences/justifier', { method: 'POST', body: fd });

      if (res.ok) {
        updateJustifForm(absenceId, { submitting: false, submitted: true });
        setExpandedJustif(null);
      } else {
        const msg = await res.text();
        updateJustifForm(absenceId, { submitting: false, error: msg || 'Erreur lors de l\'envoi.' });
      }
    } catch {
      updateJustifForm(absenceId, { submitting: false, error: 'Impossible de contacter le serveur.' });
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
        <div className="text-center">
          <FiUser className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Session expirée ou accès non autorisé.</p>
          <a href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-blue-100 to-blue-50 rounded-2xl">
              <FiCalendar className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mes Absences</h1>
              <p className="text-gray-600">
                Bonjour <span className="font-semibold text-blue-700">{user.prenom} {user.nom}</span>, 
                suivez vos absences et celles de vos enseignants
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={exportToPDF}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center space-x-2"
            >
              <FiDownload className="w-5 h-5" />
              <span className="hidden sm:inline">Exporter</span>
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center space-x-2">
              <FiPrinter className="w-5 h-5" />
              <span className="hidden sm:inline">Imprimer</span>
            </button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total absences</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <FiCalendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Depuis le début de l'année
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Aujourd'hui</p>
                <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-xl">
                <FiClock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Absences aujourd'hui
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cette semaine</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <FiUsers className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Absences cette semaine
            </div>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par enseignant, matière ou motif..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
                <FiCalendar className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
              
              {(searchTerm || selectedDate) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedDate('');
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-600">
              {filteredAbsences.length} absence{filteredAbsences.length !== 1 ? 's' : ''} trouvée{filteredAbsences.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600">Chargement de vos absences...</p>
        </div>
      ) : filteredAbsences.length === 0 ? (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-12 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">🎉 Aucune absence enregistrée</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {searchTerm || selectedDate 
              ? "Aucune absence ne correspond à vos critères de recherche."
              : "Vous êtes présent à tous vos cours. Excellent travail !"}
          </p>
          {(searchTerm || selectedDate) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedDate('');
              }}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300"
            >
              Voir toutes les absences
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredAbsences.map((absence) => (
            <div
              key={absence.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
            >
              <div className="p-6">
                {/* En-tête avec date et badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl ${new Date(absence.date).toDateString() === new Date().toDateString() ? 'bg-red-100' : 'bg-gray-100'}`}>
                      <FiCalendar className={`w-6 h-6 ${new Date(absence.date).toDateString() === new Date().toDateString() ? 'text-red-600' : 'text-gray-600'}`} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {formatDateDisplay(absence.date)}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${new Date(absence.date).toDateString() === new Date().toDateString() ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                          {getDayName(absence.date)}
                        </span>
                      </div>
                      {absence.heureDebut && absence.heureFin && (
                        <p className="text-sm text-gray-600 flex items-center space-x-1 mt-1">
                          <MdAccessTime className="w-4 h-4" />
                          <span>{absence.heureDebut} - {absence.heureFin}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium flex items-center space-x-1">
                      <FiXCircle className="w-4 h-4" />
                      <span>Absent</span>
                    </div>
                  </div>
                </div>

                {/* Détails de l'absence */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FiUser className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Enseignant</p>
                        <p className="font-medium text-gray-900">
                          {absence.enseignant.prenom} {absence.enseignant.nom}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <MdClass className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Classe</p>
                        <p className="font-medium text-gray-900">{absence.classe.nom}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <MdSchool className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Département</p>
                        <p className="font-medium text-gray-900">{absence.departement.nom}</p>
                      </div>
                    </div>
                  </div>

                  {absence.matiere && (
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                          <FiBook className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Matière</p>
                          <p className="font-medium text-gray-900">{absence.matiere}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Motif */}
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <FiAlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-red-900 mb-1">Motif de l'absence</p>
                      <p className="text-red-800">{absence.motif}</p>
                    </div>
                  </div>
                </div>

                {/* Justification section */}
                <div className="mt-4">
                  {(() => {
                    const form = getJustifForm(absence.id);
                    const isOpen = expandedJustif === absence.id;

                    if (form.submitted || absence.justification) {
                      const statut = absence.justification?.statut || 'EN_ATTENTE';
                      return (
                        <div className={`p-4 rounded-xl border flex items-center gap-3 ${
                          statut === 'ACCEPTEE' ? 'bg-green-50 border-green-200' :
                          statut === 'REFUSEE'  ? 'bg-red-50 border-red-200' :
                          'bg-yellow-50 border-yellow-200'
                        }`}>
                          {statut === 'ACCEPTEE' && <FiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />}
                          {statut === 'REFUSEE'  && <FiXCircle    className="w-5 h-5 text-red-600 flex-shrink-0" />}
                          {statut === 'EN_ATTENTE' && <FiClock     className="w-5 h-5 text-yellow-600 flex-shrink-0" />}
                          <div>
                            <p className={`font-semibold text-sm ${
                              statut === 'ACCEPTEE' ? 'text-green-800' :
                              statut === 'REFUSEE'  ? 'text-red-800'   : 'text-yellow-800'
                            }`}>
                              {statut === 'ACCEPTEE' ? 'Justification acceptée' :
                               statut === 'REFUSEE'  ? 'Justification refusée'  :
                               'Justification envoyée — en attente de validation'}
                            </p>
                            {absence.justification?.raison && (
                              <p className="text-xs text-gray-600 mt-0.5">{absence.justification.raison}</p>
                            )}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="border border-blue-200 rounded-xl overflow-hidden">
                        {/* Toggle button */}
                        <button
                          onClick={() => setExpandedJustif(isOpen ? null : absence.id)}
                          className="w-full flex items-center justify-between px-5 py-3 bg-blue-50 hover:bg-blue-100 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2 text-blue-700 font-medium text-sm">
                            <FiUpload className="w-4 h-4" />
                            <span>Justifier cette absence</span>
                          </div>
                          {isOpen
                            ? <FiChevronUp className="w-4 h-4 text-blue-600" />
                            : <FiChevronDown className="w-4 h-4 text-blue-600" />}
                        </button>

                        {/* Form */}
                        {isOpen && (
                          <div className="p-5 bg-white space-y-4">
                            {/* Raison */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Raison / Motif de justification <span className="text-red-500">*</span>
                              </label>
                              <textarea
                                rows={3}
                                placeholder="Ex: Maladie, rendez-vous médical, urgence familiale..."
                                value={form.raison}
                                onChange={e => updateJustifForm(absence.id, { raison: e.target.value, error: '' })}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm text-gray-900"
                              />
                            </div>

                            {/* Certificat */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Certificat / Justificatif <span className="text-gray-400">(optionnel)</span>
                              </label>
                              <div
                                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                                  form.fichier ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-blue-400 bg-gray-50'
                                }`}
                                onClick={() => document.getElementById(`cert-${absence.id}`)?.click()}
                              >
                                <input
                                  id={`cert-${absence.id}`}
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                  className="hidden"
                                  onChange={e => updateJustifForm(absence.id, { fichier: e.target.files?.[0] || null })}
                                />
                                {form.fichier ? (
                                  <div className="flex items-center justify-center gap-2">
                                    <FiFileText className="w-5 h-5 text-blue-600" />
                                    <span className="text-sm font-medium text-blue-700">{form.fichier.name}</span>
                                    <button
                                      type="button"
                                      onClick={e => { e.stopPropagation(); updateJustifForm(absence.id, { fichier: null }); }}
                                      className="ml-1 text-gray-400 hover:text-red-500"
                                    >
                                      <FiX className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="space-y-1">
                                    <FiUpload className="w-6 h-6 text-gray-400 mx-auto" />
                                    <p className="text-sm text-gray-600">Cliquez pour joindre un fichier</p>
                                    <p className="text-xs text-gray-400">PDF, JPG, PNG, DOC — max 5 Mo</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Error */}
                            {form.error && (
                              <p className="text-sm text-red-600 flex items-center gap-1">
                                <FiAlertCircle className="w-4 h-4" /> {form.error}
                              </p>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 pt-1">
                              <button
                                onClick={() => setExpandedJustif(null)}
                                className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
                              >
                                Annuler
                              </button>
                              <button
                                onClick={() => handleJustifSubmit(absence.id)}
                                disabled={form.submitting}
                                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl transition-colors text-sm font-semibold flex items-center justify-center gap-2"
                              >
                                {form.submitting ? (
                                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Envoi...</>
                                ) : (
                                  <><FiSend className="w-4 h-4" /> Envoyer la justification</>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Conseils et informations */}
      {filteredAbsences.length > 0 && (
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiInfo className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-2">📋 Informations importantes</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>• Les absences sont mises à jour en temps réel par vos enseignants</p>
                <p>• Consultez régulièrement cette page pour suivre les modifications</p>
                <p>• Contactez votre responsable de département pour toute question</p>
                <p>• Les absences non justifiées peuvent avoir un impact sur votre évaluation</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-gray-600 text-sm">
        <p>ISET KLIEBIA • Plateforme Étudiant • Mise à jour en temps réel</p>
      </div>
    </div>
  );
}