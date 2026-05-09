// src/app/espace/enseignant/message/page.tsx
'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface User {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: 'ADMIN' | 'ENSEIGNANT' | 'ETUDIANT';
}

interface Message {
  id: number;
  sender: User;
  receiver: User;
  content: string;
  createdAt: string;
  isRead: boolean;
}

export default function EnseignantMessagePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      try {
        const u = JSON.parse(saved) as User;
        if (u.role !== 'ENSEIGNANT') {
          window.location.href = '/login';
          return;
        }
        setCurrentUser(u);
      } catch {
        window.location.href = '/login';
      }
    } else {
      window.location.href = '/login';
    }
  }, []);

  useEffect(() => {
    if (!currentUser?.id) return;
    axios.get(`/api/messages/contacts?currentUserId=${currentUser.id}`)
      .then(res => setContacts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentUser?.id]);

  useEffect(() => {
    if (!selectedContact?.id || !currentUser?.id) return;
    axios.get(`/api/messages/history?currentUserId=${currentUser.id}&otherUserId=${selectedContact.id}`)
      .then(res => setConversation(res.data))
      .catch(console.error);
  }, [selectedContact, currentUser?.id]);

  const handleSend = async () => {
    if (!inputText.trim() || !selectedContact?.id || !currentUser?.id) return;
    try {
      await axios.post('/api/messages', inputText.trim(), {
        headers: { 'Content-Type': 'text/plain' },
        params: {
          senderId: currentUser.id,
          receiverId: selectedContact.id,
        },
      });
      setInputText('');
      const res = await axios.get(
        `/api/messages/history?currentUserId=${currentUser.id}&otherUserId=${selectedContact.id}`
      );
      setConversation(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      alert('Échec de l’envoi du message.');
      console.error(err);
    }
  };

  const roleLabels: Record<string, string> = {
    ADMIN: 'Admin',
    ENSEIGNANT: 'Enseignant',
    ETUDIANT: 'Étudiant',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-[75vh] bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
      <div className="w-64 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
        <h2 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">Contacts</h2>
        {contacts.length === 0 ? (
          <p className="text-gray-500 text-center py-6">
            Aucun contact disponible.<br />
            <span className="text-sm">Contactez l’admin ou vos étudiants.</span>
          </p>
        ) : (
          <div className="space-y-2">
            {contacts.map((user) => (
              <div
                key={user.id}
                onClick={() => setSelectedContact(user)}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedContact?.id === user.id
                    ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200'
                }`}
              >
                <p className="font-medium">{user.prenom} {user.nom}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  ({roleLabels[user.role] || user.role})
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col">
        {selectedContact ? (
          <>
            <div className="p-4 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Conversation avec {selectedContact.prenom}
              </h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {conversation.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[80%] p-3 rounded-lg ${
                    msg.sender.id === currentUser?.id
                      ? 'ml-auto bg-green-500 text-white'
                      : 'mr-auto bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <div>{msg.content}</div>
                  <div className="text-xs opacity-80 mt-1">
                    {new Date(msg.createdAt).toLocaleString('fr-FR')}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Tapez un message..."
                  className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <button
                  onClick={handleSend}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  Envoyer
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            Sélectionnez un contact pour commencer.
          </div>
        )}
      </div>
    </div>
  );
}