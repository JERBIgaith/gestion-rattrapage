'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  FiLogOut,
  FiHome,
  FiCalendar,
  FiMoon,
  FiSun,
  FiBell,
  FiUserCheck,
  FiBookOpen,
  FiCheck,
  FiUserX,
  FiChevronRight,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiEye,
  FiDownload,
  FiMessageCircle,
  FiAlertCircle,
  FiFileText
} from 'react-icons/fi';

// ✅ Interface pour typer l'utilisateur
interface User {
  id: number;
  role: string; // "ENSEIGNANT" | "ETUDIANT" | "ADMIN"
  email?: string;
  nom?: string;
  prenom?: string;
}

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifList, setShowNotifList] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const notifRef = useRef<HTMLDivElement>(null);

  // Fermer dropdown au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifList(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ✅ Charger l'utilisateur depuis localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const u = JSON.parse(userStr) as User;
          setUser(u);
        } catch (e) {
          console.error('Erreur parsing utilisateur:', e);
          router.push('/login');
        }
      } else {
        router.push('/login');
      }

      const savedTheme = localStorage.getItem('darkMode');
      if (savedTheme === 'true') {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      }
    }
  }, [router]);

  // 🔔 Charger les notifications
  useEffect(() => {
    if (user) {
      fetch(`/api/notifications?userId=${user.id}&role=${user.role}`)
        .then(res => {
          if (!res.ok) throw new Error('Erreur réseau');
          return res.json();
        })
        .then(data => {
          setNotifications(data || []);
          // Calculer les notifications non lues
          const unread = (data || []).filter((notif: any) => !notif.read).length;
          setUnreadCount(unread);
        })
        .catch(err => {
          console.error("Erreur chargement notifications:", err);
          setNotifications([]);
        });
    }
  }, [user]);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // ✅ Déterminer les menus selon le rôle
  const isEnseignant = user?.role === 'ENSEIGNANT';
  const roleLabel = isEnseignant ? 'Enseignant' : 'Étudiant';
  const userName = user?.prenom || user?.email?.split('@')[0] || 'Utilisateur';

  const enseignantMenu = [
    { name: 'Accueil', href: '/espace/enseignant', icon: <FiHome className="text-lg" /> },
    { name: 'Déclarer absence', href: '/espace/enseignant/absences', icon: <FiCalendar className="text-lg" /> },
    { name: 'Mes rattrapages', href: '/espace/enseignant/rattrapage', icon: <FiBookOpen className="text-lg" /> },
    { name: 'Absence étudiant', href: '/espace/enseignant/seance', icon: <FiBookOpen className="text-lg" /> },
    { name: 'Déposer cours', href: '/espace/enseignant/deposer', icon: <FiBookOpen className="text-lg" /> },
    { name: 'Chat bot', href: '/espace/enseignant/chat', icon: <FiBookOpen className="text-lg" /> },
    //{ name: 'message', href: '/espace/enseignant/message', icon: <FiUserCheck className="text-lg" /> },
  ];

  const etudiantMenu = [
    { name: 'Accueil', href: '/espace/etudiant', icon: <FiHome className="text-lg" /> },
    { name: 'Absences', href: '/espace/etudiant/absences', icon: <FiUserCheck className="text-lg" /> },
    { name: 'Rattrapage', href: '/espace/etudiant/rattrapage', icon: <FiUserCheck className="text-lg" /> },
    { name: 'Séance', href: '/espace/etudiant/seance', icon: <FiUserCheck className="text-lg" /> },
    { name: 'Support de cours', href: '/espace/etudiant/chapitres', icon: <FiUserCheck className="text-lg" /> },
    { name: 'Chat bot', href: '/espace/etudiant/chat', icon: <FiUserCheck className="text-lg" /> },
    //{ name: 'message', href: '/espace/etudiant/message', icon: <FiUserCheck className="text-lg" /> },
  ];

  const menuItems = isEnseignant ? enseignantMenu : etudiantMenu;
  const currentPage = menuItems.find(item => item.href === pathname) || menuItems[0];

  // Couleurs selon rôle + dark mode
  const sidebarHeaderBg = darkMode
    ? isEnseignant
      ? 'bg-gradient-to-r from-green-800 to-green-900'
      : 'bg-gradient-to-r from-blue-800 to-blue-900'
    : isEnseignant
      ? 'bg-gradient-to-r from-green-600 to-green-700'
      : 'bg-gradient-to-r from-blue-600 to-blue-700';

  const initialCircleClass = darkMode
    ? isEnseignant
      ? 'bg-green-900 text-green-300'
      : 'bg-blue-900 text-blue-300'
    : isEnseignant
      ? 'bg-green-100 text-green-600'
      : 'bg-blue-100 text-blue-600';

  const titleColor = darkMode
    ? isEnseignant
      ? 'text-green-300'
      : 'text-blue-300'
    : isEnseignant
      ? 'text-green-700'
      : 'text-blue-700';

  const userInitialBg = darkMode
    ? isEnseignant
      ? 'bg-green-700'
      : 'bg-blue-700'
    : isEnseignant
      ? 'bg-green-600'
      : 'bg-blue-600';

  // 💡 Fonctions pour le design amélioré des notifications
  const getNotificationType = (type: string) => {
    if (type.includes('absence')) return 'absence';
    if (type === 'rattrapage') return 'rattrapage';
    if (type === 'cours') return 'cours';
    if (type === 'decision_rattrapage') return 'rattrapage';
    if (type === 'message') return 'message';
    return 'system';
  };

  const getNotificationIcon = (type: string) => {
    const notifType = getNotificationType(type);
    switch (notifType) {
      case 'rattrapage':
        return <FiCalendar className="text-lg" />;
      case 'absence':
        return <FiUserX className="text-lg" />;
      case 'cours':
        return <FiBookOpen className="text-lg" />;
      case 'message':
        return <FiMessageCircle className="text-lg" />;
      default:
        return <FiBell className="text-lg" />;
    }
  };

  const getNotificationColors = (type: string) => {
    const notifType = getNotificationType(type);
    if (darkMode) {
      switch (notifType) {
        case 'rattrapage':
          return {
            bg: 'bg-orange-900/30',
            icon: 'text-orange-400',
            border: 'border-orange-700/50',
            text: 'text-orange-300',
            badge: 'bg-orange-600',
            indicator: 'border-orange-500'
          };
        case 'absence':
          return {
            bg: 'bg-red-900/30',
            icon: 'text-red-400',
            border: 'border-red-700/50',
            text: 'text-red-300',
            badge: 'bg-red-600',
            indicator: 'border-red-500'
          };
        case 'cours':
          return {
            bg: 'bg-green-900/30',
            icon: 'text-green-400',
            border: 'border-green-700/50',
            text: 'text-green-300',
            badge: 'bg-green-600',
            indicator: 'border-green-500'
          };
        case 'message':
          return {
            bg: 'bg-blue-900/30',
            icon: 'text-blue-400',
            border: 'border-blue-700/50',
            text: 'text-blue-300',
            badge: 'bg-blue-600',
            indicator: 'border-blue-500'
          };
        default:
          return {
            bg: 'bg-gray-800',
            icon: 'text-gray-400',
            border: 'border-gray-700',
            text: 'text-gray-300',
            badge: 'bg-gray-600',
            indicator: 'border-gray-500'
          };
      }
    } else {
      switch (notifType) {
        case 'rattrapage':
          return {
            bg: 'bg-orange-50',
            icon: 'text-orange-600',
            border: 'border-orange-200',
            text: 'text-orange-800',
            badge: 'bg-orange-500',
            indicator: 'border-orange-400'
          };
        case 'absence':
          return {
            bg: 'bg-red-50',
            icon: 'text-red-600',
            border: 'border-red-200',
            text: 'text-red-800',
            badge: 'bg-red-500',
            indicator: 'border-red-400'
          };
        case 'cours':
          return {
            bg: 'bg-green-50',
            icon: 'text-green-600',
            border: 'border-green-200',
            text: 'text-green-800',
            badge: 'bg-green-500',
            indicator: 'border-green-400'
          };
        case 'message':
          return {
            bg: 'bg-blue-50',
            icon: 'text-blue-600',
            border: 'border-blue-200',
            text: 'text-blue-800',
            badge: 'bg-blue-500',
            indicator: 'border-blue-400'
          };
        default:
          return {
            bg: 'bg-gray-50',
            icon: 'text-gray-600',
            border: 'border-gray-200',
            text: 'text-gray-800',
            badge: 'bg-gray-500',
            indicator: 'border-gray-400'
          };
      }
    }
  };

  const getNotificationLabel = (type: string) => {
    const notifType = getNotificationType(type);
    switch (notifType) {
      case 'rattrapage': return 'Rattrapage';
      case 'absence': return 'Absence';
      case 'cours': return 'Cours';
      case 'message': return 'Message';
      default: return 'Système';
    }
  };

  const formatNotificationDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `Il y a ${diffMins} min`;
    } else if (diffHours < 24) {
      return `Il y a ${diffHours} h`;
    } else if (diffDays === 1) {
      return 'Hier';
    } else if (diffDays < 7) {
      return `Il y a ${diffDays} j`;
    } else {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    }
  };

  const formatNotificationTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const handleNotificationClick = (notif: any) => {
    // Marquer comme lu
    const updatedNotifications = notifications.map(n => 
      n.id === notif.id ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    
    // Redirection selon le type
    if (notif.type.includes('absence')) {
      if (isEnseignant) {
        router.push('/espace/enseignant/absences');
      } else {
        router.push('/espace/etudiant/absences');
      }
    } else if (notif.type === 'rattrapage' || notif.type === 'decision_rattrapage') {
      if (isEnseignant) {
        router.push('/espace/enseignant/rattrapage');
      } else {
        router.push('/espace/etudiant/rattrapage');
      }
    } else if (notif.type === 'cours') {
      if (isEnseignant) {
        router.push('/espace/enseignant/deposer');
      } else {
        router.push('/espace/etudiant/chapitres');
      }
    } else if (notif.type === 'message') {
      if (isEnseignant) {
        router.push('/espace/enseignant/message');
      } else {
        router.push('/espace/etudiant/message');
      }
    }
    
    setShowNotifList(false);
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }));
    setNotifications(updatedNotifications);
    setUnreadCount(0);
  };

  // ✅ Ne rien afficher tant que user n'est pas chargé
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Sidebar */}
      <aside className={`w-64 border-r shadow-xl flex flex-col fixed left-0 top-0 h-screen z-50 transition-colors duration-300 ${
        darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
      }`}>
        <div className={`p-6 border-b transition-colors duration-300 ${sidebarHeaderBg} ${
          darkMode ? 'border-gray-700' : 'border-gray-100'
        }`}>
          <div className="flex items-center gap-2">
            <div className={`h-10 w-10 ${initialCircleClass} rounded-xl flex items-center justify-center text-xl font-bold`}>
              {isEnseignant ? 'P' : 'É'}
            </div>
            <div>
              <h1 className={`text-xl font-semibold ${titleColor}`}>Espace {roleLabel}</h1>
              <p className="text-white/80 text-xs font-medium">ISET KLIEBIA</p>
            </div>
          </div>
        </div>

        <nav className="p-4 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            {menuItems.map(item => (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium group ${
                  pathname === item.href
                    ? darkMode
                      ? isEnseignant
                        ? 'bg-green-900/30 text-green-300 border border-green-800'
                        : 'bg-blue-900/30 text-blue-300 border border-blue-800'
                      : isEnseignant
                        ? 'bg-green-50 text-green-700 border border-green-100'
                        : 'bg-blue-50 text-blue-700 border border-blue-100'
                    : darkMode
                      ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className={`transition-colors ${
                  pathname === item.href
                    ? darkMode
                      ? isEnseignant ? 'text-green-400' : 'text-blue-400'
                      : isEnseignant ? 'text-green-600' : 'text-blue-600'
                    : darkMode
                      ? 'text-gray-500 group-hover:text-gray-300'
                      : 'text-gray-500 group-hover:text-gray-600'
                }`}>
                  {item.icon}
                </span>
                <span className="font-medium">{item.name}</span>
                {pathname === item.href && (
                  <div className={`w-1.5 h-1.5 rounded-full ml-auto ${
                    darkMode ? (isEnseignant ? 'bg-green-400' : 'bg-blue-400') : (isEnseignant ? 'bg-green-600' : 'bg-blue-600')
                  }`}></div>
                )}
              </a>
            ))}
          </div>

          <div className="space-y-4">
            <button
              onClick={toggleDarkMode}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium group ${
                darkMode ? 'text-gray-300 hover:bg-yellow-500/10' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {darkMode ? <FiSun className="text-lg text-yellow-500" /> : <FiMoon className="text-lg text-gray-400" />}
              <span>{darkMode ? 'Mode clair' : 'Mode sombre'}</span>
            </button>

            <button
              onClick={() => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                router.push('/login');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium group ${
                darkMode ? 'text-gray-300 hover:bg-red-900/30 hover:text-red-400' : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <FiLogOut className={`text-lg ${
                darkMode ? 'text-gray-500 group-hover:text-red-400' : 'text-gray-400 group-hover:text-red-500'
              }`} />
              Déconnexion
            </button>
          </div>
        </nav>

        <div className={`p-4 border-t ${
          darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50/50 border-gray-100'
        }`}>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className={`w-8 h-8 ${userInitialBg} rounded-full flex items-center justify-center`}>
              <span className="text-white text-sm font-bold">{userName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {userName}
              </p>
              <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {roleLabel} • ISET KLIEBIA
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-6 min-h-screen">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {currentPage.name}
              </h1>
              <p className={`mt-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {isEnseignant ? 'Gérez vos cours, absences et rattrapages' : 'Consultez vos absences, rattrapages et supports de cours'}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* 🔔 Notifications dropdown - DESIGN PROFESSIONNEL */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifList(!showNotifList)}
                  className={`relative p-2 rounded-lg transition-all duration-200 ${
                    darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="relative">
                    {notifications.length > 0 ? (
                      <FiBell className={`text-xl ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                    ) : (
                      <FiBell className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                    )}
                    {unreadCount > 0 && (
                      <span className={`absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1.5 flex items-center justify-center text-[10px] font-bold rounded-full border-2 ${
                        darkMode ? 'bg-red-500 text-white border-gray-800' : 'bg-red-500 text-white border-white'
                      }`}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </div>
                </button>

                {/* Dropdown list - DESIGN PROFESSIONNEL */}
                {showNotifList && (
                  <div className={`absolute top-12 -right-4 w-96 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-sm ${
                    darkMode ? 'bg-gray-800/95 border border-gray-700' : 'bg-white/95 border border-gray-200'
                  }`}>
                    {/* Header */}
                    <div className={`px-6 py-4 border-b ${
                      darkMode ? 'border-gray-700 bg-gradient-to-r from-gray-800 to-gray-900' : 'border-gray-200 bg-gradient-to-r from-gray-50 to-white'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                            <FiBell className={`text-lg ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">Notifications</h3>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {notifications.length} notification{notifications.length > 1 ? 's' : ''}
                              {unreadCount > 0 && ` • ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`}
                            </p>
                          </div>
                        </div>
                        {notifications.length > 0 && (
                          <div className={`text-xs px-3 py-1 rounded-full font-medium ${
                            darkMode 
                              ? 'bg-blue-500/20 text-blue-400' 
                              : 'bg-blue-100 text-blue-600'
                          }`}>
                            Toutes
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-[500px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-6">
                          <div className={`p-4 rounded-full mb-4 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-100'}`}>
                            <FiBell className={`text-3xl ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                          </div>
                          <h4 className={`text-lg font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            Aucune notification
                          </h4>
                          <p className={`text-sm text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            Vous serez notifié lorsqu'il y aura du nouveau
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y">
                          {notifications.map((notif, idx) => {
                            const colors = getNotificationColors(notif.type);
                            return (
                              <div 
                                key={idx} 
                                className={`group p-4 transition-all duration-200 cursor-pointer ${
                                  darkMode 
                                    ? 'hover:bg-gray-700/80' 
                                    : 'hover:bg-gray-50'
                                }`}
                                onClick={() => handleNotificationClick(notif)}
                              >
                                <div className="flex items-start gap-3">
                                  {/* Checkbox circle pour lecture */}
                                  <div className="pt-1">
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                      notif.read 
                                        ? darkMode ? 'border-gray-600' : 'border-gray-300'
                                        : colors.indicator
                                    }`}>
                                      {!notif.read && (
                                        <div className={`w-2 h-2 rounded-full ${colors.badge}`}></div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Icon avec type */}
                                  <div className="relative flex-shrink-0">
                                    <div className={`p-3 rounded-xl ${colors.bg} border ${colors.border}`}>
                                      <span className={colors.icon}>
                                        {getNotificationIcon(notif.type)}
                                      </span>
                                    </div>
                                    <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${colors.badge}`}>
                                      <span className="text-[9px] font-bold text-white">
                                        {getNotificationLabel(notif.type).charAt(0)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Contenu */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                      <h4 className={`font-semibold text-sm line-clamp-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                        {getNotificationLabel(notif.type)}
                                      </h4>
                                      <div className="flex items-center gap-2">
                                        <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                          {formatNotificationTime(notif.date)}
                                        </span>
                                        <FiChevronRight className={`text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ${
                                          darkMode ? 'group-hover:text-white' : ''
                                        }`} />
                                      </div>
                                    </div>
                                    
                                    <p className={`text-sm mb-2 line-clamp-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                      {notif.message}
                                    </p>

                                    <div className="flex items-center justify-between">
                                      <span className={`text-xs px-2 py-1 rounded-full ${colors.bg} ${colors.text}`}>
                                        {formatNotificationDate(notif.date)}
                                      </span>
                                      {!notif.read && (
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${colors.badge} text-white`}>
                                          Nouveau
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                      <div className={`px-6 py-4 border-t ${
                        darkMode 
                          ? 'border-gray-700 bg-gray-900/50' 
                          : 'border-gray-200 bg-gray-50/50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <button
                            onClick={markAllAsRead}
                            className={`py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                              darkMode 
                                ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            <FiCheckCircle className="text-base" />
                            Tout marquer comme lu
                          </button>
                          <button
                            onClick={() => setShowNotifList(false)}
                            className={`py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                              darkMode 
                                ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                                : 'bg-blue-500 hover:bg-blue-600 text-white'
                            }`}
                          >
                            Fermer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Date */}
              <div className="text-right">
                <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>ISET KLIEBIA</p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {new Date().toLocaleDateString('fr-FR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>

              {/* Theme toggle */}
              <button
                onClick={toggleDarkMode}
                className={`p-2.5 rounded-xl transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 hover:shadow-lg' 
                    : 'bg-gray-100 hover:bg-gray-200 hover:shadow-lg'
                }`}
                title={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
              >
                {darkMode ? (
                  <FiSun className="text-yellow-500 text-xl" />
                ) : (
                  <FiMoon className="text-gray-600 text-xl" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-lg border p-6 ${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
        }`}>
          {children}
        </div>
      </main>
    </div>
  );
}