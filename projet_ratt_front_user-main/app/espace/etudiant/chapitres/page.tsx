// src/app/etudiant/chapitres/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Download, 
  FileText, 
  Calendar, 
  User, 
  BookOpen, 
  Search, 
  Filter,
  ChevronRight,
  Loader2,
  FileIcon
} from 'lucide-react';

interface User {
  id: number;
  role: string;
  departement?: { id: number };
  classe?: { id: number };
}

interface Chapitre {
  id: number;
  nomChapitre: string;
  nomFichier: string;
  cheminFichier: string;
  dateDepot: string;
  enseignant: { prenom: string; nom: string };
}

export default function ChapitresEtudiant() {
  const [user, setUser] = useState<User | null>(null);
  const [chapitres, setChapitres] = useState<Chapitre[]>([]);
  const [filteredChapitres, setFilteredChapitres] = useState<Chapitre[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDownloading, setIsDownloading] = useState<number | null>(null);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) {
      const parsed = JSON.parse(u);
      if (parsed.role === 'ETUDIANT') {
        setUser(parsed);
      }
    }
  }, []);

  useEffect(() => {
    if (!user?.departement?.id || !user?.classe?.id) return;

    fetch(`/api/chapitres/etudiant?departementId=${user.departement.id}&classeId=${user.classe.id}`)
      .then(r => r.json())
      .then(data => {
        setChapitres(data);
        setFilteredChapitres(data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredChapitres(chapitres);
    } else {
      const filtered = chapitres.filter(chapitre =>
        chapitre.nomChapitre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        chapitre.nomFichier.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${chapitre.enseignant.prenom} ${chapitre.enseignant.nom}`.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredChapitres(filtered);
    }
  }, [searchTerm, chapitres]);

  const telecharger = async (id: number, nomFichier: string) => {
    setIsDownloading(id);
    try {
      const res = await fetch(`/api/chapitres/download/${id}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nomFichier;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Erreur lors du téléchargement.');
    } finally {
      setIsDownloading(null);
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📕';
      case 'doc':
      case 'docx': return '📘';
      case 'ppt':
      case 'pptx': return '📙';
      case 'xls':
      case 'xlsx': return '📗';
      case 'txt': return '📄';
      default: return '📁';
    }
  };

  const getFileExtension = (filename: string) => {
    return filename.split('.').pop()?.toUpperCase() || 'FILE';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Étudiant</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-blue-600 font-medium">Chapitres</span>
          </div>
          
          <div className="flex justify-between items-start md:items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Documents de cours
              </h1>
              <p className="text-gray-600">
                Accédez à tous les chapitres partagés par vos enseignants
              </p>
            </div>
            
            <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
              {chapitres.length} document{chapitres.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher un chapitre, un fichier ou un enseignant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">Chargement des chapitres...</p>
          </div>
        ) : filteredChapitres.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
              <FileText className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {searchTerm ? 'Aucun résultat trouvé' : 'Aucun chapitre disponible'}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm 
                ? 'Essayez avec d\'autres termes de recherche'
                : 'Les chapitres partagés par vos enseignants apparaîtront ici'}
            </p>
          </div>
        ) : (
          /* Chapitres Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChapitres.map((chapitre) => (
              <div
                key={chapitre.id}
                className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                <div className="p-6">
                  {/* File Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <span className="text-2xl">{getFileIcon(chapitre.nomFichier)}</span>
                      </div>
                      <div>
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">
                          {getFileExtension(chapitre.nomFichier)}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          {chapitre.nomFichier}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Chapter Info */}
                  <h3 className="font-bold text-lg text-gray-900 mb-3 line-clamp-2">
                    {chapitre.nomChapitre}
                  </h3>

                  {/* Metadata */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>
                        {chapitre.enseignant.prenom} {chapitre.enseignant.nom}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {format(new Date(chapitre.dateDepot), 'dd MMMM yyyy', { locale: fr })}
                      </span>
                    </div>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => telecharger(chapitre.id, chapitre.nomFichier)}
                    disabled={isDownloading === chapitre.id}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:from-blue-700 hover:to-blue-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDownloading === chapitre.id ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Téléchargement...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Télécharger le fichier
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats Footer */}
        {!loading && chapitres.length > 0 && (
          <div className="mt-12 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200">
                <div className="text-2xl font-bold text-blue-600">{chapitres.length}</div>
                <div className="text-sm text-gray-600">Documents totaux</div>
              </div>
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200">
                <div className="text-2xl font-bold text-green-600">
                  {new Set(chapitres.map(c => `${c.enseignant.prenom} ${c.enseignant.nom}`)).size}
                </div>
                <div className="text-sm text-gray-600">Enseignants</div>
              </div>
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200">
                <div className="text-2xl font-bold text-purple-600">
                  {chapitres.reduce((acc, curr) => acc + curr.nomFichier.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Caractères totaux</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {isDownloading && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
          Téléchargement en cours...
        </div>
      )}
    </div>
  );
}