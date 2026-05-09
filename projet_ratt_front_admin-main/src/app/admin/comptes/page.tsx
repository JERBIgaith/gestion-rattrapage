// app/admin/comptes/page.tsx
'use client'; //use client k bch testaaml api

import { useState, useEffect } from 'react';
import { 
  AiOutlineCheckCircle, 
  AiOutlineCloseCircle, 
  AiOutlineUser, 
  AiOutlineMail,
  AiOutlineBook,
  AiOutlineTeam,
  AiOutlineCheck,
  AiOutlineClose
} from 'react-icons/ai';
import { motion } from 'framer-motion';
import { FiUserCheck, FiUserX } from 'react-icons/fi';

type User = {
  id: number;
  email: string;
  nom: string | null;
  prenom: string | null;
  role: string;
  matiere?: { nom: string } | null;
  departement?: { nom: string } | null;
};

export default function DecisionComptes() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const data = await res.json();
          setUsers(data.filter((u: any) => u.statut === 'EN_ATTENTE' && u.role !== 'ADMIN'));
        }
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const updateStatut = async (id: number, statut: 'ACTIF' | 'REFUSE') => {
    try {
      await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut }),
      });
      setUsers(users.filter(u => u.id !== id));
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Décision sur les inscriptions</h1>
          <p className="text-gray-600">Validez ou refusez les demandes d'inscription.</p>
        </div>
        <div className="flex justify-center items-center py-16">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">

      {/* En-tête avec statistiques */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FiUserCheck className="text-blue-600 text-2xl" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Validation des Comptes</h1>
            <p className="text-gray-600">Gérez les demandes d'inscription en attente</p>
          </div>
        </div>

        {/* Carte statistique */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-900 font-semibold">
                {users.length} demande{users.length > 1 ? 's' : ''} en attente
              </p>
              <p className="text-blue-700 text-sm">
                {users.filter(u => u.role === 'ENSEIGNANT').length} enseignant(s), 
                {' '}{users.filter(u => u.role === 'ETUDIANT').length} étudiant(s)
              </p>
            </div>
            <div className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center">
              <AiOutlineTeam className="text-blue-600 text-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Liste des demandes */}
      {users.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AiOutlineCheck className="text-green-600 text-3xl" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Tout est à jour !</h3>
          <p className="text-gray-600">Aucune demande d'inscription en attente</p>
          <p className="text-gray-400 text-sm mt-1">Les nouvelles demandes apparaîtront ici automatiquement</p>
        </motion.div>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                
                {/* Informations utilisateur */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${
                      user.role === 'ENSEIGNANT' ? 'bg-purple-100' : 'bg-blue-100'
                    }`}>
                      <AiOutlineUser className={
                        user.role === 'ENSEIGNANT' ? 'text-purple-600' : 'text-blue-600'
                      } />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        {user.prenom || 'Prénom'} {user.nom || 'Nom'}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <AiOutlineMail className="text-gray-400" />
                          <span>{user.email}</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === 'ENSEIGNANT'
                            ? 'bg-purple-100 text-purple-700 border border-purple-200'
                            : 'bg-blue-100 text-blue-700 border border-blue-200'
                        }`}>
                          {user.role === 'ENSEIGNANT' ? '👨‍🏫 Enseignant' : '🎓 Étudiant'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Informations supplémentaires */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    {user.role === 'ENSEIGNANT' && user.matiere && (
                      <div className="flex items-center gap-1">
                        <AiOutlineBook className="text-gray-400" />
                        <span className="font-medium">Matière:</span>
                        <span>{user.matiere.nom}</span>
                      </div>
                    )}

                    {user.role === 'ETUDIANT' && user.departement && (
                      <div className="flex items-center gap-1">
                        <AiOutlineTeam className="text-gray-400" />
                        <span className="font-medium">Département:</span>
                        <span>{user.departement.nom}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 ml-4">
                  {/* Bouton Accepter */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => updateStatut(user.id, 'ACTIF')}
                    className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md group"
                    title="Accepter la demande"
                  >
                    <AiOutlineCheckCircle size={20} />
                  </motion.button>

                  {/* Bouton Refuser */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => updateStatut(user.id, 'REFUSE')}
                    className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md group"
                    title="Refuser la demande"
                  >
                    <AiOutlineCloseCircle size={20} />
                  </motion.button>
                </div>

              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Instructions */}
      {users.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-sm text-gray-500"
        >
          <p>Cliquez sur les icônes pour accepter ou refuser les demandes</p>
        </motion.div>
      )}
    </div>
  );
}