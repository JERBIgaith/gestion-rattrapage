'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  FiPlus, 
  FiClock, 
  FiCheckCircle, 
  FiXCircle, 
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiFilter,
  FiChevronDown,
  FiChevronUp,
  FiTrash2,
  FiEdit2,
  FiEye,
  FiX,
  FiLoader,
  FiArrowLeft
} from 'react-icons/fi';
import { MdSchool, MdClass, MdAccessTime } from 'react-icons/md';

// === TYPES ===
interface User {
  id: number;
  prenom: string;
  nom: string;
  role: string;
}

interface Departement {
  id: number;
  nom: string;
}

interface Classe {
  id: number;
  nom: string;
}

interface Rattrapage {
  id: number;
  enseignant: User;
  departement: Departement;
  classe: Classe;
  local: string;
  dateDebut: string;
  dateFin: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REFUSE';
}

// === FORMULAIRE DE CRÉATION DANS LA MÊME INTERFACE ===
function FormulaireRattrapage({ onSubmitted, onClose }: { onSubmitted: () => void; onClose: () => void }) {
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const LOCAUX = ['1.1', '1.2', '1.3', '2.1', '2.2', '2.3'];

  const [formData, setFormData] = useState({
    departementId: '',
    classeId: '',
    local: '',
    dateDebut: '',
    dateFin: '',
  });

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      setUser(parsed);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    
    setLoadingData(true);
    Promise.all([
      fetch('/api/departements').then(r => r.json()),
      fetch('/api/classes').then(r => r.json()),
    ])
      .then(([deps, cls]) => {
        setDepartements(deps);
        setClasses(cls);
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingData(false));
  }, [user]);

  const toBackendDateTime = (input: string): string => {
    const dt = new Date(input);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}:00`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    // Validation
    if (!formData.dateDebut || !formData.dateFin) {
      alert('Veuillez remplir toutes les dates');
      return;
    }
    
    if (new Date(formData.dateFin) <= new Date(formData.dateDebut)) {
      alert('❌ La date de fin doit être après la date de début.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        enseignantId: user.id.toString(),
        departementId: formData.departementId,
        classeId: formData.classeId,
        local: formData.local,
        dateDebut: toBackendDateTime(formData.dateDebut),
        dateFin: toBackendDateTime(formData.dateFin),
      };

      const res = await fetch('/api/rattrapages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert('✅ Demande envoyée !');
        setFormData({ departementId: '', classeId: '', local: '', dateDebut: '', dateFin: '' });
        onSubmitted();
        onClose();
      } else {
        const errorText = await res.text();
        console.error('Erreur backend:', errorText);
        alert('❌ Erreur lors de la création.');
      }
    } catch (err) {
      alert('Impossible de contacter le serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Header du formulaire */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <div className="flex items-center space-x-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <FiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl font-bold">Nouvelle demande de rattrapage</h2>
            <p className="text-blue-100">Remplissez le formulaire pour planifier une séance</p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        {loadingData ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <FiLoader className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-gray-600">Chargement des données...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Département */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                <MdSchool className="w-5 h-5 text-blue-600" />
                <span>Département</span>
              </label>
              <div className="relative">
                <select
                  value={formData.departementId}
                  onChange={e => setFormData({ ...formData, departementId: e.target.value })}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="" disabled>Sélectionner un département</option>
                  {departements.map(d => (
                    <option key={d.id} value={d.id}>{d.nom}</option>
                  ))}
                </select>
                <MdSchool className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* Classe */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                <MdClass className="w-5 h-5 text-blue-600" />
                <span>Classe</span>
              </label>
              <div className="relative">
                <select
                  value={formData.classeId}
                  onChange={e => setFormData({ ...formData, classeId: e.target.value })}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="" disabled>Sélectionner une classe</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
                <MdClass className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* Local */}
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                <FiMapPin className="w-5 h-5 text-blue-600" />
                <span>Salle de classe</span>
              </label>
              <div className="relative">
                <select
                  value={formData.local}
                  onChange={e => setFormData({ ...formData, local: e.target.value })}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white text-gray-900"
                  required
                >
                  <option value="" disabled>Choisir une salle</option>
                  {LOCAUX.map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <FiMapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* Date et Heure */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <FiCalendar className="w-5 h-5 text-blue-600" />
                  <span>Date et heure de début</span>
                </label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    value={formData.dateDebut}
                    onChange={e => setFormData({ ...formData, dateDebut: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                    required
                  />
                  <FiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <MdAccessTime className="w-5 h-5 text-blue-600" />
                  <span>Date et heure de fin</span>
                </label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    value={formData.dateFin}
                    onChange={e => setFormData({ ...formData, dateFin: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                    required
                  />
                  <MdAccessTime className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <FiLoader className="w-5 h-5 animate-spin" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <FiPlus className="w-5 h-5" />
                    <span>Créer la demande</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// === CARTE DE RATTRAPAGE ===
function CarteRattrapage({ rattrapage, onClick }: { rattrapage: Rattrapage; onClick: () => void }) {
  const getStatusInfo = () => {
    switch (rattrapage.statut) {
      case 'EN_ATTENTE':
        return { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: <FiClock className="w-4 h-4" />, text: 'En attente' };
      case 'VALIDE':
        return { color: 'bg-green-100 text-green-800 border-green-200', icon: <FiCheckCircle className="w-4 h-4" />, text: 'Validée' };
      case 'REFUSE':
        return { color: 'bg-red-100 text-red-800 border-red-200', icon: <FiXCircle className="w-4 h-4" />, text: 'Refusée' };
      default:
        return { color: 'bg-gray-100 text-gray-800 border-gray-200', icon: null, text: 'Inconnu' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg hover:border-blue-300 transition-all duration-300 cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <MdClass className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-900">{rattrapage.classe.nom}</h3>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <MdSchool className="w-4 h-4" />
            <span>{rattrapage.departement.nom}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full border ${statusInfo.color} flex items-center space-x-1`}>
          {statusInfo.icon}
          <span className="text-sm font-medium">{statusInfo.text}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-gray-700">
          <FiMapPin className="w-4 h-4 text-gray-500" />
          <span className="text-sm">Salle <span className="font-semibold">{rattrapage.local}</span></span>
        </div>
        
        <div className="flex items-center space-x-2 text-gray-700">
          <FiCalendar className="w-4 h-4 text-gray-500" />
          <span className="text-sm">
            {format(new Date(rattrapage.dateDebut), 'dd MMM yyyy', { locale: fr })}
          </span>
        </div>
        
        <div className="flex items-center space-x-2 text-gray-700">
          <MdAccessTime className="w-4 h-4 text-gray-500" />
          <span className="text-sm">
            {format(new Date(rattrapage.dateDebut), 'HH:mm')} - {format(new Date(rattrapage.dateFin), 'HH:mm')}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FiUsers className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Demandé par</span>
          </div>
          <span className="text-sm font-medium text-gray-900">
            {rattrapage.enseignant.prenom} {rattrapage.enseignant.nom}
          </span>
        </div>
      </div>
    </div>
  );
}

