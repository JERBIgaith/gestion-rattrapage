// src/main/java/com/universite/rattrapage/controller/MessageController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Message;
import com.universite.rattrapage.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    private MessageService messageService;

    // Envoyer un message
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, Object> request) {
        try {
            Long senderId = Long.parseLong(request.get("senderId").toString());
            Long receiverId = Long.parseLong(request.get("receiverId").toString());
            String content = request.get("content").toString();

            Message message = messageService.sendMessage(senderId, receiverId, content);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Message envoyé avec succès");
            response.put("data", message);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Récupérer conversation
    @GetMapping("/conversation")
    public ResponseEntity<?> getConversation(
            @RequestParam Long user1Id,
            @RequestParam Long user2Id) {
        try {
            List<Message> conversation = messageService.getConversation(user1Id, user2Id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", conversation);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Récupérer conversations récentes
    @GetMapping("/recent")
    public ResponseEntity<?> getRecentConversations(@RequestParam Long userId) {
        try {
            List<?> conversations = messageService.getRecentConversations(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", conversations);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Messages non lus
    @GetMapping("/unread/count")
    public ResponseEntity<?> countUnreadMessages(@RequestParam Long userId) {
        try {
            long count = messageService.countUnreadMessages(userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", count);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Marquer comme lu
    @PutMapping("/mark-as-read")
    public ResponseEntity<?> markAsRead(
            @RequestParam Long userId,
            @RequestParam Long otherUserId) {
        try {
            messageService.markAllAsRead(userId, otherUserId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Messages marqués comme lus");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Supprimer message
    @DeleteMapping("/{messageId}")
    public ResponseEntity<?> deleteMessage(
            @PathVariable Long messageId,
            @RequestParam Long userId) {
        try {
            messageService.deleteMessage(messageId, userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Message supprimé");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}