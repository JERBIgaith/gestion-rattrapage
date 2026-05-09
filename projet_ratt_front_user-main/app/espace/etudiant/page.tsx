'use client';

import { useState, useEffect } from 'react';
import { 
  FiCalendar, 
  FiUsers, 
  FiFileText, 
  FiClock, 
  FiAlertCircle, 
  FiCheckCircle, 
  FiXCircle,
  FiSearch,
  FiDownload,
  FiPlus,
  FiTrendingUp,
  FiTrendingDown,
  FiBell,
  FiHome,
  FiBarChart2,
  FiPieChart,
  FiActivity,
  FiTarget,
  FiChevronRight,
  FiChevronLeft,
  FiBook,
  FiBookOpen,
  FiEye,
  FiClipboard,
  FiFile,
  FiPercent
} from 'react-icons/fi';

// Interfaces
interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
  classe: string;
  departement: string;
}

interface Slide {
  id: number;
  title: string;
  description: string;
  image: string;
  color: string;
}

interface Statistic {
  label: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  color: string;
  trend: 'up' | 'down';
}

interface ChartData {
  mois?: string;
  semaine?: string;
  name?: string;
  presence: number;
  absences?: number;
}

interface StatusData {
  name: string;
  value: number;
  color: string;
}

interface ModuleData {
  name: string;
  progress: number;
  enseignants: string;
}

