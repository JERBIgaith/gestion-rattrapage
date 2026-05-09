'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  format,
  parseISO,
  startOfWeek,
  addDays,
  startOfDay,
  endOfDay,
  isValid,
  isToday,
  isPast,
  isFuture,
  isSameDay,
  differenceInMinutes,
  getHours,
  getMinutes
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  FiCalendar, 
  FiChevronLeft, 
  FiChevronRight, 
  FiClock, 
  FiMapPin, 
  FiUser, 
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiList,
  FiGrid,
  FiDownload,
  FiPrinter,
  FiSearch,
  FiFilter,
  FiHome,
  FiChevronDown,
  FiChevronUp,
  FiInfo,
  FiBell
} from 'react-icons/fi';

interface User {
  id: number;
  prenom: string;
  nom: string;
}

interface Rattrapage {
  id: number;
  enseignant: User;
  local: string;
  dateDebut: string;
  dateFin: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REFUSE';
  classe?: { nom: string };
  matiere?: string;
}

export default function CalendrierEtudiant() {
  const [user, setUser] = useState<{ departementId: number; classeId: number } | null>(null);
  const [seances, setSeances] = useState<Rattrapage[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedSeances, setExpandedSeances] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        setUser({
          departementId: u.departement.id,
          classeId: u.classe.id,
        });
      } catch (e) {
        console.error('Erreur lecture user', e);
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/rattrapages/etudiant?departementId=${user.departementId}&classeId=${user.classeId}`)
      .then((res) => res.json())
      .then((data) => {
        setSeances(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Erreur:', err);
        setLoading(false);
      });
  }, [user]);

  // Toggle expansion d'une séance
  const toggleSeanceExpansion = (id: number) => {
    setExpandedSeances(prev =>
      prev.includes(id) 
        ? prev.filter(seanceId => seanceId !== id)
        : [...prev, id]
    );
  };

  // Filtrer les séances par recherche
  const filteredSeances = useMemo(() => {
    if (!searchTerm) return seances;
    
    const searchLower = searchTerm.toLowerCase();
    return seances.filter(seance =>
      seance.enseignant.nom.toLowerCase().includes(searchLower) ||
      seance.enseignant.prenom.toLowerCase().includes(searchLower) ||
      seance.local.toLowerCase().includes(searchLower) ||
      seance.matiere?.toLowerCase().includes(searchLower) ||
      seance.classe?.nom.toLowerCase().includes(searchLower)
    );
  }, [seances, searchTerm]);

  // Trier les séances par date
  const sortedSeances = useMemo(() => {
    return [...filteredSeances].sort((a, b) => 
      new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime()
    );
  }, [filteredSeances]);

  // Statistiques
  const stats = useMemo(() => {
    const now = new Date();
    const passed = sortedSeances.filter(s => isPast(parseISO(s.dateDebut))).length;
    const upcoming = sortedSeances.filter(s => isFuture(parseISO(s.dateDebut))).length;
    const today = sortedSeances.filter(s => isToday(parseISO(s.dateDebut))).length;
    const thisWeek = sortedSeances.filter(s => {
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = addDays(weekStart, 6);
      const seanceDate = parseISO(s.dateDebut);
      return seanceDate >= weekStart && seanceDate <= weekEnd;
    }).length;
    
    return { 
      total: sortedSeances.length, 
      passed, 
      upcoming, 
      today,
      thisWeek 
    };
  }, [sortedSeances]);

  // Calculer les données pour le calendrier avec gestion précise du temps
  const calendrierData = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const jours = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    
    // Créer une structure par jour
    const seancesParJour = jours.map(date => ({
      date,
      seances: sortedSeances.filter(seance => 
        isSameDay(parseISO(seance.dateDebut), date)
      )
    }));

    return { jours, seancesParJour };
  }, [sortedSeances, currentDate]);

  // Calculer la position et hauteur d'une séance dans le calendrier
  const getSeancePosition = (dateDebut: string, dateFin: string) => {
    const debut = parseISO(dateDebut);
    const fin = parseISO(dateFin);
    
    // Heures de début et fin en minutes depuis minuit
    const debutMinutes = getHours(debut) * 60 + getMinutes(debut);
    const finMinutes = getHours(fin) * 60 + getMinutes(fin);
    
    // Plage horaire affichée (8h à 19h)
    const debutJour = 8 * 60; // 8h00 en minutes
    const finJour = 19 * 60; // 19h00 en minutes
    
    // Position en pourcentage depuis le haut du calendrier
    const top = ((Math.max(debutMinutes, debutJour) - debutJour) / (finJour - debutJour)) * 100;
    
    // Hauteur en pourcentage
    const height = ((Math.min(finMinutes, finJour) - Math.max(debutMinutes, debutJour)) / (finJour - debutJour)) * 100;
    
    return { top, height: Math.max(height, 3) }; // Hauteur minimale de 3%
  };

  // Heures à afficher dans le calendrier
  const heures = Array.from({ length: 11 }, (_, i) => i + 8); // 8h à 18h

  // Navigation
  const goToPreviousWeek = () => {
    setCurrentDate(prev => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    setCurrentDate(prev => addDays(prev, 7));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const moisCourant = format(currentDate, 'MMMM yyyy', { locale: fr });
  const semaineDebut = format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'd MMM', { locale: fr });
  const semaineFin = format(addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), 6), 'd MMM', { locale: fr });

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case 'VALIDE': return <FiCheckCircle className="w-4 h-4 text-green-600" />;
      case 'EN_ATTENTE': return <FiAlertCircle className="w-4 h-4 text-yellow-600" />;
      case 'REFUSE': return <FiXCircle className="w-4 h-4 text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (statut: string, dateDebut: string) => {
    const isPassed = isPast(parseISO(dateDebut));
    
    if (isPassed) {
      return {
        bg: 'bg-gradient-to-br from-red-50 to-red-100',
        border: 'border-red-300',
        text: 'text-red-800',
        badge: 'bg-red-100 text-red-700'
      };
    }
    
    switch (statut) {
      case 'VALIDE': 
        return {
          bg: 'bg-gradient-to-br from-green-50 to-green-100',
          border: 'border-green-300',
          text: 'text-green-800',
          badge: 'bg-green-100 text-green-700'
        };
      case 'EN_ATTENTE': 
        return {
          bg: 'bg-gradient-to-br from-yellow-50 to-yellow-100',
          border: 'border-yellow-300',
          text: 'text-yellow-800',
          badge: 'bg-yellow-100 text-yellow-700'
        };
      case 'REFUSE': 
        return {
          bg: 'bg-gradient-to-br from-red-50 to-red-100',
          border: 'border-red-300',
          text: 'text-red-800',
          badge: 'bg-red-100 text-red-700'
        };
      default: 
        return {
          bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
          border: 'border-blue-300',
          text: 'text-blue-800',
          badge: 'bg-blue-100 text-blue-700'
        };
    }
  };

  const getDuration = (debut: Date, fin: Date) => {
    const totalMinutes = differenceInMinutes(fin, debut);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  };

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
              <h1 className="text-3xl font-bold text-gray-900">Mes Rattrapages</h1>
              <p className="text-gray-600">
                Gérez et consultez toutes vos séances de rattrapage
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center space-x-2">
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
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <FiCalendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Aujourd'hui</p>
                <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <FiClock className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cette semaine</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <FiBell className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">À venir</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcoming}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-xl">
                <FiAlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Passées</p>
                <p className="text-2xl font-bold text-gray-900">{stats.passed}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <FiXCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Contrôles */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par enseignant, matière, salle..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FiList className="w-5 h-5" />
                  <span>Liste</span>
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                    viewMode === 'calendar' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FiGrid className="w-5 h-5" />
                  <span>Calendrier</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-gray-800 capitalize">
              {viewMode === 'calendar' 
                ? `Semaine du ${semaineDebut} au ${semaineFin}` 
                : `Toutes les séances (${sortedSeances.length})`}
            </h2>
            
            <div className="flex items-center gap-3">
              {viewMode === 'calendar' && (
                <>
                  <button
                    onClick={goToPreviousWeek}
                    className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    <FiChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={goToToday}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Aujourd'hui
                  </button>
                  <button
                    onClick={goToNextWeek}
                    className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    <FiChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600">Chargement de vos séances...</p>
        </div>
      ) : viewMode === 'calendar' ? (
        /* Vue Calendrier avec gestion précise du temps */
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="grid grid-cols-[80px_repeat(7,1fr)] gap-0">
            {/* Colonne des heures */}
            <div className="border-r border-gray-200 bg-gray-50">
              <div className="h-16 border-b border-gray-200"></div>
              {heures.map(heure => (
                <div 
                  key={heure} 
                  className="h-20 border-b border-gray-200 flex items-start justify-end pr-3 pt-2"
                >
                  <div className="text-sm font-medium text-gray-600">
                    {heure}h
                  </div>
                </div>
              ))}
            </div>

            {/* Colonnes des jours */}
            {calendrierData.jours.map((day, dayIndex) => {
              const isDayToday = isToday(day);
              const seancesDuJour = calendrierData.seancesParJour[dayIndex].seances;
              
              return (
                <div key={dayIndex} className="border-r border-gray-200 last:border-r-0 relative">
                  {/* En-tête jour */}
                  <div className={`h-16 border-b border-gray-200 p-4 ${
                    isDayToday ? 'bg-blue-50' : 'bg-gray-50'
                  }`}>
                    <div className="text-center">
                      <div className="text-sm font-semibold text-gray-600 mb-1">
                        {format(day, 'EEE', { locale: fr }).toUpperCase()}
                      </div>
                      <div className={`text-xl font-bold ${
                        isDayToday 
                          ? 'w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto' 
                          : 'text-gray-900'
                      }`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  </div>

                  {/* Zone des séances (hauteur fixe) */}
                  <div 
                    className="relative" 
                    style={{ 
                      height: `${heures.length * 80}px`, // 80px par heure
                      minHeight: '880px'
                    }}
                  >
                    {/* Grille des heures (lignes horizontales) */}
                    {heures.map((heure, heureIndex) => (
                      <div 
                        key={heureIndex} 
                        className="absolute left-0 right-0 border-t border-gray-100"
                        style={{ top: `${heureIndex * 80}px` }}
                      />
                    ))}

                    {/* Séances positionnées précisément */}
                    {seancesDuJour.map((seance) => {
                      const debut = parseISO(seance.dateDebut);
                      const fin = parseISO(seance.dateFin);
                      const isPassed = isPast(debut);
                      const colors = getStatusColor(seance.statut, seance.dateDebut);
                      
                      // Calculer position et hauteur exactes
                      const position = getSeancePosition(seance.dateDebut, seance.dateFin);
                      
                      // Convertir pourcentage en pixels (basé sur la hauteur totale)
                      const topPx = (position.top / 100) * (heures.length * 80);
                      const heightPx = (position.height / 100) * (heures.length * 80);

                      return (
                        <div
                          key={seance.id}
                          style={{
                            position: 'absolute',
                            top: `${topPx}px`,
                            left: '4px',
                            right: '4px',
                            height: `${Math.max(heightPx, 40)}px`, // Hauteur minimale de 40px
                          }}
                          className={`${colors.bg} ${colors.border} border rounded-lg p-2 overflow-hidden shadow-sm transition-all hover:shadow-md`}
                        >
                          <div className="flex flex-col h-full">
                            <div className="flex items-start justify-between mb-1">
                              <div className="font-semibold text-xs truncate flex-1">
                                {seance.enseignant.prenom} {seance.enseignant.nom.charAt(0)}.
                              </div>
                              {getStatusIcon(seance.statut)}
                            </div>
                            <div className="text-[10px] text-gray-600 mb-1 truncate">
                              {seance.local}
                            </div>
                            <div className="text-[10px] font-medium text-gray-700 mt-auto">
                              {format(debut, 'HH:mm')} - {format(fin, 'HH:mm')}
                              <span className="ml-1 text-gray-500">
                                ({getDuration(debut, fin)})
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Légende */}
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div>
                <span className="text-gray-600">Séance validée</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded"></div>
                <span className="text-gray-600">En attente</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-100 border border-red-300 rounded"></div>
                <span className="text-gray-600">Passée/Refusée</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
                <span className="text-gray-600">Aujourd'hui</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Vue Liste complète */
        <div className="space-y-4">
          {sortedSeances.length === 0 ? (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-12 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <FiCalendar className="w-12 h-12 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Aucune séance trouvée</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {searchTerm 
                  ? "Aucune séance ne correspond à votre recherche. Essayez d'autres termes."
                  : "Vous n'avez aucune séance de rattrapage programmée pour le moment."}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300"
                >
                  Voir toutes les séances
                </button>
              )}
            </div>
          ) : (
            sortedSeances.map((seance) => {
              const debut = parseISO(seance.dateDebut);
              const fin = parseISO(seance.dateFin);
              const isPassed = isPast(debut);
              const isExpanded = expandedSeances.includes(seance.id);
              const colors = getStatusColor(seance.statut, seance.dateDebut);

              return (
                <div
                  key={seance.id}
                  className={`bg-white rounded-2xl border shadow-lg overflow-hidden transition-all duration-300 ${
                    colors.border
                  }`}
                >
                  <div className={`p-6 ${colors.bg}`}>
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className={`p-3 rounded-xl ${isPassed ? 'bg-red-200' : 'bg-blue-200'}`}>
                              <FiClock className={`w-6 h-6 ${isPassed ? 'text-red-600' : 'text-blue-600'}`} />
                            </div>
                            <div>
                              <div className="flex items-center space-x-3">
                                <h3 className="text-xl font-bold">
                                  {seance.matiere || 'Séance de rattrapage'}
                                </h3>
                                <div className="flex items-center space-x-2">
                                  {getStatusIcon(seance.statut)}
                                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors.badge}`}>
                                    {isPassed ? 'Passée' : 
                                      seance.statut === 'VALIDE' ? 'Validée' :
                                      seance.statut === 'EN_ATTENTE' ? 'En attente' : 'Refusée'}
                                  </span>
                                </div>
                              </div>
                              <p className="text-gray-600 mt-1">
                                {format(debut, 'EEEE d MMMM yyyy', { locale: fr })}
                                <span className="ml-2 font-medium">
                                  ({format(debut, 'HH:mm')} - {format(fin, 'HH:mm')})
                                </span>
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => toggleSeanceExpansion(seance.id)}
                            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                          >
                            {isExpanded ? 
                              <FiChevronUp className="w-5 h-5" /> : 
                              <FiChevronDown className="w-5 h-5" />
                            }
                          </button>
                        </div>

                        {/* Informations principales */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="p-3 bg-white/50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiUser className="w-5 h-5 text-gray-500" />
                              <div>
                                <p className="text-sm text-gray-600">Enseignant</p>
                                <p className="font-medium">
                                  {seance.enseignant.prenom} {seance.enseignant.nom}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="p-3 bg-white/50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiClock className="w-5 h-5 text-gray-500" />
                              <div>
                                <p className="text-sm text-gray-600">Durée</p>
                                <p className="font-medium">
                                  {getDuration(debut, fin)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="p-3 bg-white/50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiMapPin className="w-5 h-5 text-gray-500" />
                              <div>
                                <p className="text-sm text-gray-600">Salle</p>
                                <p className="font-medium">{seance.local}</p>
                              </div>
                            </div>
                          </div>

                          <div className="p-3 bg-white/50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FiCalendar className="w-5 h-5 text-gray-500" />
                              <div>
                                <p className="text-sm text-gray-600">Classe</p>
                                <p className="font-medium">
                                  {seance.classe?.nom || 'Non spécifiée'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Détails supplémentaires (expandés) */}
                        {isExpanded && (
                          <div className="mt-6 pt-6 border-t border-gray-300/50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="p-4 bg-white/70 rounded-lg">
                                <h4 className="font-semibold mb-2">Informations détaillées</h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">ID Séance:</span>
                                    <span className="font-mono font-medium">{seance.id}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Heure exacte début:</span>
                                    <span className="font-medium">{format(debut, 'HH:mm:ss')}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Heure exacte fin:</span>
                                    <span className="font-medium">{format(fin, 'HH:mm:ss')}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="p-4 bg-white/70 rounded-lg">
                                <h4 className="font-semibold mb-2">Actions</h4>
                                <div className="flex flex-wrap gap-2">
                                  <button className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium">
                                    Ajouter au calendrier
                                  </button>
                                  <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                                    Partager
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Conseils */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FiInfo className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-2">💡 Conseils pratiques</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <p className="font-medium mb-1">Lecture du calendrier:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Chaque séance occupe l'espace proportionnel à sa durée</li>
                  <li>Une séance de 10h à 13h occupe 3 créneaux horaires</li>
                  <li>Les séances passées sont en rouge</li>
                </ul>
              </div>
              <div>
                <p className="font-medium mb-1">Gestion des séances:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Cliquez sur une séance pour plus de détails</li>
                  <li>Utilisez la recherche pour filtrer</li>
                  <li>Exportez votre calendrier pour planning</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-gray-600 text-sm">
        <p>iset kliebia • Calendrier des Rattrapages • Mise à jour en temps réel</p>
        <p className="mt-1 text-xs text-gray-500">
          {viewMode === 'calendar' 
            ? `Affichage semaine: ${semaineDebut} - ${semaineFin}` 
            : `Affichage liste: ${sortedSeances.length} séance${sortedSeances.length !== 1 ? 's' : ''}`}
        </p>
      </div>
    </div>
  );
}