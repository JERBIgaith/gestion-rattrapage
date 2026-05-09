// src/main/java/com/universite/rattrapage/service/GeminiService.java
package com.universite.rattrapage.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.Map;
import java.util.List;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public String getResponse(String userMessage) {
        // ✅ Modèle gratuit et disponible
        String model = "gemini-2.0-flash-001";
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;

        String jsonPayload = """
        {
          "contents": [{
            "parts": [{
              "text": "Tu es un assistant universitaire expert dans la gestion des rattrapages, des absences et des cours. Réponds en français, de manière concise, claire et utile.\\n\\nQuestion de l'utilisateur : %s"
            }]
          }],
          "safetySettings": [
            {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_ONLY_HIGH"},
            {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_ONLY_HIGH"},
            {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_ONLY_HIGH"},
            {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_ONLY_HIGH"}
          ],
          "generationConfig": {
            "maxOutputTokens": 300,
            "temperature": 0.7
          }
        }
        """.formatted(userMessage.trim());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> request = new HttpEntity<>(jsonPayload, headers);

        try {
            @SuppressWarnings("rawtypes")
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> body = response.getBody();
            
            if (body == null) return "Aucune réponse du serveur.";

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
            if (candidates == null || candidates.isEmpty()) return "Aucun candidat trouvé.";

            Map<String, Object> candidate = candidates.get(0);
            @SuppressWarnings("unchecked")
            Map<String, Object> content = (Map<String, Object>) candidate.get("content");
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            if (parts == null || parts.isEmpty()) return "Contenu vide.";

            Map<String, Object> part = parts.get(0);
            Object textObj = part.get("text");
            if (textObj == null) return "Réponse vide.";

            return textObj.toString().trim();
            
        } catch (Exception e) {
            e.printStackTrace();
            return "Désolé, je ne peux pas répondre pour le moment. Réessayez plus tard.";
        }
    }
}