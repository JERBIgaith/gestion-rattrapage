// src/main/java/com/universite/rattrapage/controller/ChatController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private GeminiService geminiService;

    @PostMapping
    public String chat(@RequestBody String userMessage) {
        if (userMessage == null || userMessage.trim().isEmpty()) {
            return "Veuillez poser une question.";
        }
        return geminiService.getResponse(userMessage);
    }
}