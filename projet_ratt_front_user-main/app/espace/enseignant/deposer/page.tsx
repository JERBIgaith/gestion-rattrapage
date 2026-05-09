'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiFileText,
  FiUpload,
  FiDownload,
  FiBook,
  FiX,
  FiLoader,
  FiSearch,
  FiFilter,
  FiEye,
  FiCalendar,
  FiBookOpen,
  FiInfo,
  FiChevronDown,
  FiCheck
} from 'react-icons/fi';
import { MdSchool, MdClass, MdInsertDriveFile } from 'react-icons/md';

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

interface Chapitre {
  id: number;
  nomChapitre: string;
  nomFichier: string;
  dateDepot: string;
  departement: { id: number; nom: string };
  classe: { id: number; nom: string };
}

export default function GestionChapitres() {
  const [user, setUser] = useState<User | null>(null);
  const [chapitres, setChapitres] = useState<Chapitre[]>([]);
  const [filteredChapitres, setFilteredChapitres] = useState<Chapitre[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    departementId: '',
    classeId: '',
    nomChapitre: '',
    fichier: null as File | null,
  });
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartement, setSelectedDepartement] = useState('');
  const [selectedClasse, setSelectedClasse] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [userLoading, setUserLoading] = useState(true);

  // Charger l'utilisateur
  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      if (parsed.role === 'ENSEIGNANT') {
        setUser(parsed);
      }
    }
    setUserLoading(false);
  }, []);

  // Charger les données
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    Promise.all([
      fetch(`/api/chapitres/enseignant?enseignantId=${user.id}`).then(r => r.json()),
      fetch('/api/departements').then(r => r.json()),
      fetch('/api/classes').then(r => r.json()),
    ])
      .then(([chaps, deps, cls]) => {
        setChapitres(chaps || []);
        setFilteredChapitres(chaps || []);
        setDepartements(deps || []);
        setClasses(cls || []);
      })
      .catch(err => {
        console.error('Erreur chargement données:', err);
      })
      .finally(() => setLoading(false));
  }, [user]);

  // Charger les données existantes lors de la modification
  useEffect(() => {
    if (editId && chapitres.length > 0) {
      const c = chapitres.find(ch => ch.id === editId);
      if (c) {
        setFormData({
          departementId: c.departement.id.toString(),
          classeId: c.classe.id.toString(),
          nomChapitre: c.nomChapitre,
          fichier: null,
        });
      }
    }
  }, [editId, chapitres]);

  // Filtrer les chapitres
  useEffect(() => {
    let filtered = [...chapitres];

    if (searchTerm) {
      filtered = filtered.filter(ch =>
        ch.nomChapitre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ch.nomFichier.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ch.classe.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ch.departement.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDepartement) {
      filtered = filtered.filter(ch => ch.departement.id.toString() === selectedDepartement);
    }

    if (selectedClasse) {
      filtered = filtered.filter(ch => ch.classe.id.toString() === selectedClasse);
    }

    setFilteredChapitres(filtered);
  }, [chapitres, searchTerm, selectedDepartement, selectedClasse]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.departementId || !formData.classeId || !formData.nomChapitre) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const fd = new FormData();
    fd.append('enseignantId', user.id.toString());
    fd.append('departementId', formData.departementId);
    fd.append('classeId', formData.classeId);
    fd.append('nomChapitre', formData.nomChapitre);
    if (formData.fichier) {
      fd.append('fichier', formData.fichier);
    }

    setUploading(true);
    try {
      const url = editId
        ? `/api/chapitres/${editId}`
        : '/api/chapitres/deposer';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: fd,
      });

      if (res.ok) {
        alert(editId ? '✅ Chapitre modifié avec succès !' : '✅ Chapitre déposé avec succès !');
        setFormData({ departementId: '', classeId: '', nomChapitre: '', fichier: null });
        setShowForm(false);
        setEditId(null);
        
        // Recharger les chapitres
        fetch(`/api/chapitres/enseignant?enseignantId=${user.id}`)
          .then(r => r.json())
          .then(data => {
            setChapitres(data || []);
            setFilteredChapitres(data || []);
          });
      } else {
        alert('❌ Erreur lors de l\'opération');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('❌ Impossible de contacter le serveur');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (c: Chapitre) => {
    setEditId(c.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce chapitre ?')) return;
    
    try {
      const res = await fetch(`/api/chapitres/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setChapitres(chapitres.filter(c => c.id !== id));
        setFilteredChapitres(filteredChapitres.filter(c => c.id !== id));
        alert('✅ Chapitre supprimé avec succès !');
      } else {
        alert('❌ Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('❌ Impossible de supprimer le chapitre');
    }
  };

  const handleDownload = (nomFichier: string) => {
    window.open(`/uploads/${nomFichier}`, '_blank');
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedDepartement('');
    setSelectedClasse('');
  };

  const resetForm = () => {
    setFormData({ departementId: '', classeId: '', nomChapitre: '', fichier: null });
    setEditId(null);
    setShowForm(false);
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
      {/* Header avec navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
            <FiBook className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Déposer cours</h1>
            <p className="text-gray-600">
              Gérez vos cours, absences et rattrapages
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-xl">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="font-semibold text-blue-700">
                {user.prenom.charAt(0)}{user.nom.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user.prenom} {user.nom}</p>
              <p className="text-xs text-gray-500">Enseignant</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Mes supports de cours */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-6 mb-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mes supports de cours</h2>
            <p className="text-gray-600">
              Bonjour <span className="font-semibold text-blue-700">{user.prenom} {user.nom}</span>, gérez vos chapitres et supports de cours
            </p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total chapitres</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{chapitres.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <FiBook className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Départements</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{departements.length}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <MdSchool className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Classes</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{classes.length}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <MdClass className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Filtres actifs</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {(searchTerm ? 1 : 0) + (selectedDepartement ? 1 : 0) + (selectedClasse ? 1 : 0)}
              </p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl">
              <FiFilter className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher un chapitre..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50"
              />
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            {(searchTerm || selectedDepartement || selectedClasse) && (
              <button
                onClick={resetFilters}
                className="px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center space-x-2"
              >
                <FiX className="w-4 h-4" />
                <span>Réinitialiser</span>
              </button>
            )}
            <button
              onClick={() => { setEditId(null); setShowForm(true); }}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              <FiPlus className="w-5 h-5" />
              <span>+ Nouveau chapitre</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <select
              value={selectedDepartement}
              onChange={e => setSelectedDepartement(e.target.value)}
              className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-gray-50"
            >
              <option value="">Tous les départements</option>
              {departements.map(d => (
                <option key={d.id} value={d.id}>{d.nom}</option>
              ))}
            </select>
            <MdSchool className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedClasse}
              onChange={e => setSelectedClasse(e.target.value)}
              className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-gray-50"
            >
              <option value="">Toutes les classes</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
            <MdClass className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          <div className="flex items-center justify-end">
            <div className="bg-gray-50 px-4 py-3 rounded-xl">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">{filteredChapitres.length}</span> chapitre{filteredChapitres.length !== 1 ? 's' : ''} trouvé{filteredChapitres.length !== 1 ? 's' : ''}
                {chapitres.length !== filteredChapitres.length && (
                  <span className="text-gray-500"> sur {chapitres.length}</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des chapitres */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <FiBook className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-600" />
          </div>
          <p className="text-gray-600">Chargement de vos chapitres...</p>
        </div>
      ) : filteredChapitres.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-12 text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <FiBookOpen className="w-12 h-12 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">Aucun chapitre trouvé</h3>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            {chapitres.length === 0
              ? "Vous n'avez pas encore déposé de chapitre. Commencez par en ajouter un pour partager vos supports de cours avec vos étudiants."
              : "Aucun chapitre ne correspond à vos critères de recherche. Essayez de modifier vos filtres."}
          </p>
          <button
            onClick={() => { setEditId(null); setShowForm(true); }}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <FiPlus className="w-5 h-5" />
            <span>Ajouter votre premier chapitre</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredChapitres.map(c => (
            <div
              key={c.id}
              className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl group-hover:from-blue-200 group-hover:to-blue-300 transition-all">
                      <FiFileText className="w-6 h-6 text-blue-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 truncate">{c.nomChapitre}</h3>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg border border-blue-100">
                          {c.departement.nom}
                        </span>
                        <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-lg border border-green-100">
                          {c.classe.nom}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleEdit(c)}
                      className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors border border-yellow-100"
                      title="Modifier"
                    >
                      <FiEdit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                      title="Supprimer"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center space-x-3">
                      <MdInsertDriveFile className="w-5 h-5 text-gray-600" />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Fichier :</span>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{c.nomFichier}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(c.nomFichier)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium border border-blue-200"
                    >
                      <FiDownload className="w-4 h-4" />
                      <span>Télécharger</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <div className="flex items-center space-x-1">
                        <FiCalendar className="w-4 h-4" />
                        <span>Déposé le {format(new Date(c.dateDepot), 'dd/MM/yyyy', { locale: fr })}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-green-600">
                      <FiEye className="w-4 h-4" />
                      <span className="font-medium">Disponible</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'ajout/modification - Version améliorée */}
      {showForm && (
        <>
          <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 animate-in fade-in duration-200"
            onClick={() => resetForm()}
          />
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div 
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Modal */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      {editId ? <FiEdit2 className="w-7 h-7" /> : <FiUpload className="w-7 h-7" />}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{editId ? 'Modifier le chapitre' : 'Déposer un nouveau chapitre'}</h2>
                      <p className="text-blue-100/90">Remplissez le formulaire ci-dessous</p>
                    </div>
                  </div>
                  <button
                    onClick={() => resetForm()}
                    className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                  >
                    <FiX className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Département */}
                  <div className="space-y-3">
                    <label className="block text-lg font-semibold text-gray-900">
                      Département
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
                      <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Classe */}
                  <div className="space-y-3">
                    <label className="block text-lg font-semibold text-gray-900">
                      Classe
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
                      <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Nom du chapitre */}
                  <div className="space-y-3">
                    <label className="block text-lg font-semibold text-gray-900">
                      Nom du chapitre
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Ex: Introduction à la programmation, Chapitre 1..."
                        value={formData.nomChapitre}
                        onChange={e => setFormData({ ...formData, nomChapitre: e.target.value })}
                        className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-400"
                        required
                      />
                      <FiBook className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Fichier */}
                  <div className="space-y-3">
                    <label className="block text-lg font-semibold text-gray-900">
                      Fichier PDF
                    </label>
                    <div className="relative">
                      <div 
                        className={`w-full p-8 border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer ${
                          formData.fichier 
                            ? 'border-blue-400 bg-blue-50' 
                            : 'border-gray-300 hover:border-blue-400 bg-gray-50'
                        }`}
                        onClick={() => document.getElementById('file-input')?.click()}
                      >
                        <input
                          id="file-input"
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx"
                          onChange={e => setFormData({ ...formData, fichier: e.target.files?.[0] || null })}
                          className="hidden"
                          required={!editId}
                        />
                        <div className="flex flex-col items-center justify-center space-y-3">
                          <div className="p-3 bg-blue-100 rounded-full">
                            <FiUpload className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="text-center">
                            {formData.fichier ? (
                              <>
                                <p className="font-medium text-blue-700">{formData.fichier.name}</p>
                                <p className="text-sm text-gray-500 mt-1">
                                  {(formData.fichier.size / (1024 * 1024)).toFixed(2)} MB
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="font-medium text-gray-700">Choisir un fichier</p>
                                <p className="text-sm text-gray-500 mt-1">Aucun fichier choisi</p>
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            className="px-4 py-2 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Parcourir les fichiers
                          </button>
                        </div>
                      </div>
                    </div>
                    {editId && (
                      <p className="text-sm text-gray-500 flex items-center space-x-2">
                        <FiInfo className="w-4 h-4" />
                        <span>Laissez vide pour conserver le fichier actuel</span>
                      </p>
                    )}
                    <p className="text-sm text-gray-500">
                      Formats acceptés : PDF, DOC, DOCX, PPT, PPTX (max 10MB)
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 pt-6">
                    <button
                      type="button"
                      onClick={() => resetForm()}
                      className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={uploading}
                      className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-md"
                    >
                      {uploading ? (
                        <>
                          <FiLoader className="w-5 h-5 animate-spin" />
                          <span>Envoi en cours...</span>
                        </>
                      ) : editId ? (
                        <>
                          <FiCheck className="w-5 h-5" />
                          <span>Enregistrer les modifications</span>
                        </>
                      ) : (
                        <>
                          <FiUpload className="w-5 h-5" />
                          <span>Déposer le chapitre</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}