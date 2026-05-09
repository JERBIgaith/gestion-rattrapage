// src/types.ts
export interface User {
  id: number;
  email: string;
  nom?: string | null;
  prenom?: string | null;
  role: 'ADMIN' | 'ENSEIGNANT' | 'ETUDIANT';
  statut: 'ACTIF' | 'EN_ATTENTE' | 'REFUSE';
  classe?: {
    id: number;
    nom: string;
  } | null;
  departement?: {
    id: number;
    nom: string;
  } | null;
}

export interface Message {
  id: number;
  content: string;
  timestamp: string; // ISO 8601
  sender: User;
  receiver: User;
}