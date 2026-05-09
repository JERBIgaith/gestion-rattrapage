'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  FaUser, 
  FaRobot, 
  FaPaperPlane, 
  FaSearch, 
  FaLightbulb, 
  FaRegLightbulb,
  FaTrash,
  FaCopy,
  FaThumbsUp,
  FaThumbsDown,
  FaArrowDown,
  FaArrowUp,
  FaExpandAlt,
  FaCompressAlt
} from 'react-icons/fa';
import { 
  FiSend, 
  FiMic, 
  FiMicOff, 
  FiChevronRight, 
  FiSettings,
  FiClock,
  FiMessageSquare,
  FiHelpCircle,
  FiBook,
  FiCalendar,
  FiUsers,
  FiFileText,
  FiMaximize,
  FiMinimize
} from 'react-icons/fi';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  liked?: boolean;
  disliked?: boolean;
}

export default function ChatPage() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [suggestions] = useState([
    "Comment déclarer une absence ?",
    "Comment déposer un cours ?",
    "Comment voir mes rattrapages ?",
    "Comment gérer les présences ?",
    "Quelles sont les dates importantes ?"
  ]);
  const [messageId, setMessageId] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [chatExpanded, setChatExpanded] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollButton(false);
  };

  const scrollToTop = () => {
    chatContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      // Montrer le bouton de scroll si l'utilisateur n'est pas en bas
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isAtBottom);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      chatContainer.addEventListener('scroll', handleScroll);
      return () => chatContainer.removeEventListener('scroll', handleScroll);
    }
  }, []);

  useEffect(() => {
    // Récupérer les messages sauvegardés
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const withDates = parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(withDates);
        setMessageId(parsed.length + 1);
      } catch (e) {
        console.error('Erreur chargement historique:', e);
      }
    }
  }, []);

  useEffect(() => {
    // Sauvegarder l'historique
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { 
      id: messageId, 
      text: input, 
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setMessageId(prev => prev + 1);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: input,
      });
      const reply = await res.text();
      const botMsg: Message = { 
        id: messageId + 1, 
        text: reply, 
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
      setMessageId(prev => prev + 2);
    } catch (err) {
      const errorMsg: Message = { 
        id: messageId + 1, 
        text: '❌ Désolé, je rencontre des difficultés techniques. Veuillez réessayer dans quelques instants.', 
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
      setMessageId(prev => prev + 2);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Voulez-vous vraiment effacer toute la conversation ?')) {
      setMessages([]);
      localStorage.removeItem('chatHistory');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => {
      document.querySelector('input')?.focus();
    }, 100);
  };

  const toggleVoice = () => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'fr-FR';
      
      if (!isListening) {
        recognition.start();
        setIsListening(true);
        
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };
        
        recognition.onerror = () => {
          setIsListening(false);
        };
      }
    } else {
      alert('La reconnaissance vocale n\'est pas supportée par votre navigateur');
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleChatExpanded = () => {
    setChatExpanded(!chatExpanded);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-gradient-to-br from-gray-900 to-gray-800' : 'bg-gradient-to-br from-blue-50 to-indigo-100'}`}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header fixe */}
        <div className={`mb-8 rounded-2xl ${darkMode ? 'bg-gray-800/90 backdrop-blur-sm' : 'bg-white/90 backdrop-blur-sm'} shadow-2xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-200'} sticky top-4 z-10`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-2xl ${darkMode ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} shadow-lg`}>
                <FaRobot className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Assistant IA — Gemini
                  </h1>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${darkMode ? 'bg-green-900/30 text-green-400 border border-green-800' : 'bg-green-100 text-green-800 border border-green-200'}`}>
                    En ligne
                  </span>
                </div>
                <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} flex items-center space-x-2 mt-1`}>
                  <FiMessageSquare className="w-4 h-4" />
                  <span>Assistant intelligent pour la gestion académique - ISET KLIEBIA</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`hidden md:block px-4 py-2 rounded-xl ${darkMode ? 'bg-blue-900/30 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                  {messages.length} message{messages.length !== 1 ? 's' : ''}
                </p>
              </div>
              
              <button
                onClick={toggleDarkMode}
                className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-yellow-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} transition-colors`}
                title={darkMode ? "Mode clair" : "Mode sombre"}
              >
                {darkMode ? <FaLightbulb className="w-5 h-5" /> : <FaRegLightbulb className="w-5 h-5" />}
              </button>
              
              <button
                onClick={clearChat}
                className={`p-3 rounded-xl flex items-center space-x-2 ${darkMode ? 'bg-red-900/30 hover:bg-red-800/40 text-red-400' : 'bg-red-50 hover:bg-red-100 text-red-600'} transition-colors`}
                title="Effacer la conversation"
              >
                <FaTrash className="w-5 h-5" />
                <span className="hidden sm:inline">Effacer</span>
              </button>
              
              <button
                onClick={toggleChatExpanded}
                className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} transition-colors`}
                title={chatExpanded ? "Réduire le chat" : "Agrandir le chat"}
              >
                {chatExpanded ? <FaCompressAlt className="w-5 h-5" /> : <FaExpandAlt className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Contenu principal fixe */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-220px)]">
          {/* Panneau latéral fixe */}
          <div className={`lg:col-span-1 flex flex-col ${chatExpanded ? 'hidden lg:flex' : ''} rounded-2xl ${darkMode ? 'bg-gray-800/90 backdrop-blur-sm' : 'bg-white/90 backdrop-blur-sm'} shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden`}>
            {/* En-tête suggestions */}
            <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center space-x-3 mb-6">
                <div className={`p-2 rounded-lg ${darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                  <FaLightbulb className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Suggestions rapides
                  </h2>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                    Cliquez pour poser une question
                  </p>
                </div>
              </div>
              
              {/* Suggestions avec scroll intégré */}
              <div className="overflow-y-auto max-h-[250px] pr-2">
                <div className="space-y-3">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className={`w-full text-left p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-600' : 'bg-gray-50 hover:bg-white text-gray-700 hover:text-gray-900 border border-gray-200 hover:border-blue-300'} group`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${darkMode ? 'bg-blue-900/30 group-hover:bg-blue-800/40' : 'bg-blue-100 group-hover:bg-blue-200'}`}>
                          <FiChevronRight className={`w-4 h-4 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                        </div>
                        <p className="font-medium text-sm">{suggestion}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Fonctionnalités */}
            <div className="p-6 border-b border-gray-700/50">
              <h3 className={`font-bold mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Fonctionnalités</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-4 rounded-lg text-center ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-100 hover:bg-white'} transition-colors cursor-default`}>
                  <FiBook className={`w-6 h-6 mx-auto mb-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Cours</p>
                </div>
                <div className={`p-4 rounded-lg text-center ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-100 hover:bg-white'} transition-colors cursor-default`}>
                  <FiCalendar className={`w-6 h-6 mx-auto mb-2 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Rattrapages</p>
                </div>
                <div className={`p-4 rounded-lg text-center ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-100 hover:bg-white'} transition-colors cursor-default`}>
                  <FiUsers className={`w-6 h-6 mx-auto mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Présences</p>
                </div>
                <div className={`p-4 rounded-lg text-center ${darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-100 hover:bg-white'} transition-colors cursor-default`}>
                  <FiFileText className={`w-6 h-6 mx-auto mb-2 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Absences</p>
                </div>
              </div>
            </div>
            
            {/* Infos utilisateur */}
            <div className="p-6 mt-auto">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                  <FaUser className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>Ahmed Benall</h3>
                  <p className={`text-sm truncate ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Enseignant</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-green-500' : 'bg-green-600'}`}></div>
                    <p className={`text-xs ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                      Connecté • {formatDate(new Date())}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Panneau de chat (scroll seulement ici) */}
          <div className={`flex flex-col rounded-2xl ${darkMode ? 'bg-gray-800/90 backdrop-blur-sm' : 'bg-white/90 backdrop-blur-sm'} shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} overflow-hidden ${chatExpanded ? 'lg:col-span-4' : 'lg:col-span-3'}`}>
            {/* En-tête chat fixe */}
            <div className={`p-4 border-b ${darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-white/50'} shrink-0`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${darkMode ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'}`}>
                    <FaRobot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Assistant Gemini</h3>
                    <p className={`text-xs flex items-center space-x-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <FiClock className="w-3 h-3" />
                      <span>Temps de réponse : ~2 secondes</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {messages.length > 10 && (
                    <button
                      onClick={scrollToTop}
                      className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}
                      title="Aller en haut"
                    >
                      <FaArrowUp className="w-4 h-4" />
                    </button>
                  )}
                  <button className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                    <FiSettings className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Zone de messages avec scroll */}
            <div 
              ref={chatContainerRef}
              className={`flex-1 overflow-y-auto p-6 ${darkMode ? 'bg-gradient-to-b from-gray-900/10 to-gray-800/10' : 'bg-gradient-to-b from-blue-50/10 to-gray-50/10'} custom-scrollbar`}
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-8 ${darkMode ? 'bg-gradient-to-br from-blue-900/20 to-purple-900/20' : 'bg-gradient-to-br from-blue-100 to-purple-100'} border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <FaRobot className={`w-16 h-16 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                  </div>
                  <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Bienvenue sur votre assistant IA
                  </h3>
                  <p className={`text-center mb-8 max-w-md ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Posez-moi vos questions sur les rattrapages, absences, cours, ou toute autre 
                    information académique. Je suis là pour vous aider !
                  </p>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'} animate-pulse`}></div>
                    <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'} animate-pulse delay-150`}></div>
                    <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-600'} animate-pulse delay-300`}></div>
                    <span className={`ml-2 text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>En attente de votre message...</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 pb-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] lg:max-w-[75%] xl:max-w-[65%] ${msg.sender === 'user' ? 'ml-auto' : ''}`}>
                        <div className={`flex ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                          {/* Avatar */}
                          <div className={`shrink-0 ${msg.sender === 'user' ? 'ml-2' : 'mr-2'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md ${msg.sender === 'user' ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'}`}>
                              {msg.sender === 'user' ? <FaUser className="w-5 h-5" /> : <FaRobot className="w-5 h-5" />}
                            </div>
                          </div>
                          
                          {/* Message Bubble */}
                          <div className="flex-1 min-w-0">
                            <div
                              className={`px-5 py-4 rounded-2xl shadow-lg ${msg.sender === 'user' 
                                ? `${darkMode ? 'bg-gradient-to-r from-blue-700 to-blue-600 text-white' : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'} rounded-tr-none` 
                                : `${darkMode ? 'bg-gray-700/80 text-gray-200' : 'bg-gray-100 text-gray-800'} rounded-tl-none`}`}
                            >
                              <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                              <div className={`flex items-center justify-between mt-3 pt-3 ${msg.sender === 'user' ? 'border-blue-400/20' : 'border-gray-300/20'} border-t`}>
                                <span className={`text-xs ${msg.sender === 'user' 
                                  ? darkMode ? 'text-blue-300' : 'text-blue-200' 
                                  : darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {formatTime(msg.timestamp)}
                                </span>
                                
                                {msg.sender === 'bot' && (
                                  <div className="flex items-center space-x-1">
                                    <button
                                      onClick={() => copyToClipboard(msg.text)}
                                      className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-gray-600 text-gray-400' : 'hover:bg-gray-200 text-gray-600'} transition-colors`}
                                      title="Copier le message"
                                    >
                                      <FaCopy className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      className={`p-1.5 rounded-lg ${msg.liked ? 'text-green-500' : darkMode ? 'hover:bg-gray-600 text-gray-400' : 'hover:bg-gray-200 text-gray-600'} transition-colors`}
                                      title="Utile"
                                    >
                                      <FaThumbsUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      className={`p-1.5 rounded-lg ${msg.disliked ? 'text-red-500' : darkMode ? 'hover:bg-gray-600 text-gray-400' : 'hover:bg-gray-200 text-gray-600'} transition-colors`}
                                      title="Inutile"
                                    >
                                      <FaThumbsDown className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {loading && (
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md`}>
                        <FaRobot className="w-5 h-5" />
                      </div>
                      <div className={`px-5 py-4 rounded-2xl ${darkMode ? 'bg-gray-700/80 text-gray-200' : 'bg-gray-100 text-gray-800'} shadow-lg rounded-tl-none`}>
                        <div className="flex items-center space-x-3">
                          <div className="flex space-x-1">
                            <div className={`w-2.5 h-2.5 rounded-full ${darkMode ? 'bg-gray-400' : 'bg-gray-500'} animate-bounce`}></div>
                            <div className={`w-2.5 h-2.5 rounded-full ${darkMode ? 'bg-gray-400' : 'bg-gray-500'} animate-bounce delay-150`}></div>
                            <div className={`w-2.5 h-2.5 rounded-full ${darkMode ? 'bg-gray-400' : 'bg-gray-500'} animate-bounce delay-300`}></div>
                          </div>
                          <span className="text-sm font-medium">L'assistant réfléchit à votre question...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} className="h-4" />
                </div>
              )}
            </div>

            {/* Bouton scroll to bottom */}
            {showScrollButton && (
              <button
                onClick={scrollToBottom}
                className={`absolute bottom-24 right-6 p-3 rounded-full shadow-xl transition-all duration-300 transform hover:scale-110 active:scale-95 z-10 float-animation ${
                  darkMode 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 border border-gray-700' 
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 border border-gray-300'
                }`}
              >
                <FaArrowDown className="w-5 h-5" />
              </button>
            )}

            {/* Zone de saisie fixe */}
            <div className={`p-4 border-t ${darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-white/50'} shrink-0`}>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <div className="relative">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !loading) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder="Écrivez votre message ici... (Shift+Enter pour sauter une ligne)"
                      className={`w-full pl-12 pr-24 py-4 rounded-xl shadow-lg outline-none transition-all duration-300 resize-none min-h-[60px] max-h-[120px] leading-relaxed
                        ${darkMode 
                          ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30' 
                          : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'}`}
                      disabled={loading}
                      rows={1}
                    />
                    <FaSearch className={`absolute left-4 top-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                    <div className="absolute right-3 bottom-3 flex items-center gap-2">
                      <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {input.length}/1000
                      </span>
                      <div className={`w-2 h-2 rounded-full ${isListening ? 'animate-ping bg-red-500' : 'bg-transparent'}`}></div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleVoice}
                        className={`p-2.5 rounded-lg flex items-center gap-2 ${isListening 
                          ? 'bg-red-100 text-red-600 border border-red-200' 
                          : darkMode 
                            ? 'bg-gray-700 hover:bg-gray-600 text-gray-300 border border-gray-600' 
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200'} transition-colors`}
                        title={isListening ? "Arrêter l'écoute" : "Activer la reconnaissance vocale"}
                      >
                        {isListening ? <FiMicOff className="w-4 h-4" /> : <FiMic className="w-4 h-4" />}
                        <span className="text-xs hidden sm:inline">
                          {isListening ? "Écoute..." : "Parler"}
                        </span>
                      </button>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        <kbd className={`px-1.5 py-0.5 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} mx-0.5`}>Enter</kbd> pour envoyer
                      </p>
                    </div>
                    <button 
                      onClick={() => setInput('')}
                      className={`text-xs ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'} transition-colors`}
                    >
                      Effacer
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className={`h-[60px] px-6 rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 
                    ${loading || !input.trim() 
                      ? darkMode 
                        ? 'bg-gray-700 cursor-not-allowed text-gray-500' 
                        : 'bg-gray-200 cursor-not-allowed text-gray-400'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-blue-500/20'}`}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="hidden sm:inline">Envoi...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <FiSend className="w-5 h-5" />
                      <span className="hidden sm:inline">Envoyer</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer fixe */}
        <div className={`mt-6 text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            <p className="flex items-center space-x-1">
              <FiHelpCircle className="w-4 h-4" />
              <span>L'assistant Gemini utilise l'IA pour vous aider dans vos tâches académiques.</span>
            </p>
            <span className="hidden sm:inline">•</span>
            <p>Version 1.0 • Sécurisé et privé</p>
          </div>
        </div>
      </div>

      {/* Styles globaux */}
      <style jsx global>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.5);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.7);
        }
        
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(75, 85, 99, 0.5);
        }
        
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(75, 85, 99, 0.7);
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        
        .float-animation {
          animation: float 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}