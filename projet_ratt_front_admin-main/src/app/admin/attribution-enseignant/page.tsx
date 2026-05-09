'use client';

import { useState, useEffect } from 'react';
import { FiCalendar, FiFilter, FiUser, FiBook, FiLayers, FiClock, FiX, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

type Absence = {
  id: number;
  enseignant: { nom: string | null; prenom: string | null };
  departement: { nom: string };
  classe: { nom: string };
  motif: string;
  date: string; // ISO date
};

export default function AdminAbsences() {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [filteredAbsences, setFilteredAbsences] = useState<Absence[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterDate, setFilterDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const loadAbsences = async () => {
      try {
        const res = await fetch('/api/absences/all');
        if (res.ok) {
          const data: Absence[] = await res.json();
          setAbsences(data);
          setFilteredAbsences(data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des absences:', error);
      } finally {
        setLoading(false);
      }
    };
    loadAbsences();
  }, []);

  useEffect(() => {
    let result = [...absences];

    if (filterDate) {
      result = result.filter(a => a.date === filterDate);
    }

    result.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    setFilteredAbsences(result);
  }, [absences, sortOrder, filterDate]);

  const getStatusColor = (date: string) => {
    const absenceDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (absenceDate < today) {
      return 'bg-gray-100 text-gray-700 border-gray-300';
    } else if (absenceDate.toDateString() === today.toDateString()) {
      return 'bg-orange-100 text-orange-700 border-orange-300';
    } else {
      return 'bg-blue-100 text-blue-700 border-blue-300';
    }
  };

  const getStatusText = (date: string) => {
    const absenceDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (absenceDate < today) {
      return 'Passée';
    } else if (absenceDate.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else {
      return 'À venir';
    }
  };

  // Fonction pour générer les dates du mois actuel avec navigation
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days = [];
    
    // Ajouter les jours du mois précédent pour compléter la première semaine
    const firstDayOfWeek = firstDay.getDay();
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        date: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isOtherMonth: true,
        hasAbsence: absences.some(a => a.date === date.toISOString().split('T')[0])
      });
    }
    
    // Ajouter les jours du mois actuel
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      days.push({
        date: date.toISOString().split('T')[0],
        isCurrentMonth: true,
        isOtherMonth: false,
        hasAbsence: absences.some(a => a.date === date.toISOString().split('T')[0])
      });
    }
    
    // Ajouter les jours du mois suivant pour compléter la dernière semaine
    const totalCells = 42; // 6 semaines de 7 jours
    const nextMonthDays = totalCells - days.length;
    
    for (let day = 1; day <= nextMonthDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push({
        date: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isOtherMonth: true,
        hasAbsence: absences.some(a => a.date === date.toISOString().split('T')[0])
      });
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    setFilterDate('');
  };

  const calendarDays = getCalendarDays();

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* En-tête */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-xl">
          <FiCalendar className="text-blue-600 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Absences</h1>
          <p className="text-gray-600">Suivi des déclarations d'absence des enseignants</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Colonne de gauche - Calendrier et Filtres */}
        <div className="xl:col-span-1 space-y-6">
          {/* Calendrier */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
          >
            {/* En-tête du calendrier avec navigation */}
            <div className="flex items-center justify-between mb-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Mois précédent"
              >
                <FiChevronLeft className="text-gray-600" />
              </motion.button>

              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                </h3>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Mois suivant"
              >
                <FiChevronRight className="text-gray-600" />
              </motion.button>
            </div>

            {/* Bouton aujourd'hui */}
            <div className="flex justify-center mb-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToToday}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Aujourd'hui
              </motion.button>
            </div>

            {/* En-tête des jours de la semaine */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
                <div key={index} className="text-center text-xs font-medium text-gray-500 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Jours du calendrier */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => {
                const isToday = day.date === new Date().toISOString().split('T')[0];
                const isSelected = day.date === filterDate;
                const isCurrentMonth = !day.isOtherMonth;
                
                return (
                  <motion.button
                    key={index}
                    whileHover={{ scale: isCurrentMonth ? 1.05 : 1 }}
                    whileTap={{ scale: isCurrentMonth ? 0.95 : 1 }}
                    onClick={() => isCurrentMonth && setFilterDate(day.date)}
                    disabled={!isCurrentMonth}
                    className={`
                      relative p-2 text-sm rounded-lg transition-all duration-200
                      ${!isCurrentMonth ? 'text-gray-300 cursor-default' : 'text-gray-700 cursor-pointer'}
                      ${isToday && !isSelected && isCurrentMonth ? 'bg-blue-50 border border-blue-200' : ''}
                      ${isSelected && isCurrentMonth ? 'bg-blue-600 text-white' : ''}
                      ${!isSelected && isCurrentMonth ? 'hover:bg-gray-50' : ''}
                      ${isCurrentMonth ? 'font-medium' : 'font-normal'}
                    `}
                  >
                    {new Date(day.date).getDate()}
                    {day.hasAbsence && isCurrentMonth && (
                      <div className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-blue-500'
                      }`} />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Légende */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Jour avec absence</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                <span>Aujourd'hui</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <span>Autre mois</span>
              </div>
            </div>
          </motion.div>

          {/* Filtres */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiFilter className="text-blue-600" />
              Options de tri
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ordre de tri
                </label>
                <div className="relative">
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white text-gray-900"
                  >
                    <option value="desc">Plus récentes d'abord</option>
                    <option value="asc">Plus anciennes d'abord</option>
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date spécifique
                </label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                />
              </div>

              {(filterDate || sortOrder !== 'desc') && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => {
                    setFilterDate('');
                    setSortOrder('desc');
                  }}
                  className="w-full px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors flex items-center justify-center gap-2 border border-gray-300 rounded-lg hover:border-gray-400"
                >
                  <FiX className="text-sm" />
                  Réinitialiser les filtres
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Colonne de droite - Liste des absences */}
        <div className="xl:col-span-2">
          {/* Statistiques */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FiCalendar className="text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{absences.length}</p>
                  <p className="text-sm text-gray-600">Total absences</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FiClock className="text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {absences.filter(a => new Date(a.date).toDateString() === new Date().toDateString()).length}
                  </p>
                  <p className="text-sm text-gray-600">Aujourd'hui</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FiCalendar className="text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {absences.filter(a => new Date(a.date) > new Date()).length}
                  </p>
                  <p className="text-sm text-gray-600">À venir</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <FiCalendar className="text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {absences.filter(a => new Date(a.date) < new Date()).length}
                  </p>
                  <p className="text-sm text-gray-600">Passées</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Liste des absences */}
          <AnimatePresence>
            {filteredAbsences.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200"
              >
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiCalendar className="text-gray-400 text-2xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {filterDate ? 'Aucune absence pour cette date' : 'Aucune absence déclarée'}
                </h3>
                <p className="text-gray-500">
                  {filterDate ? 'Essayez une autre date ou réinitialisez les filtres' : 'Les déclarations d\'absence apparaîtront ici'}
                </p>
              </motion.div>
            ) : (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-gray-600 mb-4"
                >
                  {filteredAbsences.length} absence{filteredAbsences.length > 1 ? 's' : ''} trouvée{filteredAbsences.length > 1 ? 's' : ''}
                  {filterDate && ` pour le ${new Date(filterDate).toLocaleDateString('fr-FR')}`}
                </motion.div>

                {filteredAbsences.map((absence, index) => (
                  <motion.div
                    key={absence.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                      {/* Informations de l'absence */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg mt-1">
                            <FiUser className="text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {absence.enseignant.prenom} {absence.enseignant.nom}
                            </h3>
                            <div className="flex flex-wrap gap-4 mt-2">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FiLayers className="text-gray-400" />
                                <span>{absence.departement.nom}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FiBook className="text-gray-400" />
                                <span>{absence.classe.nom}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gray-100 rounded-lg mt-1">
                            <FiCalendar className="text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">Motif :</span> {absence.motif}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Date et statut */}
                      <div className="flex flex-col items-start lg:items-end gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(absence.date)}`}>
                          {getStatusText(absence.date)}
                        </span>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(absence.date).toLocaleDateString('fr-FR', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(absence.date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}