// src/main/java/com/universite/rattrapage/service/PresenceService.java
package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Presence;
import com.universite.rattrapage.entity.Rattrapage;
import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.repository.PresenceRepository;
import com.universite.rattrapage.repository.RattrapageRepository;
import com.universite.rattrapage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class PresenceService {

    @Autowired
    private PresenceRepository presenceRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private RattrapageRepository rattrapageRepo;

    /**
     * Retourne les présences (records) pour une séance de rattrapage.
     */
    @Transactional(readOnly = true)
    public List<Presence> getByRattrapage(Long rattrapageId) {
        return presenceRepo.findByRattrapageId(rattrapageId);
    }

    /**
     * Retourne les présences (records) pour un étudiant (toutes les séances où il a une entrée).
     */
    @Transactional(readOnly = true)
    public List<Presence> getByEtudiant(Long etudiantId) {
        return presenceRepo.findByEtudiantId(etudiantId);
    }

    /**
     * Upsert des présences d'une séance.
     * absentIds = liste des ids étudiants considérés absents.
     * Comportement :
     *  - pour chaque étudiant existant en base pour cette séance : mise à jour absent true/false
     *  - pour les étudiants de la classe qui n'ont pas de record, on crée un record (absent true/false)
     *
     * On s'attend à appeler cette méthode depuis l'enseignant autorisé.
     */
    @Transactional
    public void saveAbsencesForSeance(Long enseignantId, Long rattrapageId, List<Long> absentIds) {
        // Vérifier que la séance existe
        Rattrapage r = rattrapageRepo.findById(rattrapageId).orElseThrow();

        // Optionnel : vérifier que enseignantId correspond au r.getEnseignant().getId() (sécurité)
        if (enseignantId != null && r.getEnseignant() != null && !r.getEnseignant().getId().equals(enseignantId)) {
            throw new IllegalArgumentException("Enseignant non autorisé pour cette séance");
        }

        // Récupérer en base les présences existantes pour cette séance
        List<Presence> existing = presenceRepo.findByRattrapageId(rattrapageId);
        Map<Long, Presence> mapExisting = new HashMap<>();
        for (Presence p : existing) mapExisting.put(p.getEtudiant().getId(), p);

        // Déterminer la liste complète d'étudiants à traiter :
        // On utilise les présences existantes + on peut aussi créer pour les absentIds qui ne sont pas en base.
        Set<Long> toProcess = new HashSet<>();
        toProcess.addAll(mapExisting.keySet());
        if (absentIds != null) toProcess.addAll(absentIds);

        // Upsert
        for (Long etuId : toProcess) {
            boolean shouldBeAbsent = absentIds != null && absentIds.contains(etuId);
            Presence p = mapExisting.get(etuId);
            if (p != null) {
                // update
                p.setAbsent(shouldBeAbsent);
                presenceRepo.save(p);
            } else {
                // create new: ensure user exists
                User etu = userRepo.findById(etuId).orElseThrow();
                Presence newP = new Presence(etu, r, shouldBeAbsent);
                presenceRepo.save(newP);
            }
        }
    }

    /**
     * Methode utilitaire pour terminer l'appel :
     * - sauvegarde des absences (comme saveAbsencesForSeance)
     * - marque la séance comme terminée (via RattrapageService ou ici)
     */
    @Transactional
    public void terminerEtEnregistrer(Long enseignantId, Long rattrapageId, List<Long> absentIds, com.universite.rattrapage.service.RattrapageService rattrapageService) {
        // Sauvegarde des absences
        saveAbsencesForSeance(enseignantId, rattrapageId, absentIds);
        // Marquer séance terminée
        rattrapageService.terminerSeance(rattrapageId);
    }
}
