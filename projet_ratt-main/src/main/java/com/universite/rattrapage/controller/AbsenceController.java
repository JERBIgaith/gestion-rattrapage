// src/main/java/com/universite/rattrapage/controller/AbsenceController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Absence;
import com.universite.rattrapage.entity.Justification;
import com.universite.rattrapage.entity.StatutJustification;
import com.universite.rattrapage.service.AbsenceService;
import com.universite.rattrapage.service.JustificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/absences")
public class AbsenceController {

    @Autowired private AbsenceService absenceService;
    @Autowired private JustificationService justificationService;

    // ─── DECLARE ABSENCE ────────────────────────────────────────
    @PostMapping
    public Absence declare(
        @RequestParam Long enseignantId,
        @RequestParam Long departementId,
        @RequestParam Long classeId,
        @RequestParam String motif,
        @RequestParam LocalDate date
    ) {
        return absenceService.declareAbsence(enseignantId, departementId, classeId, motif, date);
    }

    // ─── GET ALL ─────────────────────────────────────────────────
    @GetMapping("/all")
    public List<Absence> getAllAbsences() {
        return absenceService.getAll();
    }

    // ─── GET BY ENSEIGNANT ───────────────────────────────────────
    @GetMapping("/my")
    public List<Absence> myAbsences(@RequestParam Long enseignantId) {
        return absenceService.getAbsencesByEnseignant(enseignantId);
    }

    // ─── GET FOR ETUDIANT (includes justification status) ────────
    @GetMapping("/for-etudiant")
    public List<Absence> forEtudiant(
        @RequestParam Long departementId,
        @RequestParam Long classeId,
        @RequestParam LocalDate date
    ) {
        return absenceService.getAbsencesForEtudiant(departementId, classeId, date);
    }

    // ─── SUBMIT JUSTIFICATION ────────────────────────────────────
    @PostMapping("/justifier")
    public ResponseEntity<?> justifier(
        @RequestParam Long absenceId,
        @RequestParam Long etudiantId,
        @RequestParam String raison,
        @RequestParam(required = false) MultipartFile certificat
    ) {
        try {
            Justification justification = justificationService.soumettre(absenceId, etudiantId, raison, certificat);
            return ResponseEntity.ok(justification);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Erreur lors de l'envoi: " + e.getMessage()));
        }
    }
}
