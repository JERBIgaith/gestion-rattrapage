// src/main/java/com/universite/rattrapage/controller/JustificationController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Justification;
import com.universite.rattrapage.entity.StatutJustification;
import com.universite.rattrapage.service.JustificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/justifications")
public class JustificationController {

    @Autowired private JustificationService justificationService;

    // ─── GET ALL (admin) ─────────────────────────────────────────
    @GetMapping
    public List<Justification> getAll() {
        return justificationService.getAll();
    }

    // ─── GET PENDING (admin) ─────────────────────────────────────
    @GetMapping("/pending")
    public List<Justification> getPending() {
        return justificationService.getPending();
    }

    // ─── GET BY ETUDIANT ─────────────────────────────────────────
    @GetMapping("/etudiant/{etudiantId}")
    public List<Justification> getByEtudiant(@PathVariable Long etudiantId) {
        return justificationService.getByEtudiant(etudiantId);
    }

    // ─── UPDATE STATUT (admin: ACCEPTEE or REFUSEE) ──────────────
    @PutMapping("/{id}/statut")
    public ResponseEntity<?> updateStatut(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        try {
            String statutStr = body.get("statut");
            if (statutStr == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Le champ 'statut' est requis"));
            }
            StatutJustification statut = StatutJustification.valueOf(statutStr.toUpperCase());
            Justification updated = justificationService.updateStatut(id, statut);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Statut invalide. Valeurs acceptées: EN_ATTENTE, ACCEPTEE, REFUSEE"));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }
}
