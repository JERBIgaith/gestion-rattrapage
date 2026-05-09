package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Rattrapage;
import com.universite.rattrapage.service.RattrapageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rattrapages")
public class RattrapageController {

    @Autowired
    private RattrapageService service;

    @GetMapping
    public List<Rattrapage> getAll() {
        return service.getAll();
    }

    @PostMapping
    public Rattrapage creer(@RequestBody Map<String, Object> req) {
        Long enseignantId = Long.parseLong((String) req.get("enseignantId"));
        Long departementId = Long.parseLong((String) req.get("departementId"));
        Long classeId = Long.parseLong((String) req.get("classeId"));
        String local = (String) req.get("local");

        LocalDateTime dateDebut = LocalDateTime.parse((String) req.get("dateDebut"));
        LocalDateTime dateFin = LocalDateTime.parse((String) req.get("dateFin"));

        return service.creerDemande(enseignantId, departementId, classeId, local, dateDebut, dateFin);
    }

    @PutMapping("/{id}/statut")
    public Rattrapage changerStatut(@PathVariable Long id, @RequestBody Map<String, String> req) {
        Rattrapage.Statut statut = Rattrapage.Statut.valueOf(req.get("statut"));
        return service.changerStatut(id, statut);
    }

    @GetMapping("/admin")
    public List<Rattrapage> demandesAdmin() {
        return service.getDemandesAdmin();
    }

    @GetMapping("/admin/calendrier")
    public List<Rattrapage> calendrierAdmin() {
        return service.getCalendrierAdmin();
    }

    @GetMapping("/etudiant")
    public List<Rattrapage> pourEtudiant(@RequestParam Long departementId,
                                         @RequestParam Long classeId) {
        return service.getRattrapagesEtudiant(departementId, classeId);
    }

    // Enseignant : séances valides et non terminées
    @GetMapping("/enseignant")
    public List<Rattrapage> pourEnseignant(@RequestParam Long enseignantId) {
        return service.getSeancesEnseignantNonTerminees(enseignantId);
    }

    // 🔥 L’enseignant termine la séance
    @PutMapping("/{id}/terminer")
    public Rattrapage terminer(@PathVariable Long id) {
        return service.terminerSeance(id);
    }
}
