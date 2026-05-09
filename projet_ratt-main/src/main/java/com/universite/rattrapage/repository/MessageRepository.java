// src/main/java/com/universite/rattrapage/repository/MessageRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Message;
import com.universite.rattrapage.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    
    // Messages entre deux utilisateurs
    @Query("SELECT m FROM Message m WHERE " +
           "(m.sender.id = :user1Id AND m.receiver.id = :user2Id) OR " +
           "(m.sender.id = :user2Id AND m.receiver.id = :user1Id) " +
           "ORDER BY m.sentAt ASC")
    List<Message> findConversation(@Param("user1Id") Long user1Id, 
                                   @Param("user2Id") Long user2Id);

    // Messages reçus par un utilisateur
    List<Message> findByReceiverIdOrderBySentAtDesc(Long receiverId);

    // Messages envoyés par un utilisateur
    List<Message> findBySenderIdOrderBySentAtDesc(Long senderId);

    // Messages non lus pour un utilisateur
    List<Message> findByReceiverIdAndIsReadFalse(Long receiverId);

    // Derniers messages pour chaque conversation
    @Query("SELECT m FROM Message m WHERE m.id IN (" +
           "SELECT MAX(m2.id) FROM Message m2 " +
           "WHERE (m2.sender.id = :userId OR m2.receiver.id = :userId) " +
           "GROUP BY CASE " +
           "WHEN m2.sender.id = :userId THEN m2.receiver.id " +
           "ELSE m2.sender.id END)")
    List<Message> findLastMessagesForUser(@Param("userId") Long userId);
}