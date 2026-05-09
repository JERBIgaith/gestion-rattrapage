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
  FiChevronLeft
} from 'react-icons/fi';

// Interfaces
interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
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
  absences: number;
  rattrapages?: number;
}

interface StatusData {
  name: string;
  value: number;
  color: string;
}

interface ClassData {
  name: string;
  absences: number;
}

// Composant Dashboard uniquement
export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Données pour les slides
  const slides: Slide[] = [
    {
      id: 1,
      title: "Gestion Simplifiée",
      description: "Déclarez vos absences en quelques clics avec notre interface intuitive et moderne",
      image: "📱",
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: 2,
      title: "Suivi en Temps Réel",
      description: "Visualisez l'état de vos demandes et recevez des notifications instantanées",
      image: "⏰",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: 3,
      title: "Statistiques Détaillées",
      description: "Analysez vos absences avec des graphiques interactifs et des rapports complets",
      image: "📊",
      color: "from-green-500 to-emerald-500"
    },
    {
      id: 4,
      title: "Support Intégré",
      description: "Notre assistant IA est là pour répondre à toutes vos questions en temps réel",
      image: "🤖",
      color: "from-orange-500 to-red-500"
    }
  ];

  // Données pour les graphiques
  const monthlyData: ChartData[] = [
    { mois: 'Jan', absences: 4, rattrapages: 2 },
    { mois: 'Fév', absences: 6, rattrapages: 3 },
    { mois: 'Mar', absences: 3, rattrapages: 1 },
    { mois: 'Avr', absences: 8, rattrapages: 4 },
    { mois: 'Mai', absences: 5, rattrapages: 2 },
    { mois: 'Jun', absences: 7, rattrapages: 3 }
  ];

  const statusData: StatusData[] = [
    { name: 'Validées', value: 65, color: '#10B981' },
    { name: 'En attente', value: 20, color: '#F59E0B' },
    { name: 'Refusées', value: 15, color: '#EF4444' }
  ];

  const classData: ClassData[] = [
    { name: 'L1 Info', absences: 12 },
    { name: 'L2 Math', absences: 8 },
    { name: 'L3 Physique', absences: 5 },
    { name: 'M1 Info', absences: 3 },
    { name: 'L2 Chimie', absences: 6 }
  ];

  const trendData: ChartData[] = [
    { semaine: 'S1', absences: 4 },
    { semaine: 'S2', absences: 6 },
    { semaine: 'S3', absences: 3 },
    { semaine: 'S4', absences: 8 },
    { semaine: 'S5', absences: 5 },
    { semaine: 'S6', absences: 7 }
  ];

  // Statistiques
  const stats: Statistic[] = [
    { 
      label: 'Absences ce mois', 
      value: '8', 
      change: '+12%', 
      icon: <FiCalendar className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-blue-500 to-blue-600', 
      trend: 'up' 
    },
    { 
      label: 'Rattrapages prévus', 
      value: '5', 
      change: '-3%', 
      icon: <FiUsers className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-purple-500 to-purple-600', 
      trend: 'down' 
    },
    { 
      label: 'Taux de validation', 
      value: '82%', 
      change: '+5%', 
      icon: <FiCheckCircle className="w-6 h-6" />, 
      color: 'bg-gradient-to-r from-green-500 to-green-600', 
      trend: 'up' 
    },
    { 
      label: 'Temps moyen réponse', 
      value: '2.3j', 
      change: '-0.5j', 
      icon: <FiClock className="w-6 h-6" />, 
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
        if (parsed.role === 'ENSEIGNANT') {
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
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Enseignant</h1>
            <p className="text-gray-600 mt-1">
              Bonjour <span className="font-semibold text-blue-700">
                {user ? `${user.prenom} ${user.nom}` : 'Enseignant'}
              </span>, bienvenue sur votre espace de gestion
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-xl">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="font-semibold text-blue-700">
                  {user ? `${user.prenom.charAt(0)}${user.nom.charAt(0)}` : 'EU'}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user ? `${user.prenom} ${user.nom}` : 'Enseignant'}
                </p>
                <p className="text-xs text-gray-500">
                  {user ? `${user.departement}` : 'iset kliebia'}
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
                  Explorer les fonctionnalités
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
                style={{ width: stat.trend === 'up' ? '75%' : '60%' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Section des graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Graphique en barres */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Absences par mois</h3>
              <p className="text-gray-600">Évolution mensuelle des absences et rattrapages</p>
            </div>
            <FiBarChart2 className="w-6 h-6 text-blue-600" />
          </div>
          <div className="h-64">
            <div className="flex items-end h-48 space-x-4 pt-8">
              {monthlyData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="flex flex-col items-center space-y-1">
                    <div 
                      className="w-10 bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg"
                      style={{ height: `${item.absences * 15}px` }}
                    />
                    {item.rattrapages && (
                      <div 
                        className="w-10 bg-gradient-to-t from-purple-500 to-purple-600 rounded-t-lg"
                        style={{ height: `${item.rattrapages * 15}px` }}
                      />
                    )}
                  </div>
                  <span className="mt-2 text-sm text-gray-600">{item.mois}</span>
                  <span className="text-xs text-gray-500">
                    {item.absences} absences
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-sm text-gray-600">Absences</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded"></div>
                <span className="text-sm text-gray-600">Rattrapages</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graphique circulaire */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Statut des demandes</h3>
              <p className="text-gray-600">Répartition par état de validation</p>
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
                  <div className="text-2xl font-bold text-gray-900">100%</div>
                  <div className="text-sm text-gray-600">Total</div>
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

      {/* Section tendance et classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graphique de tendance */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Tendance hebdomadaire</h3>
              <p className="text-gray-600">Évolution des absences sur 6 semaines</p>
            </div>
            <FiActivity className="w-6 h-6 text-green-600" />
          </div>
          <div className="h-64">
            <div className="flex items-end h-48 space-x-4 pt-8">
              {trendData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-8 bg-gradient-to-t from-green-500 to-emerald-600 rounded-t-lg"
                    style={{ height: `${item.absences * 15}px` }}
                  />
                  <span className="mt-2 text-sm text-gray-600">{item.semaine}</span>
                  <span className="text-xs text-gray-500">{item.absences}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-sm text-gray-600 px-2">
              <span>Semaine 1</span>
              <span>Semaine 6</span>
            </div>
          </div>
        </div>

        {/* Répartition par classe */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Absences par classe</h3>
              <p className="text-gray-600">Répartition des absences sur vos classes</p>
            </div>
            <FiTarget className="w-6 h-6 text-orange-600" />
          </div>
          <div className="space-y-4">
            {classData.map((classe, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                    <FiUsers className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-gray-900">{classe.name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                      style={{ width: `${(classe.absences / 12) * 100}%` }}
                    />
                  </div>
                  <span className="font-bold text-gray-900 min-w-[20px] text-right">
                    {classe.absences}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-blue-900">💡 Conseil</p>
                <p className="text-sm text-blue-700">
                  Planifiez vos rattrapages le mercredi après-midi pour un taux de présence optimal
                </p>
              </div>
              <FiAlertCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="mt-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Actions rapides</h3>
            <p className="text-white/90">Gérez vos absences et rattrapages en un clic</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg flex items-center space-x-2">
              <FiPlus className="w-5 h-5" />
              <span>Déclarer une absence</span>
            </button>
            <button className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/30 shadow-lg flex items-center space-x-2">
              <FiCalendar className="w-5 h-5" />
              <span>Voir le calendrier</span>
            </button>
            <button className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/30 shadow-lg flex items-center space-x-2">
              <FiDownload className="w-5 h-5" />
              <span>Exporter les données</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer simple */}
      <div className="mt-8 text-center text-gray-600 text-sm">
        <p>© 2024 iset kliebia - Plateforme Enseignant • Tableau de Bord v2.1.0</p>
      </div>
    </div>
  );
}