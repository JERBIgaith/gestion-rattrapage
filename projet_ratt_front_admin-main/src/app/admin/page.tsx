// app/admin/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line,
} from 'recharts';
import {
  FiUsers, FiBook, FiLayers, FiTrendingUp, FiActivity,
  FiCalendar, FiDownload, FiRefreshCw, FiEye,
  FiCheckCircle, FiAlertCircle, FiChevronRight,
  FiBarChart2, FiPieChart, FiDatabase, FiGlobe,
  FiShield, FiSettings, FiBell, FiHome,
} from 'react-icons/fi';
import { MdClass } from 'react-icons/md';
import { motion } from 'framer-motion';

type UserRaw = {
  id: number;
  role: string;
  statut: string;
  createdAt?: string;
};

type NotifItem = {
  nom: string;
  action: string;
  type: string;
  date?: string;
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    comptes: 0,
    matieres: 0,
    departements: 0,
    classes: 0,
    etudiants: 0,
    enseignants: 0,
    enAttente: 0,
    rattrapages: 0,
  });
  const [roleDistribution, setRoleDistribution] = useState<{ name: string; value: number; color: string }[]>([]);
  const [recentActivity, setRecentActivity] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [usersRes, matieresRes, depRes, classesRes, rattrapagesRes, notifRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/matieres'),
          fetch('/api/departements'),
          fetch('/api/classes'),
          fetch('/api/rattrapages/admin'),
          fetch('/api/admin/notif-list'),
        ]);

        const users: UserRaw[] = usersRes.ok ? await usersRes.json() : [];
        const matieres = matieresRes.ok ? await matieresRes.json() : [];
        const departements = depRes.ok ? await depRes.json() : [];
        const classes = classesRes.ok ? await classesRes.json() : [];
        const rattrapages = rattrapagesRes.ok ? await rattrapagesRes.json() : [];
        const notifs: NotifItem[] = notifRes.ok ? await notifRes.json() : [];

        const nonAdmin = users.filter(u => u.role !== 'ADMIN');
        const etudiants = users.filter(u => u.role === 'ETUDIANT').length;
        const enseignants = users.filter(u => u.role === 'ENSEIGNANT').length;
        const enAttente = users.filter(u => u.statut === 'EN_ATTENTE' && u.role !== 'ADMIN').length;

        setStats({
          comptes: nonAdmin.length,
          matieres: matieres.length,
          departements: departements.length,
          classes: classes.length,
          etudiants,
          enseignants,
          enAttente,
          rattrapages: rattrapages.length,
        });

        const total = etudiants + enseignants;
        setRoleDistribution([
          { name: 'Étudiants', value: etudiants, color: '#3b82f6' },
          { name: 'Enseignants', value: enseignants, color: '#10b981' },
        ]);

        setRecentActivity(notifs.slice(0, 5));
      } catch (err) {
        console.error('Erreur chargement stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [refreshKey]);

  const chartData = [
    { name: 'Comptes', value: stats.comptes, color: '#3b82f6' },
    { name: 'Matières', value: stats.matieres, color: '#10b981' },
    { name: 'Départements', value: stats.departements, color: '#8b5cf6' },
    { name: 'Classes', value: stats.classes, color: '#f59e0b' },
  ];

  const cardItems = [
    {
      title: 'Comptes Utilisateurs',
      value: stats.comptes,
      icon: <FiUsers className="text-2xl" />,
      color: 'blue',
      description: 'Utilisateurs hors admin',
      sub: `${stats.enAttente} en attente de validation`,
    },
    {
      title: 'Matières',
      value: stats.matieres,
      icon: <FiBook className="text-2xl" />,
      color: 'green',
      description: 'Total des matières',
      sub: 'Actives ce semestre',
    },
    {
      title: 'Départements',
      value: stats.departements,
      icon: <FiLayers className="text-2xl" />,
      color: 'purple',
      description: 'Départements actifs',
      sub: 'Enregistrés dans le système',
    },
    {
      title: 'Classes',
      value: stats.classes,
      icon: <MdClass className="text-2xl" />,
      color: 'amber',
      description: 'Classes disponibles',
      sub: 'Gestion des attributions',
    },
  ];

  const handleRefresh = () => setRefreshKey(prev => prev + 1);

  const handleExport = () => {
    const rows = [
      ['Statistique', 'Valeur'],
      ['Comptes utilisateurs', stats.comptes],
      ['Étudiants', stats.etudiants],
      ['Enseignants', stats.enseignants],
      ['En attente', stats.enAttente],
      ['Matières', stats.matieres],
      ['Départements', stats.departements],
      ['Classes', stats.classes],
      ['Rattrapages en attente', stats.rattrapages],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const colorMap: Record<string, string> = {
    blue: 'blue', green: 'green', purple: 'purple', amber: 'amber',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <FiGlobe className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-600 text-lg" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Chargement du tableau de bord</h3>
            <p className="text-gray-600">Récupération des données en temps réel...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <FiHome className="w-4 h-4" />
              <span>Administration</span>
              <FiChevronRight className="w-4 h-4" />
              <span className="text-blue-700 font-medium">Tableau de bord</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Vue d'ensemble</h1>
            <p className="text-gray-600 mt-1">Statistiques en temps réel de la plateforme</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="p-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
              title="Rafraîchir"
            >
              <FiRefreshCw className="text-gray-600" />
            </button>
            <button
              onClick={handleExport}
              className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <FiDownload />
              <span className="hidden md:inline">Exporter CSV</span>
            </button>
          </div>
        </div>

        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <FiActivity className="text-2xl" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Statistiques en temps réel</h3>
                <p className="text-blue-100">
                  {stats.enAttente > 0
                    ? `${stats.enAttente} compte(s) en attente de validation`
                    : 'Tous les comptes sont traités'}
                </p>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="font-medium">Système actif</span>
              </div>
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg">
                <FiTrendingUp />
                <span>{stats.rattrapages} rattrapage(s) en attente</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cardItems.map((item, index) => {
          const colors: Record<string, { bg: string; text: string; badge: string; border: string }> = {
            blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   badge: 'bg-blue-100 text-blue-700',   border: 'hover:border-blue-300' },
            green:  { bg: 'bg-green-50',  text: 'text-green-600',  badge: 'bg-green-100 text-green-700',  border: 'hover:border-green-300' },
            purple: { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-700', border: 'hover:border-purple-300' },
            amber:  { bg: 'bg-amber-50',  text: 'text-amber-600',  badge: 'bg-amber-100 text-amber-700',  border: 'hover:border-amber-300' },
          };
          const c = colors[item.color];
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className={`bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 ${c.border}`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${c.bg} ${c.text}`}>{item.icon}</div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.badge}`}>
                  {item.value}
                </span>
              </div>
              <p className={`text-4xl font-bold ${c.text}`}>{item.value}</p>
              <h3 className="text-lg font-semibold text-gray-900 mt-1">{item.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{item.description}</p>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Vue d'ensemble</h2>
              <p className="text-gray-600">Répartition des données principales</p>
            </div>
            <FiBarChart2 className="text-blue-600 text-xl" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}
                  formatter={(value) => [value, 'Total']}
                />
                <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={45}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4 pt-4 border-t border-gray-100">
            {chartData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-gray-600">{item.name}</span>
                <span className="font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Distribution des rôles</h2>
              <p className="text-gray-600">Répartition par type d'utilisateur</p>
            </div>
            <FiPieChart className="text-purple-600 text-xl" />
          </div>
          <div className="h-48 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={75}
                  paddingAngle={5} dataKey="value"
                >
                  {roleDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} utilisateurs`, name]}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-2">
            {roleDistribution.map((role, i) => {
              const total = roleDistribution.reduce((s, r) => s + r.value, 0);
              return (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                    <span className="text-sm text-gray-700">{role.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{role.value}</span>
                    <span className="text-xs text-gray-500">
                      ({total > 0 ? Math.round((role.value / total) * 100) : 0}%)
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-sm font-medium text-gray-700">Total</span>
              <span className="font-bold text-gray-900">{stats.comptes}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Activité récente</h2>
            <p className="text-gray-600">Dernières notifications du système</p>
          </div>
          <FiEye className="text-gray-500 text-xl" />
        </div>

        {recentActivity.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <FiBell className="mx-auto text-3xl mb-2" />
            <p>Aucune activité récente</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((item, i) => {
              const typeColors: Record<string, string> = {
                COMPTE: 'bg-blue-100 text-blue-600',
                RATTRAPAGE: 'bg-orange-100 text-orange-600',
                ABSENCE: 'bg-red-100 text-red-600',
              };
              const color = typeColors[item.type] || 'bg-gray-100 text-gray-600';
              return (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${color}`}>
                      {item.type === 'COMPTE' ? <FiUsers /> : item.type === 'RATTRAPAGE' ? <FiCalendar /> : <FiAlertCircle />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{item.nom}</p>
                      <p className="text-sm text-gray-500">{item.action}</p>
                    </div>
                  </div>
                  {item.date && (
                    <span className="text-xs text-gray-400">
                      {new Date(item.date).toLocaleDateString('fr-FR')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Footer */}
      <div className="text-center text-gray-400 text-xs">
        <p>© {new Date().getFullYear()} Plateforme d'Administration ISET KLIEBIA</p>
        <p className="mt-1">Données actualisées à chaque chargement</p>
      </div>
    </div>
  );
}
