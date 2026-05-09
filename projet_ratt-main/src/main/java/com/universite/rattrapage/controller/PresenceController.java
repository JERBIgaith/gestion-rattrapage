// src/main/java/com/universite/rattrapage/controller/PresenceController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Presence;
import com.universite.rattrapage.service.PresenceService;
import com.universite.rattrapage.service.RattrapageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/presence")
public class PresenceController {

    @Autowired
    private PresenceService presenceService;

    @Autowired
    private RattrapageService rattrapageService;

    /**
     * GET présences pour une séance
     * Exemple: GET /api/presence/seance?rattrapageId=12
     */
    @GetMapping("/seance")
    public List<Presence> getBySeance(@RequestParam Long rattrapageId) {
        return presenceService.getByRattrapage(rattrapageId);
    }

    /**
     * GET présences d'un étudiant (toutes ses absences/présences)
     * Exemple: GET /api/presence/etudiant?etudiantId=34
     */
    @GetMapping("/etudiant")
    public List<Presence> getByEtudiant(@RequestParam Long etudiantId) {
        return presenceService.getByEtudiant(etudiantId);
    }

    /**
     * Sauvegarder la liste des absents (upsert)
     * POST /api/presence/save?enseignantId=..&rattrapageId=..
     * Body: [1,5,8]  (liste des etudiantIds absents)
     */
    @PostMapping("/save")
    public void saveAbsents(
            @RequestParam(required = false) Long enseignantId,
            @RequestParam Long rattrapageId,
            @RequestBody List<Long> absentIds) {

        presenceService.saveAbsencesForSeance(enseignantId, rattrapageId, absentIds);
    }

    /**
     * Terminer appel: sauvegarde + marque séance terminée
     * POST /api/presence/terminer?enseignantId=..&rattrapageId=..
     * Body: [1,5,8]
     */
    @PostMapping("/terminer")
    public void terminer(
            @RequestParam(required = false) Long enseignantId,
            @RequestParam Long rattrapageId,
            @RequestBody List<Long> absentIds) {

        presenceService.terminerEtEnregistrer(enseignantId, rattrapageId, absentIds, rattrapageService);
    }

    // Injection par champ pour utiliser rattrapageService dans terminer()
    @Autowired
    private RattrapageService RattrapageService;
}
