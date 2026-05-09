// src/app/lib/secureMessage.ts
import axios from 'axios';

export const fetchContacts = async (currentUserId: number) => {
  const res = await axios.get(`/api/messages/contacts?currentUserId=${currentUserId}`);
  return res.data;
};

export const fetchConversation = async (currentUserId: number, otherUserId: number) => {
  const res = await axios.get(`/api/messages/history?currentUserId=${currentUserId}&otherUserId=${otherUserId}`);
  return res.data;
};

export const sendMessage = async (currentUserId: number, receiverId: number, content: string) => {
  await axios.post('/api/messages', content, {
    headers: { 'Content-Type': 'text/plain' },
    params: { senderId: currentUserId, receiverId }
  });
};