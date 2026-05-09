'use client';

import { useState, useEffect } from 'react';
import { 
  FiCalendar, 
  FiUsers, 
  FiBook, 
  FiFlag,
  FiSend,
  FiCheckCircle,
  FiLoader
} from 'react-icons/fi';
import { MdSchool, MdClass } from 'react-icons/md';

const MOTIFS_STATIQUES = [
  { value: "Maladie", icon: "🤒" },
  { value: "Congé", icon: "🏖️" },
  { value: "Réunion pédagogique", icon: "👨‍🏫" },
  { value: "Formation", icon: "📚" },
  { value: "Autre", icon: "📝" }
];

interface Departement {
  id: number;
  nom: string;
}

interface Classe {
  id: number;
  nom: string;
}

export default function DeclareAbsence() {
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [user, setUser] = useState<{ id: number; prenom?: string; nom?: string } | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  const [formData, setFormData] = useState({
    departementId: '',
    classeId: '',
    motif: '',
    date: '',
  });

  // Charger user depuis localStorage
  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));
    setUserLoading(false);
  }, []);

  // Charger départements + classes
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const [depsRes, classesRes] = await Promise.all([
          fetch('/api/departements'),
          fetch('/api/classes')
        ]);

        const deps = await depsRes.json();
        const cls = await classesRes.json();

        setDepartements(deps);
        setClasses(cls);
      } catch (err) {
        console.error('Erreur fetch:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    setSuccess(false);

    try {
      const url = `/api/absences?enseignantId=${user.id}&departementId=${formData.departementId}&classeId=${formData.classeId}&motif=${encodeURIComponent(formData.motif)}&date=${formData.date}`;

      const res = await fetch(url, { method: 'POST' });

      if (res.ok) {
        setSuccess(true);
        setFormData({
          departementId: '',
          classeId: '',
          motif: '',
          date: '',
        });
        
        // Reset success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert('❌ Erreur lors de la déclaration.');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('❌ Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-green-100 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <FiLoader className="w-12 h-12 text-green-600" />
          <p className="text-gray-600 text-lg">Session expirée ou accès non autorisé.</p>
          <a href="/login" className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors">
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 rounded-2xl mb-4">
          <FiCalendar className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Déclarer une absence
        </h1>
        <p className="text-gray-600">
          Bienvenue, <span className="font-semibold text-green-700">{user.prenom} {user.nom}</span> • Veuillez remplir le formulaire ci-dessous
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center space-x-3 animate-in slide-in-from-top duration-300">
          <FiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-green-800">✅ Absence déclarée avec succès !</p>
            <p className="text-sm text-green-700">Votre absence a été enregistrée dans le système.</p>
          </div>
        </div>
      )}

      {/* Main Form Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <MdSchool className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Formulaire de déclaration</h2>
              <p className="text-gray-600 text-sm">Tous les champs sont obligatoires</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <FiLoader className="w-10 h-10 text-green-600 animate-spin" />
              <p className="text-gray-600">Chargement des données...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Département */}
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <FiUsers className="w-4 h-4 text-green-600" />
                  <span>Département</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.departementId}
                    onChange={(e) => setFormData({ ...formData, departementId: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                    required
                  >
                    <option value="" disabled>Sélectionner un département</option>
                    {departements.map((d) => (
                      <option key={d.id} value={d.id}>{d.nom}</option>
                    ))}
                  </select>
                  <FiUsers className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              {/* Classe */}
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <MdClass className="w-4 h-4 text-green-600" />
                  <span>Classe</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.classeId}
                    onChange={(e) => setFormData({ ...formData, classeId: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                    required
                  >
                    <option value="" disabled>Sélectionner une classe</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nom}</option>
                    ))}
                  </select>
                  <MdClass className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              {/* Motif */}
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <FiFlag className="w-4 h-4 text-green-600" />
                  <span>Motif d'absence</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.motif}
                    onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 appearance-none bg-white"
                    required
                  >
                    <option value="" disabled>Choisir un motif</option>
                    {MOTIFS_STATIQUES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.icon} {m.value}
                      </option>
                    ))}
                  </select>
                  <FiFlag className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              {/* Date */}
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-gray-700 font-semibold">
                  <FiCalendar className="w-4 h-4 text-green-600" />
                  <span>Date d'absence</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                    required
                  />
                  <FiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500 pl-2">Sélectionnez la date où vous serez absent</p>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-3"
                >
                  {submitting ? (
                    <>
                      <FiLoader className="w-5 h-5 animate-spin" />
                      <span>Traitement en cours...</span>
                    </>
                  ) : (
                    <>
                      <FiSend className="w-5 h-5" />
                      <span>Déclarer l'absence</span>
                    </>
                  )}
                </button>
                
                {/* Help Text */}
                <p className="text-center text-gray-500 text-sm mt-4">
                  ⓘ Votre déclaration sera transmise à l'administration et aux étudiants concernés.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Stats Info */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiUsers className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Départements disponibles</p>
              <p className="text-xl font-bold text-gray-900">{departements.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <MdClass className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Classes disponibles</p>
              <p className="text-xl font-bold text-gray-900">{classes.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <FiBook className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Motifs disponibles</p>
              <p className="text-xl font-bold text-gray-900">{MOTIFS_STATIQUES.length}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}