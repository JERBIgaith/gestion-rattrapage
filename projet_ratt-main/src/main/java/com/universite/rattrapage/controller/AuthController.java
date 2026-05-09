// src/main/java/com/universite/rattrapage/controller/AuthController.java

package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.entity.StatutCompte;
import com.universite.rattrapage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        // Validate input
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Email et mot de passe requis");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        // Find user
        Optional<User> userOpt = userRepo.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Email non trouve");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userOpt.get();

        // Check password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Mot de passe incorrect");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        // Check account status
        if (!user.getStatut().equals(StatutCompte.ACTIF)) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Compte non active. Veuillez contacter l'administrateur.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        // Build response
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("email", user.getEmail());
        response.put("nom", user.getNom());
        response.put("prenom", user.getPrenom());
        response.put("role", user.getRole());
        response.put("statut", user.getStatut());

        if (user.getDepartement() != null) {
            Map<String, Object> dep = new HashMap<>();
            dep.put("id", user.getDepartement().getId());
            dep.put("nom", user.getDepartement().getNom());
            response.put("departement", dep);
        }
        if (user.getClasse() != null) {
            Map<String, Object> cls = new HashMap<>();
            cls.put("id", user.getClasse().getId());
            cls.put("nom", user.getClasse().getNom());
            response.put("classe", cls);
        }

        return ResponseEntity.ok(response);
    }
}