// === PAGE PRINCIPALE ===
export default function TableauBordEnseignant() {
  const [user, setUser] = useState<User | null>(null);
  const [rattrapages, setRattrapages] = useState<Rattrapage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('TOUS');
  const [showForm, setShowForm] = useState(false);
  const [selectedRattrapage, setSelectedRattrapage] = useState<Rattrapage | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      setUser(parsed);
    }
    setUserLoading(false);
  }, []);

  const chargerRattrapages = () => {
    if (!user) return;
    setLoading(true);
    fetch('/api/rattrapages')
      .then(res => res.json())
      .then((data: Rattrapage[]) => {
        const mesRattrapages = data.filter(r => r.enseignant.id === user.id);
        setRattrapages(mesRattrapages);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) chargerRattrapages();
  }, [user]);

  // Filtrage des rattrapages
  const filteredRattrapages = rattrapages.filter(r => {
    if (selectedStatus === 'TOUS') return true;
    if (selectedStatus === 'EN_ATTENTE') return r.statut === 'EN_ATTENTE';
    if (selectedStatus === 'VALIDE') return r.statut === 'VALIDE';
    if (selectedStatus === 'REFUSE') return r.statut === 'REFUSE';
    return true;
  });

  // Statistiques
  const stats = {
    total: rattrapages.length,
    enAttente: rattrapages.filter(r => r.statut === 'EN_ATTENTE').length,
    valides: rattrapages.filter(r => r.statut === 'VALIDE').length,
    refusees: rattrapages.filter(r => r.statut === 'REFUSE').length,
  };

  const handleCardClick = (rattrapage: Rattrapage) => {
    setSelectedRattrapage(rattrapage);
    setShowDetails(true);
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
        <div className="flex flex-col items-center space-y-4">
          <FiLoader className="w-12 h-12 text-blue-600" />
          <p className="text-gray-600 text-lg">Session expirée ou accès non autorisé.</p>
          <a href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* En-tête principal */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mes séances de rattrapage</h1>
        <p className="text-gray-600 mt-1">
          Bonjour <span className="font-semibold text-blue-700">{user.prenom} {user.nom}</span>, gérez vos demandes de rattrapage
        </p>
      </div>

      {/* Vue principale ou formulaire */}
      {showForm ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire (occupe 2/3 de l'écran sur grand écran) */}
          <div className="lg:col-span-2">
            <FormulaireRattrapage
              onSubmitted={chargerRattrapages}
              onClose={() => setShowForm(false)}
            />
          </div>
          
          {/* Aperçu des statistiques (sur le côté) */}
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Aperçu rapide</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total</span>
                  <span className="font-bold text-gray-900">{stats.total}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FiClock className="w-4 h-4 text-yellow-600" />
                    <span className="text-gray-600">En attente</span>
                  </div>
                  <span className="font-bold text-yellow-700">{stats.enAttente}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FiCheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-gray-600">Validées</span>
                  </div>
                  <span className="font-bold text-green-700">{stats.valides}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FiXCircle className="w-4 h-4 text-red-600" />
                    <span className="text-gray-600">Refusées</span>
                  </div>
                  <span className="font-bold text-red-700">{stats.refusees}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setShowForm(false)}
              className="w-full py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span>Retour à la liste</span>
            </button>
          </div>
        </div>
      ) : (
        /* Vue normale (liste des rattrapages) */
        <>
          {/* Bouton pour créer une nouvelle demande */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex-1">
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <FiPlus className="w-5 h-5" />
                <span>Nouvelle demande</span>
              </button>
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total des demandes</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl">
                  <FiCalendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">En attente</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.enAttente}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-xl">
                  <FiClock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Validées</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.valides}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <FiCheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Refusées</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.refusees}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-xl">
                  <FiXCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-3">
              <FiFilter className="w-5 h-5 text-gray-600" />
              <span className="font-semibold text-gray-700">Filtrer par statut :</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedStatus('TOUS')}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  selectedStatus === 'TOUS'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FiCalendar className="w-4 h-4" />
                <span>Tous ({stats.total})</span>
              </button>
              <button
                onClick={() => setSelectedStatus('EN_ATTENTE')}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  selectedStatus === 'EN_ATTENTE'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FiClock className="w-4 h-4" />
                <span>En attente ({stats.enAttente})</span>
              </button>
              <button
                onClick={() => setSelectedStatus('VALIDE')}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  selectedStatus === 'VALIDE'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FiCheckCircle className="w-4 h-4" />
                <span>Validées ({stats.valides})</span>
              </button>
              <button
                onClick={() => setSelectedStatus('REFUSE')}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all ${
                  selectedStatus === 'REFUSE'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FiXCircle className="w-4 h-4" />
                <span>Refusées ({stats.refusees})</span>
              </button>
            </div>
          </div>

          {/* Liste des rattrapages */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <FiLoader className="w-12 h-12 text-blue-600 animate-spin" />
              <p className="text-gray-600">Chargement de vos demandes...</p>
            </div>
          ) : filteredRattrapages.length === 0 ? (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-12 text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiCalendar className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune demande de rattrapage</h3>
              <p className="text-gray-600 mb-6">
                {selectedStatus === 'TOUS'
                  ? "Vous n'avez pas encore créé de demande de rattrapage."
                  : `Aucune demande ${selectedStatus.toLowerCase()} pour le moment.`}
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300"
              >
                <FiPlus className="w-5 h-5" />
                <span>Créer votre première demande</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRattrapages.map((rattrapage) => (
                <CarteRattrapage
                  key={rattrapage.id}
                  rattrapage={rattrapage}
                  onClick={() => handleCardClick(rattrapage)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal de détails */}
      {showDetails && selectedRattrapage && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Détails de la demande</h2>
                  <p className="text-blue-100">Informations complètes</p>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-gray-900 text-lg">{selectedRattrapage.classe.nom}</h3>
                  <div className={`px-3 py-1 rounded-full flex items-center space-x-2 ${
                    selectedRattrapage.statut === 'EN_ATTENTE' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : selectedRattrapage.statut === 'VALIDE'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedRattrapage.statut === 'EN_ATTENTE' && <FiClock className="w-4 h-4" />}
                    {selectedRattrapage.statut === 'VALIDE' && <FiCheckCircle className="w-4 h-4" />}
                    {selectedRattrapage.statut === 'REFUSE' && <FiXCircle className="w-4 h-4" />}
                    <span className="font-medium">
                      {selectedRattrapage.statut === 'EN_ATTENTE' ? 'En attente' : 
                       selectedRattrapage.statut === 'VALIDE' ? 'Validée' : 'Refusée'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <MdSchool className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Département</p>
                      <p className="font-medium text-gray-900">{selectedRattrapage.departement.nom}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <FiMapPin className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Salle</p>
                      <p className="font-medium text-gray-900">{selectedRattrapage.local}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <FiCalendar className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium text-gray-900">
                        {format(new Date(selectedRattrapage.dateDebut), 'dd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <MdAccessTime className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Horaires</p>
                      <p className="font-medium text-gray-900">
                        {format(new Date(selectedRattrapage.dateDebut), 'HH:mm')} - {format(new Date(selectedRattrapage.dateFin), 'HH:mm')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <FiUsers className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Enseignant</p>
                      <p className="font-medium text-gray-900">
                        {selectedRattrapage.enseignant.prenom} {selectedRattrapage.enseignant.nom}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowDetails(false)}
                className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}