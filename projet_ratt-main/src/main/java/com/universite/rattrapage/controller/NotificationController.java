// src/main/java/com/universite/rattrapage/controller/NotificationController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.*;
import com.universite.rattrapage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private AbsenceRepository absenceRepo;

    @Autowired
    private RattrapageRepository rattrapageRepo;

    @Autowired
    private ChapitreRepository chapitreRepo;

    @Autowired
    private PresenceRepository presenceRepo;

    @Autowired
    private UserRepository userRepo;

    @GetMapping
    public List<Map<String, Object>> getNotifications(@RequestParam Long userId, @RequestParam String role) {
        List<Map<String, Object>> notifs = new ArrayList<>();

        if ("ETUDIANT".equals(role)) {
            User etudiant = userRepo.findById(userId).orElseThrow();
            Long depId = etudiant.getDepartement().getId();
            Long classeId = etudiant.getClasse().getId();

            // 1. Absences de professeur (aujourd'hui)
            List<Absence> absencesProf = absenceRepo.findByDepartementIdAndClasseIdAndDate(depId, classeId, LocalDate.now());
            for (Absence a : absencesProf) {
                notifs.add(Map.of(
                    "type", "absence_prof",
                    "message", "Professeur " + a.getEnseignant().getNom() + " absent aujourd'hui.",
                    "date", a.getDate().toString(),
                    "icon", "calendar"
                ));
            }

            // 2. Rattrapages validés (non terminés)
            List<Rattrapage> rattrapages = rattrapageRepo.findByDepartementIdAndClasseIdAndStatut(depId, classeId, Rattrapage.Statut.VALIDE);
            for (Rattrapage r : rattrapages) {
                if (!r.isTerminerSeance()) {
                    notifs.add(Map.of(
                        "type", "rattrapage",
                        "message", "Nouveau rattrapage : " + r.getDateDebut(),
                        "date", r.getDateDebut().toString(),
                        "icon", "book"
                    ));
                }
            }

            // 3. Supports de cours (derniers 7 jours)
            LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);
            List<Chapitre> chapitres = chapitreRepo.findByDepartementIdAndClasseId(depId, classeId);
            for (Chapitre c : chapitres) {
                if (c.getDateDepot().isAfter(oneWeekAgo)) {
                    notifs.add(Map.of(
                        "type", "cours",
                        "message", "Nouveau support : " + c.getNomChapitre(),
                        "date", c.getDateDepot().toString(),
                        "icon", "book-open"
                    ));
                }
            }

            // 4. Étudiant marqué absent à un rattrapage
            List<Presence> presences = presenceRepo.findByEtudiantId(userId);
            for (Presence p : presences) {
                if (p.isAbsent() && p.getRattrapage().getStatut() == Rattrapage.Statut.VALIDE) {
                    notifs.add(Map.of(
                        "type", "absent_rattrapage",
                        "message", "Vous avez été marqué absent au rattrapage du " + p.getRattrapage().getDateDebut().toLocalDate(),
                        "date", p.getRattrapage().getDateDebut().toString(),
                        "icon", "user-x"
                    ));
                }
            }

        } else if ("ENSEIGNANT".equals(role)) {
            // 5. Décisions sur rattrapages (validés/refusés)
            // ⚠️ Correction ici : utiliser findByEnseignantIdAndStatutAndTerminerSeanceFalse
            // pour éviter les rattrapages déjà terminés
            List<Rattrapage> mesRattrapages = rattrapageRepo.findByEnseignantIdAndStatutAndTerminerSeanceFalse(
                userId, 
                Rattrapage.Statut.VALIDE // ou EN_ATTENTE/REFUSE — on veut les changements
            );
            for (Rattrapage r : mesRattrapages) {
                if (r.getStatut() != Rattrapage.Statut.EN_ATTENTE) {
                    String msg = (r.getStatut() == Rattrapage.Statut.VALIDE)
                        ? "✅ Votre rattrapage du " + r.getDateDebut().toLocalDate() + " a été validé."
                        : "❌ Votre rattrapage du " + r.getDateDebut().toLocalDate() + " a été refusé.";
                    notifs.add(Map.of(
                        "type", "decision_rattrapage",
                        "message", msg,
                        "date", r.getDateDebut().toString(),
                        "icon", "check"
                    ));
                }
            }
        }

        // Trier par date (plus récent en premier)
        notifs.sort((a, b) -> {
            String dateA = (String) a.get("date");
            String dateB = (String) b.get("date");
            return dateB.compareTo(dateA);
        });

        return notifs;
    }
}