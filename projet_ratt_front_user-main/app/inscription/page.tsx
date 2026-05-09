'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AiOutlineMail, AiOutlineLock, AiOutlineUser, AiOutlineBook, AiOutlineTeam } from 'react-icons/ai';

type Item = { id: number; nom: string };

export default function InscriptionPage() {
  const [role, setRole] = useState<'ETUDIANT' | 'ENSEIGNANT'>('ETUDIANT');
  const [matieres, setMatieres] = useState<Item[]>([]);
  const [departements, setDepartements] = useState<Item[]>([]);
  const [formData, setFormData] = useState({
    email: '', password: '', nom: '', prenom: '', selectedId: '',
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const [m, d] = await Promise.all([
          fetch('/api/matieres').then(r => r.json()),
          fetch('/api/departements').then(r => r.json()),
        ]);
        setMatieres(m);
        setDepartements(d);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload: any = {
      ...formData,
      role,
      statut: 'EN_ATTENTE',
    };

    if (role === 'ENSEIGNANT') {
      payload.matiereId = Number(formData.selectedId);
      delete payload.departementId;
    } else {
      payload.departementId = Number(formData.selectedId);
      delete payload.matiereId;
    }

    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert('Inscription envoyée ! En attente de validation.');
      router.push('/login');
    } else {
      alert('Erreur lors de l\'inscription.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Section Gauche - Formulaire */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* En-tête ITBS */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">IT</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">iset kliebia</h1>
                <p className="text-blue-600 font-semibold">Institut Technologique</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mt-4">Création de Compte</h2>
            <p className="text-gray-600 mt-2">Inscrivez-vous selon votre rôle</p>
          </div>

          {/* Sélecteur de rôle */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setRole('ETUDIANT')}
              className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 ${
                role === 'ETUDIANT'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Étudiant
            </button>
            <button
              onClick={() => setRole('ENSEIGNANT')}
              className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 ${
                role === 'ENSEIGNANT'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Enseignant
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Champs de base */}
            <div className="space-y-4">
              <div className="relative group">
                <AiOutlineUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  name="nom"
                  type="text"
                  placeholder="Nom"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="relative group">
                <AiOutlineUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  name="prenom"
                  type="text"
                  placeholder="Prénom"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="relative group">
                <AiOutlineMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  name="email"
                  type="email"
                  placeholder="votre.email@itbs.tn"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="relative group">
                <AiOutlineLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  name="password"
                  type="password"
                  placeholder="Mot de passe"
                  className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400"
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Sélecteur dynamique */}
            <div className="relative group">
              {role === 'ENSEIGNANT' ? (
                <>
                  <AiOutlineBook className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <select
                    name="selectedId"
                    className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400 appearance-none"
                    onChange={handleChange}
                    required
                  >
                    <option value="" className="text-gray-500">Sélectionner une matière</option>
                    {matieres.map((m) => (
                      <option key={m.id} value={m.id} className="text-gray-800">{m.nom}</option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <AiOutlineTeam className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <select
                    name="selectedId"
                    className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 text-gray-800 bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 group-hover:border-blue-400 appearance-none"
                    onChange={handleChange}
                    required
                  >
                    <option value="" className="text-gray-500">Sélectionner un département</option>
                    {departements.map((d) => (
                      <option key={d.id} value={d.id} className="text-gray-800">{d.nom}</option>
                    ))}
                  </select>
                </>
              )}
            </div>

            {/* Bouton de soumission */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-blue-500/25 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Inscription...</span>
                </>
              ) : (
                <>
                  <AiOutlineUser className="text-xl" />
                  <span>S'inscrire</span>
                </>
              )}
            </button>
          </form>

          {/* Lien de connexion */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 text-sm">
              Déjà un compte ?{' '}
              <a href="/login" className="text-blue-600 font-medium hover:text-blue-700 hover:underline">
                Se connecter
              </a>
            </p>
            <p className="text-gray-500 text-sm mt-4">
              © 2024 iset kliebia - Tous droits réservés
            </p>
          </div>
        </div>
      </div>

      {/* Section Droite - Informations */}
      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 relative">
        <div className="absolute inset-0 bg-black/20"></div>
        
        <div className="relative z-10 h-full flex items-center justify-center p-12">
          <div className="text-white text-center max-w-lg">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-8">
              {role === 'ENSEIGNANT' ? (
                <AiOutlineBook className="text-3xl text-white" />
              ) : (
                <AiOutlineTeam className="text-3xl text-white" />
              )}
            </div>
            
            <h3 className="text-4xl font-bold mb-6">
              {role === 'ENSEIGNANT' ? 'Espace Enseignant' : 'Espace Étudiant'}
            </h3>
            <p className="text-blue-100 text-lg mb-8">
              {role === 'ENSEIGNANT' 
                ? 'Rejoignez notre équipe pédagogique et génez vos cours efficacement.'
                : 'Accédez à tous les services académiques de l\'institut.'
              }
            </p>
            
            {/* Points caractéristiques */}
            <div className="space-y-4 text-left">
              {role === 'ENSEIGNANT' ? (
                <>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Gestion des notes et évaluations</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Déclaration d'absences et rattrapages</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Communication avec les étudiants</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Suivi pédagogique personnalisé</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Consultation des notes et emplois du temps</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Inscription aux rattrapages en ligne</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Communication avec les enseignants</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-blue-100">Accès aux ressources pédagogiques</span>
                  </div>
                </>
              )}
            </div>

            {/* Indicateur de slides */}
            <div className="flex justify-center space-x-2 mt-12">
              <div className="w-3 h-3 bg-white rounded-full"></div>
              <div className="w-3 h-3 bg-white/50 rounded-full"></div>
              <div className="w-3 h-3 bg-white/30 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}