// Composant Dashboard Étudiant
export default function DashboardEtudiant() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Données pour les slides
  const slides: Slide[] = [
    {
      id: 1,
      title: "Suivi Académique",
      description: "Consultez vos notes, absences et le suivi de votre progression académique",
      image: "📚",
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: 2,
      title: "Ressources Pédagogiques",
      description: "Accédez à tous vos cours, chapitres et documents de formation",
      image: "📁",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: 3,
      title: "Votre Emploi du Temps",
      description: "Visualisez votre planning de cours et vos échéances importantes",
      image: "📅",
      color: "from-green-500 to-emerald-500"
    },
    {
      id: 4,
      title: "Support Étudiant",
      description: "Notre équipe pédagogique est à votre disposition pour vous accompagner",
      image: "🎓",
      color: "from-orange-500 to-red-500"
    }
  ];

  // Données pour les graphiques
  const monthlyData: ChartData[] = [
    { mois: 'Jan', presence: 85, absences: 2 },
    { mois: 'Fév', presence: 92, absences: 1 },
    { mois: 'Mar', presence: 78, absences: 4 },
    { mois: 'Avr', presence: 90, absences: 2 },
    { mois: 'Mai', presence: 95, absences: 1 },
    { mois: 'Jun', presence: 88, absences: 2 }
  ];

  const statusData: StatusData[] = [
    { name: 'Présent', value: 88, color: '#10B981' },
    { name: 'Retard', value: 7, color: '#F59E0B' },
    { name: 'Absent', value: 5, color: '#EF4444' }
  ];

  const moduleData: ModuleData[] = [
    { name: 'Algorithmique', progress: 85, enseignants: 'M. Dupont' },
    { name: 'Base de Données', progress: 92, enseignants: 'Mme. Martin' },
    { name: 'Réseaux', progress: 78, enseignants: 'M. Bernard' },
    { name: 'Développement Web', progress: 90, enseignants: 'Mme. Petit' },
    { name: 'Mathématiques', progress: 95, enseignants: 'M. Durand' }
  ];

  const trendData: ChartData[] = [
    { semaine: 'S1', presence: 82 },
    { semaine: 'S2', presence: 85 },
    { semaine: 'S3', presence: 90 },
    { semaine: 'S4', presence: 87 },
    { semaine: 'S5', presence: 92 },
    { semaine: 'S6', presence: 88 }
  ];

  // Statistiques étudiant
  const stats: Statistic[] = [
    { 
      label: 'Taux de présence', 
      value: '88%', 
      change: '+3%', 
      icon: <FiPercent className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-blue-500 to-blue-600', 
      trend: 'up' 
    },
    { 
      label: 'Cours disponibles', 
      value: '24', 
      change: '+2', 
      icon: <FiBook className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-purple-500 to-purple-600', 
      trend: 'up' 
    },
    { 
      label: 'Notes moyennes', 
      value: '14.5/20', 
      change: '+0.8', 
      icon: <FiClipboard className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-green-500 to-green-600', 
      trend: 'up' 
    },
    { 
      label: 'Prochain examen', 
      value: '5j', 
      change: '-2j', 
      icon: <FiCalendar className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-orange-500 to-orange-600', 
      trend: 'down' 
    }
  ];

  // Charger l'utilisateur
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
  }, []);

  // Rotation automatique des slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  // Simuler le chargement des données
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // État de chargement
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de votre tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header simple */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Étudiant</h1>
            <p className="text-gray-600 mt-1">
              Bonjour <span className="font-semibold text-blue-700">
                {user ? `${user.prenom} ${user.nom}` : 'Étudiant'}
              </span>, bienvenue sur votre espace personnel
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-xl">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="font-semibold text-blue-700">
                  {user ? `${user.prenom.charAt(0)}${user.nom.charAt(0)}` : 'ET'}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user ? `${user.prenom} ${user.nom}` : 'Étudiant'}
                </p>
                <p className="text-xs text-gray-500">
                  {user ? `${user.classe} - ${user.departement}` : 'iset kliebia'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slideshow */}
      <div className="relative h-64 mb-8 rounded-2xl overflow-hidden shadow-xl">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.color}`} />
            <div className="relative h-full flex items-center p-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-3">{slide.title}</h2>
                <p className="text-white/90 text-lg max-w-xl">{slide.description}</p>
                <button className="mt-6 px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg">
                  Découvrir mes cours
                </button>
              </div>
              <div className="text-8xl opacity-20">
                {slide.image}
              </div>
            </div>
          </div>
        ))}
        
        {/* Navigation buttons */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
        >
          <FiChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
        >
          <FiChevronRight className="w-6 h-6" />
        </button>
        
        {/* Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide ? 'bg-white w-8' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Statistiques en temps réel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} text-white`}>
                {stat.icon}
              </div>
              <div className={`flex items-center ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {stat.trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
                <span className="ml-1 font-semibold">{stat.change}</span>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-gray-600">{stat.label}</p>
            <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  stat.trend === 'up' ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ width: stat.label.includes('présence') ? '88%' : stat.label.includes('Notes') ? '72%' : '90%' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Section des graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Graphique en barres - Présence */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Présence mensuelle</h3>
              <p className="text-gray-600">Évolution de votre taux de présence</p>
            </div>
            <FiBarChart2 className="w-6 h-6 text-blue-600" />
          </div>
          <div className="h-64">
            <div className="flex items-end h-48 space-x-4 pt-8">
              {monthlyData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-10 bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg"
                    style={{ height: `${item.presence * 1.5}px` }}
                  />
                  {item.absences && (
                    <div 
                      className="w-10 bg-gradient-to-t from-red-500 to-red-600 rounded-t-lg mt-1"
                      style={{ height: `${item.absences * 10}px` }}
                    />
                  )}
                  <span className="mt-2 text-sm text-gray-600">{item.mois}</span>
                  <span className="text-xs text-gray-500">
                    {item.presence}%
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-sm text-gray-600">Présence</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded"></div>
                <span className="text-sm text-gray-600">Absences</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graphique circulaire - Statut */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Statut de présence</h3>
              <p className="text-gray-600">Répartition de votre assiduité</p>
            </div>
            <FiPieChart className="w-6 h-6 text-purple-600" />
          </div>
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-40 h-40">
              <div className="absolute inset-0 rounded-full border-[20px] border-green-500 border-r-transparent border-b-transparent transform rotate-45"></div>
              <div className="absolute inset-0 rounded-full border-[20px] border-yellow-500 border-l-transparent border-t-transparent transform rotate-180"></div>
              <div className="absolute inset-0 rounded-full border-[20px] border-red-500 border-r-transparent border-b-transparent transform rotate-315"></div>
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">88%</div>
                  <div className="text-sm text-gray-600">Présent</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-6 mt-6">
            {statusData.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600">
                  {item.name}: {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section modules et tendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progression par module */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Progression par module</h3>
              <p className="text-gray-600">Votre avancement dans chaque matière</p>
            </div>
            <FiTarget className="w-6 h-6 text-orange-600" />
          </div>
          <div className="space-y-6">
            {moduleData.map((module, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                      <FiBookOpen className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">{module.name}</span>
                      <p className="text-xs text-gray-500">{module.enseignants}</p>
                    </div>
                  </div>
                  <span className="font-bold text-gray-900">
                    {module.progress}%
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                    style={{ width: `${module.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Graphique de tendance hebdomadaire */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Tendance hebdomadaire</h3>
              <p className="text-gray-600">Évolution de votre présence sur 6 semaines</p>
            </div>
            <FiActivity className="w-6 h-6 text-green-600" />
          </div>
          <div className="h-64">
            <div className="flex items-end h-48 space-x-4 pt-8">
              {trendData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-8 bg-gradient-to-t from-green-500 to-emerald-600 rounded-t-lg"
                    style={{ height: `${item.presence * 1.5}px` }}
                  />
                  <span className="mt-2 text-sm text-gray-600">{item.semaine}</span>
                  <span className="text-xs text-gray-500">{item.presence}%</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-sm text-gray-600 px-2">
              <span>Semaine 1</span>
              <span>Semaine 6</span>
            </div>
          </div>
          <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-100 rounded-xl border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-green-900">🎯 Objectif atteint</p>
                <p className="text-sm text-green-700">
                  Vous dépassez l'objectif de présence de 85% sur 4 des 6 dernières semaines
                </p>
              </div>
              <FiCheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Actions rapides étudiant */}
      <div className="mt-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Accès rapide</h3>
            <p className="text-white/90">Accédez à vos ressources pédagogiques en un clic</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/etudiant/chapitres" className="px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg flex items-center space-x-2">
              <FiBook className="w-5 h-5" />
              <span>Voir mes cours</span>
            </a>
            <button className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/30 shadow-lg flex items-center space-x-2">
              <FiCalendar className="w-5 h-5" />
              <span>Emploi du temps</span>
            </button>
            <button className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/30 shadow-lg flex items-center space-x-2">
              <FiClipboard className="w-5 h-5" />
              <span>Mes notes</span>
            </button>
            <button className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/30 shadow-lg flex items-center space-x-2">
              <FiFileText className="w-5 h-5" />
              <span>Documents</span>
            </button>
          </div>
        </div>
      </div>

      {/* Prochains événements */}
      <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">📅 Prochains événements</h3>
          <FiCalendar className="w-6 h-6 text-blue-600" />
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FiFileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Examen Algorithmique</p>
                <p className="text-sm text-gray-600">15 Décembre 2024 - 09:00</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">Dans 5 jours</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl border border-purple-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <FiBook className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Rendu de projet Web</p>
                <p className="text-sm text-gray-600">20 Décembre 2024 - 23:59</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">Dans 10 jours</span>
          </div>
        </div>
      </div>

      {/* Footer simple */}
      <div className="mt-8 text-center text-gray-600 text-sm">
        <p>© 2024 iset kliebia - Plateforme Étudiant • Tableau de Bord v2.1.0</p>
      </div>
    </div>
  );
}