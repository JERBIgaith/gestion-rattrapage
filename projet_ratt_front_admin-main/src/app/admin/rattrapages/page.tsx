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
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { FiCalendar, FiList, FiChevronLeft, FiChevronRight, FiCheck, FiX, FiClock, FiMapPin, FiUser } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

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
}

export default function CalendrierAdmin() {
  const [demandesEnAttente, setDemandesEnAttente] = useState<Rattrapage[]>([]);
  const [seancesValidees, setSeancesValidees] = useState<Rattrapage[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [view, setView] = useState<'liste' | 'calendrier'>('liste');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [attenteRes, valideesRes] = await Promise.all([
          fetch('/api/rattrapages/admin'),
          fetch('/api/rattrapages/admin/calendrier')
        ]);
        
        const attenteData = await attenteRes.json();
        const valideesData = await valideesRes.json();
        
        setDemandesEnAttente(attenteData);
        setSeancesValidees(valideesData);
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const refresh = async () => {
    try {
      const [attenteRes, valideesRes] = await Promise.all([
        fetch('/api/rattrapages/admin'),
        fetch('/api/rattrapages/admin/calendrier')
      ]);
      setDemandesEnAttente(await attenteRes.json());
      setSeancesValidees(await valideesRes.json());
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error);
    }
  };

  const groupedDemandes = useMemo(() => {
    const map: Record<string, Rattrapage[]> = {};
    [...demandesEnAttente]
      .sort((a, b) => parseISO(a.dateDebut).getTime() - parseISO(b.dateDebut).getTime())
      .forEach((d) => {
        const key = format(parseISO(d.dateDebut), 'yyyy-MM-dd');
        if (!map[key]) map[key] = [];
        map[key].push(d);
      });
    return map;
  }, [demandesEnAttente]);

  const blocsParCellule = useMemo(() => {
    const map: Record<string, Rattrapage[]> = {};
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

    seancesValidees.forEach((r) => {
      const debut = parseISO(r.dateDebut);
      const fin = parseISO(r.dateFin);
      if (!isValid(debut) || !isValid(fin) || debut >= fin) return;

      days.forEach((day, dayIndex) => {
        const dayStart = startOfDay(day);
        const dayEnd = endOfDay(day);
        if (!(debut < dayEnd && fin > dayStart)) return;

        const startHour = Math.max(8, debut.getHours());
        const endHour = Math.min(18, fin.getHours() + (fin.getMinutes() > 0 ? 1 : 0));

        if (startHour >= endHour || endHour <= 8 || startHour >= 18) return;

        for (let h = startHour; h < endHour; h++) {
          const key = `${dayIndex}-${h}`;
          if (!map[key]) map[key] = [];
          map[key].push(r);
        }
      });
    });
    return map;
  }, [seancesValidees, currentDate]);

  const handleStatut = async (id: number, statut: 'VALIDE' | 'REFUSE') => {
    try {
      await fetch(`/api/rattrapages/${id}/statut`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut }),
      });
      await refresh();
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const goToPreviousWeek = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  };

  const goToNextWeek = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const moisCourant = format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMMM yyyy', { locale: fr });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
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
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Rattrapages</h1>
          <p className="text-gray-600">Validez et visualisez les séances de rattrapage</p>
        </div>
      </div>

      {/* Navigation des vues */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setView('liste')}
              className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                view === 'liste' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FiList className="text-lg" />
              Demandes en attente
              {demandesEnAttente.length > 0 && (
                <span className={`px-2 py-1 text-xs rounded-full ${
                  view === 'liste' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-700'
                }`}>
                  {demandesEnAttente.length}
                </span>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setView('calendrier')}
              className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                view === 'calendrier' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FiCalendar className="text-lg" />
              Calendrier
            </motion.button>
          </div>

          {view === 'calendrier' && (
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToToday}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Aujourd'hui
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* ========== VUE LISTE ========== */}
      <AnimatePresence>
        {view === 'liste' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {Object.keys(groupedDemandes).length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200"
              >
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiCalendar className="text-gray-400 text-2xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune demande en attente</h3>
                <p className="text-gray-500">Les nouvelles demandes apparaîtront ici</p>
              </motion.div>
            ) : (
              Object.entries(groupedDemandes).map(([dateKey, demandes]) => (
                <motion.div
                  key={dateKey}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  <div className="bg-blue-50 px-6 py-4 border-b border-blue-100">
                    <h2 className="text-lg font-semibold text-blue-900 flex items-center gap-2">
                      <FiCalendar className="text-blue-600" />
                      {format(parseISO(dateKey), 'EEEE d MMMM yyyy', { locale: fr })}
                    </h2>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    {demandes.map((d, index) => (
                      <motion.div
                        key={d.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1 space-y-3">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <FiUser className="text-blue-600" />
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {d.enseignant.prenom} {d.enseignant.nom}
                                </h3>
                                <div className="flex flex-wrap gap-4 mt-2">
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiMapPin className="text-gray-400" />
                                    <span>{d.local}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiClock className="text-gray-400" />
                                    <span>
                                      {format(parseISO(d.dateDebut), 'HH:mm')} –{' '}
                                      {format(parseISO(d.dateFin), 'HH:mm')}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleStatut(d.id, 'VALIDE')}
                              className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md"
                              title="Valider la demande"
                            >
                              <FiCheck className="text-lg" />
                            </motion.button>
                            
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleStatut(d.id, 'REFUSE')}
                              className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md"
                              title="Refuser la demande"
                            >
                              <FiX className="text-lg" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== VUE CALENDRIER ========== */}
      <AnimatePresence>
        {view === 'calendrier' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* En-tête du calendrier */}
            <div className="bg-blue-50 px-6 py-4 border-b border-blue-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-xl font-semibold text-blue-900 capitalize flex items-center gap-2">
                  <FiCalendar className="text-blue-600" />
                  {moisCourant}
                </h2>
                
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={goToPreviousWeek}
                    className="p-3 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2"
                    title="Semaine précédente"
                  >
                    <FiChevronLeft className="text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">Précédent</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={goToNextWeek}
                    className="p-3 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2"
                    title="Semaine suivante"
                  >
                    <span className="text-sm font-medium text-gray-700">Suivant</span>
                    <FiChevronRight className="text-gray-600" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Grille du calendrier */}
            <div className="p-6">
              <div className="grid grid-cols-[80px_repeat(7,1fr)] gap-1 bg-gray-100 rounded-2xl overflow-hidden border border-gray-200">
                {/* En-têtes des jours */}
                <div className="bg-gray-50 p-4 rounded-tl-2xl"></div>
                {Array.from({ length: 7 }, (_, i) => {
                  const day = addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), i);
                  const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                  
                  return (
                    <div
                      key={i}
                      className={`bg-gray-50 p-4 text-center border-b border-gray-200 ${
                        i === 6 ? 'rounded-tr-2xl' : ''
                      } ${isToday ? 'bg-blue-50 border-blue-200' : ''}`}
                    >
                      <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-1">
                        {format(day, 'EEE', { locale: fr })}
                      </div>
                      <div className={`text-xl font-bold ${
                        isToday ? 'text-blue-600' : 'text-gray-900'
                      }`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  );
                })}

                {/* Heures et créneaux */}
                {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((hour) => (
                  <div key={hour} className="grid grid-cols-subgrid col-span-8">
                    <div className="bg-gray-50 p-4 text-right border-r border-gray-200 flex items-center justify-end">
                      <span className="text-lg font-semibold text-gray-700">
                        {hour}h
                      </span>
                    </div>
                    
                    {Array.from({ length: 7 }, (_, dayIndex) => {
                      const key = `${dayIndex}-${hour}`;
                      const rattrapages = blocsParCellule[key] || [];
                      const uniques = Array.from(new Set(rattrapages.map((r) => r.id))).map(id =>
                        rattrapages.find(r => r.id === id)!
                      );

                      return (
                        <div
                          key={dayIndex}
                          className="min-h-20 p-1 bg-white border-b border-r border-gray-200 last:border-r-0 relative group hover:bg-gray-50 transition-colors duration-150"
                        >
                          {uniques
                            .filter(r => {
                              const debut = parseISO(r.dateDebut);
                              return Math.max(8, debut.getHours()) === hour;
                            })
                            .map((r, idx) => {
                              const debut = parseISO(r.dateDebut);
                              const fin = parseISO(r.dateFin);
                              const startHour = Math.max(8, debut.getHours());
                              const endHour = Math.min(18, fin.getHours() + (fin.getMinutes() > 0 ? 1 : 0));
                              const height = endHour - startHour;
                              const total = uniques.filter(rr => {
                                const d = parseISO(rr.dateDebut);
                                return Math.max(8, d.getHours()) === hour;
                              }).length;
                              const w = Math.min(100, 100 / total);
                              const left = idx * w;

                              return (
                                <motion.div
                                  key={r.id}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  style={{
                                    position: 'absolute',
                                    left: `${left}%`,
                                    width: `${w}%`,
                                    height: `${height * 5}rem`,
                                  }}
                                  className="bg-gradient-to-br from-green-50 to-green-100 border border-green-300 rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-200 z-10"
                                >
                                  <div className="space-y-1">
                                    <div className="font-bold text-green-900 text-sm leading-tight">
                                      {r.enseignant.prenom} {r.enseignant.nom}
                                    </div>
                                    <div className="text-green-700 text-xs font-medium">
                                      {r.local}
                                    </div>
                                    <div className="text-green-600 text-xs">
                                      {format(debut, 'HH:mm')} – {format(fin, 'HH:mm')}
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          
                          {/* Indicateur de cellule vide */}
                          {rattrapages.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-gray-300 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                Disponible
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Légende */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-300 rounded"></div>
                  <span className="font-medium">Séance validée</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-white border border-gray-300 rounded"></div>
                  <span className="font-medium">Créneau disponible</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-50 border border-blue-200 rounded"></div>
                  <span className="font-medium">Aujourd'hui</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 text-center text-sm text-gray-500"
      >
        <p>Utilisez les icônes <FiCheck className="inline mx-1" /> et <FiX className="inline mx-1" /> pour valider ou refuser les demandes de rattrapage</p>
      </motion.div>
    </div>
  );
}