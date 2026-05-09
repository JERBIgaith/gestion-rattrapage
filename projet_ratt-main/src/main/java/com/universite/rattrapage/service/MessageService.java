// src/main/java/com/universite/rattrapage/service/MessageService.java
package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Message;
import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.repository.MessageRepository;
import com.universite.rattrapage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class MessageService {

    @Autowired
    private MessageRepository messageRepo;

    @Autowired
    private UserRepository userRepo;

    // Envoyer un message
    @Transactional
    public Message sendMessage(Long senderId, Long receiverId, String content) {
        User sender = userRepo.findById(senderId)
                .orElseThrow(() -> new NoSuchElementException("Expéditeur non trouvé"));
        User receiver = userRepo.findById(receiverId)
                .orElseThrow(() -> new NoSuchElementException("Destinataire non trouvé"));

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content);
        message.setSentAt(LocalDateTime.now());
        message.setRead(false);

        return messageRepo.save(message);
    }

    // Récupérer conversation entre deux utilisateurs
    @Transactional(readOnly = true)
    public List<Message> getConversation(Long user1Id, Long user2Id) {
        List<Message> messages = messageRepo.findConversation(user1Id, user2Id);
        
        // Marquer comme lu les messages reçus
        messages.forEach(m -> {
            if (m.getReceiver().getId().equals(user1Id) && !m.isRead()) {
                m.setRead(true);
                messageRepo.save(m);
            }
        });
        
        return messages;
    }

    // Récupérer messages reçus
    @Transactional(readOnly = true)
    public List<Message> getReceivedMessages(Long userId) {
        return messageRepo.findByReceiverIdOrderBySentAtDesc(userId);
    }

    // Récupérer messages envoyés
    @Transactional(readOnly = true)
    public List<Message> getSentMessages(Long userId) {
        return messageRepo.findBySenderIdOrderBySentAtDesc(userId);
    }

    // Récupérer conversations récentes
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRecentConversations(Long userId) {
        List<Message> lastMessages = messageRepo.findLastMessagesForUser(userId);
        
        return lastMessages.stream().map(message -> {
            Map<String, Object> conversation = new HashMap<>();
            conversation.put("lastMessage", message);
            conversation.put("otherUser", 
                message.getSender().getId().equals(userId) ? 
                message.getReceiver() : message.getSender());
            conversation.put("unreadCount", 
                countUnreadMessages(userId, 
                    message.getSender().getId().equals(userId) ? 
                    message.getReceiver().getId() : message.getSender().getId()));
            return conversation;
        }).collect(Collectors.toList());
    }

    // Compter messages non lus
    @Transactional(readOnly = true)
    public long countUnreadMessages(Long userId) {
        return messageRepo.findByReceiverIdAndIsReadFalse(userId).size();
    }

    // Compter messages non lus d'une conversation spécifique
    @Transactional(readOnly = true)
    public long countUnreadMessages(Long userId, Long otherUserId) {
        List<Message> conversation = messageRepo.findConversation(userId, otherUserId);
        return conversation.stream()
                .filter(m -> m.getReceiver().getId().equals(userId) && !m.isRead())
                .count();
    }

    // Marquer tous les messages comme lus
    @Transactional
    public void markAllAsRead(Long userId, Long otherUserId) {
        List<Message> unreadMessages = messageRepo.findConversation(userId, otherUserId)
                .stream()
                .filter(m -> m.getReceiver().getId().equals(userId) && !m.isRead())
                .collect(Collectors.toList());
        
        unreadMessages.forEach(m -> {
            m.setRead(true);
            messageRepo.save(m);
        });
    }

    // Supprimer un message
    @Transactional
    public void deleteMessage(Long messageId, Long userId) {
        Message message = messageRepo.findById(messageId)
                .orElseThrow(() -> new NoSuchElementException("Message non trouvé"));
        
        // Vérifier que l'utilisateur est le propriétaire du message
        if (!message.getSender().getId().equals(userId) && 
            !message.getReceiver().getId().equals(userId)) {
            throw new IllegalArgumentException("Non autorisé à supprimer ce message");
        }
        
        messageRepo.deleteById(messageId);
    }
}