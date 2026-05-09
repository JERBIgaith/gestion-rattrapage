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
  FiMapPin
} from 'react-icons/fi';
import { MdClass, MdAccessTime } from 'react-icons/md';

interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
}

interface Rattrapage {
  id: number;
  enseignant: { prenom: string; nom: string };
  classe: { nom: string };
  local: string;
  dateDebut: string;
  dateFin: string;
}

interface Presence {
  id: number;
  absent: boolean;
  rattrapage: Rattrapage;
}

export default function AbsencesEtudiant() {
  const [user, setUser] = useState<User | null>(null);
  const [absences, setAbsences] = useState<Presence[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [stats, setStats] = useState({ 
    total: 0, 
    today: 0, 
    thisWeek: 0,
    thisMonth: 0 
  });

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      try {
        const parsed = JSON.parse(u);
        if (parsed.role === 'ETUDIANT') {
          setUser(parsed);
        } else {
          console.error('Accès réservé aux étudiants');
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

    fetch(`/api/presence/etudiant?etudiantId=${user.id}`)
      .then(res => res.json())
      .then((data: Presence[]) => {
        // Filtrer uniquement les absents
        const absentRecords = data.filter(p => p.absent);
        setAbsences(absentRecords);
        
        // Calculer les statistiques
        const today = new Date();
        const todayStr = format(today, 'yyyy-MM-dd');
        
        const todayAbsences = absentRecords.filter(a => 
          format(new Date(a.rattrapage.dateDebut), 'yyyy-MM-dd') === todayStr
        ).length;
        
        // Calculer absences de cette semaine
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        
        const thisWeekAbsences = absentRecords.filter(a => {
          const absenceDate = new Date(a.rattrapage.dateDebut);
          return absenceDate >= startOfWeek;
        }).length;
        
        // Calculer absences de ce mois
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const thisMonthAbsences = absentRecords.filter(a => {
          const absenceDate = new Date(a.rattrapage.dateDebut);
          return absenceDate >= startOfMonth;
        }).length;
        
        setStats({ 
          total: absentRecords.length, 
          today: todayAbsences, 
          thisWeek: thisWeekAbsences,
          thisMonth: thisMonthAbsences
        });
      })
      .catch(err => {
        console.error('Erreur:', err);
        // Gestion d'erreur silencieuse
        setAbsences([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const filteredAbsences = absences.filter(absence => {
    const absenceDate = format(new Date(absence.rattrapage.dateDebut), 'yyyy-MM-dd');
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        absence.rattrapage.enseignant.nom.toLowerCase().includes(searchLower) ||
        absence.rattrapage.enseignant.prenom.toLowerCase().includes(searchLower) ||
        absence.rattrapage.classe.nom.toLowerCase().includes(searchLower) ||
        absence.rattrapage.local.toLowerCase().includes(searchLower)
      );
    }
    if (selectedDate) {
      return absenceDate === selectedDate;
    }
    return true;
  });

  const formatDateDisplay = (dateString: string) => {
    try {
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
    } catch {
      return 'Date invalide';
    }
  };

  const getDayName = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'EEEE', { locale: fr });
    } catch {
      return 'Jour invalide';
    }
  };

  const formatTimeRange = (start: string, end: string) => {
    try {
      return `${format(new Date(start), 'HH:mm', { locale: fr })} - ${format(new Date(end), 'HH:mm', { locale: fr })}`;
    } catch {
      return 'Horaire invalide';
    }
  };

  const exportToPDF = () => {
    alert('Fonctionnalité d\'export PDF en cours de développement...');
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
                consultez votre historique d'absences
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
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
              Depuis le début
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Aujourd'hui</p>
                <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <FiClock className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Absences aujourd'hui
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cette semaine</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-xl">
                <FiCalendar className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Depuis lundi
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ce mois</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisMonth}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <FiUsers className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Ce mois-ci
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
                  placeholder="Rechercher par enseignant, classe ou local..."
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
              : "Vous n'avez aucune absence déclarée. Excellent travail !"}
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
          {filteredAbsences.map((presence) => (
            <div
              key={presence.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
            >
              <div className="p-6">
                {/* En-tête avec date et badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl ${
                      new Date(presence.rattrapage.dateDebut).toDateString() === new Date().toDateString() 
                        ? 'bg-red-100' 
                        : 'bg-gray-100'
                    }`}>
                      <FiCalendar className={`w-6 h-6 ${
                        new Date(presence.rattrapage.dateDebut).toDateString() === new Date().toDateString() 
                          ? 'text-red-600' 
                          : 'text-gray-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {formatDateDisplay(presence.rattrapage.dateDebut)}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          new Date(presence.rattrapage.dateDebut).toDateString() === new Date().toDateString() 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {getDayName(presence.rattrapage.dateDebut)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 flex items-center space-x-1 mt-1">
                        <MdAccessTime className="w-4 h-4" />
                        <span>{formatTimeRange(presence.rattrapage.dateDebut, presence.rattrapage.dateFin)}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium flex items-center space-x-1">
                      <FiXCircle className="w-4 h-4" />
                      <span>Absent(e)</span>
                    </div>
                  </div>
                </div>

                {/* Détails de l'absence */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FiUser className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Enseignant</p>
                        <p className="font-medium text-gray-900">
                          {presence.rattrapage.enseignant.prenom} {presence.rattrapage.enseignant.nom}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <MdClass className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Classe</p>
                        <p className="font-medium text-gray-900">{presence.rattrapage.classe.nom}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <FiMapPin className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Local</p>
                        <p className="font-medium text-gray-900">{presence.rattrapage.local}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <FiBook className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Session</p>
                        <p className="font-medium text-gray-900">Rattrapage</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Informations */}
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <FiInfo className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-blue-900 mb-1">Information</p>
                      <p className="text-blue-800 text-sm">
                        Cette absence concerne une session de rattrapage. 
                        Consultez votre emploi du temps pour les sessions de récupération.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bouton d'action */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-sm text-gray-600 flex items-center space-x-2">
                      <FiAlertCircle className="w-4 h-4" />
                      <span>Absence déclarée par l'enseignant</span>
                    </div>
                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center space-x-1">
                      <span>Voir les détails du rattrapage</span>
                      <FiChevronRight className="w-4 h-4" />
                    </button>
                  </div>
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
                <p>• Les absences sur les sessions de rattrapage sont automatiquement enregistrées</p>
                <p>• Contactez votre enseignant pour toute question sur vos absences</p>
                <p>• Consultez régulièrement cette page pour suivre les mises à jour</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-gray-600 text-sm">
        <p>Plateforme Étudiant • Système de Gestion des Absences</p>
      </div>
    </div>
  );
}