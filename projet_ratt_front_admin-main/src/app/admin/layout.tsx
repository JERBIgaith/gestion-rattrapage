'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  FiLogOut, 
  FiUserCheck,
  FiCalendar,
  FiMoon,
  FiSun,
  FiBell,
  FiUser,
  FiLayers,
  FiSettings,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiChevronRight,
  FiFileText
} from 'react-icons/fi';
import { 
  MdDashboard,
  MdSchool,
  MdSubject,
  MdClass,
  MdAccessTime,
  MdNotifications,
  MdOutlineNotificationsActive
} from 'react-icons/md';

const menuItems = [
  { name: 'Tableau de bord', href: '/admin', icon: <MdDashboard className="text-lg" /> },
  { name: 'Décision comptes', href: '/admin/comptes', icon: <FiUserCheck className="text-lg" /> },
  { name: 'Matières', href: '/admin/matieres', icon: <MdSubject className="text-lg" /> },
  { name: 'Départements', href: '/admin/departements', icon: <FiLayers className="text-lg" /> },
  { name: 'Classes', href: '/admin/classes', icon: <MdClass className="text-lg" /> },
  { name: 'Attribution classes', href: '/admin/attribution', icon: <FiUserCheck className="text-lg" /> },
  { name: 'Absences', href: '/admin/attribution-enseignant', icon: <MdAccessTime className="text-lg" /> },
  { name: 'Justifications', href: '/admin/justifications', icon: <FiFileText className="text-lg" /> },
  { name: 'Rattrapages', href: '/admin/rattrapages', icon: <FiCalendar className="text-lg" /> },
    //{ name: 'message', href: '/admin/message', icon: <FiCalendar className="text-lg" /> },

];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notifList, setNotifList] = useState<{ nom: string; action: string; type: string; date?: string }[]>([]);
  const [showNotifList, setShowNotifList] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const notifRef = useRef<HTMLDivElement>(null);

  // Fermer la liste au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifList(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined' && !localStorage.getItem('isLoggedIn')) {
      router.push('/login');
    }

    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, [router]);

  // 🔔 Charger les notifications (triées par date côté backend)
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const res = await fetch('/api/admin/notif-list');
        if (res.ok) {
          const data = await res.json();
          setNotifList(data);
        }
      } catch (err) {
        console.warn('Erreur chargement notifications:', err);
      }
    };

    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000); // rafraîchir toutes les 30s
    return () => clearInterval(interval);
  }, []);

  // Masquer la liste après consultation des pages concernées
  useEffect(() => {
    if (
      pathname === '/admin/comptes' ||
      pathname === '/admin/rattrapages' ||
      pathname === '/admin/attribution-enseignant'
    ) {
      setNotifList([]);
    }
  }, [pathname]);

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

  const getNotificationIcon = (type: string) => {
    switch(type) {
      case 'RATTRAPAGE':
        return <FiCalendar className="text-xl" />;
      case 'ABSENCE':
        return <MdAccessTime className="text-xl" />;
      case 'COMPTE':
        return <FiUser className="text-xl" />;
      default:
        return <FiBell className="text-xl" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch(type) {
      case 'RATTRAPAGE':
        return {
          bg: darkMode ? 'bg-orange-500/20' : 'bg-orange-50',
          icon: 'text-orange-500',
          border: darkMode ? 'border-orange-500/30' : 'border-orange-100',
          badge: darkMode ? 'bg-orange-500/90' : 'bg-orange-500'
        };
      case 'ABSENCE':
        return {
          bg: darkMode ? 'bg-red-500/20' : 'bg-red-50',
          icon: 'text-red-500',
          border: darkMode ? 'border-red-500/30' : 'border-red-100',
          badge: darkMode ? 'bg-red-500/90' : 'bg-red-500'
        };
      case 'COMPTE':
        return {
          bg: darkMode ? 'bg-blue-500/20' : 'bg-blue-50',
          icon: 'text-blue-500',
          border: darkMode ? 'border-blue-500/30' : 'border-blue-100',
          badge: darkMode ? 'bg-blue-500/90' : 'bg-blue-500'
        };
      default:
        return {
          bg: darkMode ? 'bg-gray-500/20' : 'bg-gray-50',
          icon: 'text-gray-500',
          border: darkMode ? 'border-gray-500/30' : 'border-gray-100',
          badge: darkMode ? 'bg-gray-500/90' : 'bg-gray-500'
        };
    }
  };

  const getNotificationLabel = (type: string) => {
    switch(type) {
      case 'RATTRAPAGE':
        return 'Rattrapage';
      case 'ABSENCE':
        return 'Absence';
      case 'COMPTE':
        return 'Compte';
      default:
        return 'Notification';
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return 'Récemment';
    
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
    } else if (diffDays < 7) {
      return `Il y a ${diffDays} j`;
    } else {
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    }
  };

  const darkModeButton = {
    icon: darkMode ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />,
    text: darkMode ? 'Mode clair' : 'Mode sombre',
    color: darkMode ? 'text-yellow-500 group-hover:text-yellow-400' : 'text-gray-400 group-hover:text-gray-600',
    dotColor: darkMode ? 'bg-yellow-500' : 'bg-gray-500',
    hoverBg: darkMode ? 'hover:bg-yellow-500/10' : 'hover:bg-gray-50'
  };

  if (!mounted)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">Chargement de l'espace admin...</p>
        </div>
      </div>
    );

  const currentPage = menuItems.find(item => item.href === pathname) || menuItems[0];

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 to-gray-800 text-white' 
        : 'bg-gradient-to-br from-gray-50 to-blue-50/30 text-gray-900'
    }`}>
      
      {/* Sidebar */}
      <aside className={`w-64 border-r shadow-xl flex flex-col fixed left-0 top-0 h-screen z-50 transition-colors duration-300 ${
        darkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-100'
      }`}>
        <div className={`p-6 border-b transition-colors duration-300 ${
          darkMode 
            ? 'bg-gradient-to-r from-blue-800 to-blue-900 border-gray-700' 
            : 'bg-gradient-to-r from-blue-600 to-blue-700 border-gray-100'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <MdSchool className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Plateforme Rattrapages</h1>
              <p className="text-blue-100 text-xs font-medium">ISET KLIEBIA</p>
            </div>
          </div>
        </div>

        <nav className="p-4 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                  pathname === item.href
                    ? darkMode
                      ? 'bg-blue-900/30 text-blue-300 border border-blue-800 shadow-sm'
                      : 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm'
                    : darkMode
                    ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className={`transition-colors ${
                  pathname === item.href 
                    ? darkMode ? 'text-blue-400' : 'text-blue-600'
                    : darkMode ? 'text-gray-500 group-hover:text-gray-300' : 'text-gray-400 group-hover:text-gray-600'
                }`}>
                  {item.icon}
                </span>
                <span className="font-medium">{item.name}</span>
                {pathname === item.href && (
                  <div className={`w-1.5 h-1.5 rounded-full ml-auto ${
                    darkMode ? 'bg-blue-400' : 'bg-blue-600'
                  }`}></div>
                )}
              </a>
            ))}
          </div>

          <div className="space-y-4">
            <button
              onClick={toggleDarkMode}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                darkMode 
                  ? 'text-gray-300 hover:bg-yellow-500/10' 
                  : 'text-gray-600 hover:bg-gray-50'
              } ${darkModeButton.hoverBg}`}
            >
              <span className={`transition-colors ${darkModeButton.color}`}>
                {darkModeButton.icon}
              </span>
              <span>{darkModeButton.text}</span>
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <div className={`w-2 h-2 rounded-full ${darkModeButton.dotColor}`}></div>
              </div>
            </button>

            <button
              onClick={() => {
                localStorage.removeItem('isLoggedIn');
                window.location.href = '/login';
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${
                darkMode 
                  ? 'text-gray-300 hover:bg-red-900/30 hover:text-red-400' 
                  : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <FiLogOut className={`text-lg transition-colors ${
                darkMode 
                  ? 'text-gray-500 group-hover:text-red-400' 
                  : 'text-gray-400 group-hover:text-red-500'
              }`} />
              Déconnexion
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              </div>
            </button>
          </div>
        </nav>

        <div className={`p-4 border-t transition-colors duration-300 ${
          darkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-gray-50/50 border-gray-100'
        }`}>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">A</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>Administrateur</p>
              <p className={`text-xs truncate ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>ISET KLIEBIA</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-6 min-h-screen">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold transition-colors duration-300 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {currentPage.name}
              </h1>
              <p className={`mt-1 transition-colors duration-300 ${
                darkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Gestion administrative des rattrapages
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* 🔔 Notification dropdown - DESIGN AMÉLIORÉ */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifList(!showNotifList)}
                  className={`relative p-2 rounded-lg transition-all duration-200 ${
                    darkMode 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="relative">
                    {notifList.length > 0 ? (
                      <MdOutlineNotificationsActive className={`text-xl ${
                        darkMode ? 'text-blue-400' : 'text-blue-600'
                      }`} />
                    ) : (
                      <FiBell className={`text-xl ${
                        darkMode ? 'text-gray-300' : 'text-gray-600'
                      }`} />
                    )}
                    {notifList.length > 0 && (
                      <span className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-xs font-bold rounded-full border-2 ${
                        darkMode 
                          ? 'bg-red-500 text-white border-gray-800' 
                          : 'bg-red-500 text-white border-white'
                      }`}>
                        {notifList.length > 99 ? '99+' : notifList.length}
                      </span>
                    )}
                  </div>
                </button>

                {/* Dropdown notifications - DESIGN PROFESSIONNEL */}
                {showNotifList && (
                  <div className={`absolute top-12 -right-4 w-96 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-sm ${
                    darkMode 
                      ? 'bg-gray-800/95 border border-gray-700' 
                      : 'bg-white/95 border border-gray-200'
                  }`}>
                    {/* Header */}
                    <div className={`px-6 py-4 border-b ${
                      darkMode 
                        ? 'border-gray-700 bg-gradient-to-r from-gray-800 to-gray-900' 
                        : 'border-gray-200 bg-gradient-to-r from-gray-50 to-white'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            darkMode ? 'bg-blue-500/20' : 'bg-blue-100'
                          }`}>
                            <MdNotifications className={`text-lg ${
                              darkMode ? 'text-blue-400' : 'text-blue-600'
                            }`} />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">Notifications</h3>
                            <p className={`text-sm ${
                              darkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              {notifList.length} notification{notifList.length > 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        {notifList.length > 0 && (
                          <div className={`text-xs px-3 py-1 rounded-full ${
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
                      {notifList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-6">
                          <div className={`p-4 rounded-full mb-4 ${
                            darkMode ? 'bg-gray-700/50' : 'bg-gray-100'
                          }`}>
                            <FiBell className={`text-3xl ${
                              darkMode ? 'text-gray-500' : 'text-gray-400'
                            }`} />
                          </div>
                          <h4 className={`text-lg font-medium mb-2 ${
                            darkMode ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            Aucune notification
                          </h4>
                          <p className={`text-sm text-center ${
                            darkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Vous serez notifié lorsqu'il y aura du nouveau
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y">
                          {notifList.map((item, idx) => {
                            const colors = getNotificationColor(item.type);
                            return (
                              <div 
                                key={idx} 
                                className={`group p-5 transition-all duration-200 cursor-pointer ${
                                  darkMode 
                                    ? 'hover:bg-gray-700/80' 
                                    : 'hover:bg-gray-50'
                                }`}
                                onClick={() => {
                                  if (item.type === 'COMPTE') router.push('/admin/comptes');
                                  if (item.type === 'RATTRAPAGE') router.push('/admin/rattrapages');
                                  if (item.type === 'ABSENCE') router.push('/admin/attribution-enseignant');
                                  setShowNotifList(false);
                                }}
                              >
                                <div className="flex items-start gap-4">
                                  {/* Icon avec badge de type */}
                                  <div className="relative flex-shrink-0">
                                    <div className={`p-3 rounded-xl ${colors.bg} border ${colors.border}`}>
                                      <span className={colors.icon}>
                                        {getNotificationIcon(item.type)}
                                      </span>
                                    </div>
                                    <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${colors.badge}`}>
                                      <span className="text-[10px] font-bold text-white">
                                        {item.type.charAt(0)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Contenu */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                      <h4 className={`font-semibold text-base line-clamp-1 ${
                                        darkMode ? 'text-white' : 'text-gray-900'
                                      }`}>
                                        {item.nom}
                                      </h4>
                                      <span className={`text-xs flex-shrink-0 ml-2 ${
                                        darkMode ? 'text-gray-400' : 'text-gray-500'
                                      }`}>
                                        {formatTime(item.date)}
                                      </span>
                                    </div>
                                    
                                    <p className={`text-sm mb-3 line-clamp-2 ${
                                      darkMode ? 'text-gray-300' : 'text-gray-600'
                                    }`}>
                                      {item.action}
                                    </p>

                                    <div className="flex items-center justify-between">
                                      <span className={`text-xs px-3 py-1 rounded-full ${colors.bg} ${colors.icon}`}>
                                        {getNotificationLabel(item.type)}
                                      </span>
                                      <FiChevronRight className={`text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ${
                                        darkMode ? 'group-hover:text-white' : ''
                                      }`} />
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
                    {notifList.length > 0 && (
                      <div className={`px-6 py-4 border-t ${
                        darkMode 
                          ? 'border-gray-700 bg-gray-900/50' 
                          : 'border-gray-200 bg-gray-50/50'
                      }`}>
                        <button
                          onClick={() => {
                            setNotifList([]);
                            setShowNotifList(false);
                          }}
                          className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                            darkMode 
                              ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                          }`}
                        >
                          <FiCheckCircle className="text-lg" />
                          Tout marquer comme lu
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Date et Institution */}
              <div className="text-right">
                <p className={`text-sm font-medium transition-colors duration-300 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  ISET KLIEBIA
                  
                </p>
                <p className={`text-xs transition-colors duration-300 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {new Date().toLocaleDateString('fr-FR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>

              {/* Theme toggle et profil */}
              <div className="flex items-center gap-2">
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
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <FiSettings className="text-white text-lg" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl shadow-lg border p-6 min-h-[75vh] transition-colors duration-300 ${
          darkMode 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-100'
        }`}>
          {children}
        </div>
      </main>
    </div>
  );
}