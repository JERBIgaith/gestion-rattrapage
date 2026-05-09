package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.*;
import com.universite.rattrapage.repository.AbsenceRepository;
import com.universite.rattrapage.repository.RattrapageRepository;
import com.universite.rattrapage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RattrapageRepository rattrapageRepository;

    @Autowired
    private AbsenceRepository absenceRepository;

    // 🔔 Liste triée par date (plus récent en haut)
    @GetMapping("/notif-list")
    public List<NotificationItem> getNotificationList() {
        List<NotificationItem> items = new ArrayList<>();

        // 1. Comptes en attente → pas de date → timestamp = null
        List<User> comptes = userRepository.findByStatut(StatutCompte.EN_ATTENTE);
        for (User u : comptes) {
            String roleLabel = u.getRole() == Role.ETUDIANT ? "étudiant" : "enseignant";
            items.add(new NotificationItem(
                u.getNom() + " " + u.getPrenom(),
                "Inscr. : " + roleLabel,
                "COMPTE",
                null // pas de date
            ));
        }

        // 2. Rattrapages en attente → utiliser dateDebut (LocalDateTime)
        List<Rattrapage> rattrapages = rattrapageRepository.findByStatut(Rattrapage.Statut.EN_ATTENTE);
        for (Rattrapage r : rattrapages) {
            String nom = r.getEnseignant().getNom() + " " + r.getEnseignant().getPrenom();
            items.add(new NotificationItem(
                nom,
                "Demande de rattrapage",
                "RATTRAPAGE",
                r.getDateDebut() // LocalDateTime
            ));
        }

        // 3. Absences → utiliser date (LocalDate) → convertir en LocalDateTime à minuit
        List<Absence> absences = absenceRepository.findAll();
        for (Absence a : absences) {
            String nom = a.getEnseignant().getNom() + " " + a.getEnseignant().getPrenom();
            LocalDateTime dateTime = a.getDate().atStartOfDay(); // LocalDate → LocalDateTime
            items.add(new NotificationItem(
                nom,
                "Absence déclarée",
                "ABSENCE",
                dateTime
            ));
        }

        // 🔼 Trier : d'abord par date (nulls last), puis plus récent en premier
        items.sort(Comparator.comparing(
            NotificationItem::getTimestamp,
            Comparator.nullsLast(Comparator.reverseOrder())
        ));

        return items;
    }

    // Classe interne avec LocalDateTime pour tri
    public static class NotificationItem {
        private String nom;
        private String action;
        private String type; // COMPTE, RATTRAPAGE, ABSENCE
        private LocalDateTime timestamp; // pour tri
        private String dateString; // pour frontend (format "yyyy-MM-dd")

        public NotificationItem(String nom, String action, String type, LocalDateTime timestamp) {
            this.nom = nom;
            this.action = action;
            this.type = type;
            this.timestamp = timestamp;
            // Générer dateString pour le frontend
            if (timestamp != null) {
                this.dateString = timestamp.toLocalDate().toString(); // ex: "2025-12-06"
            } else {
                this.dateString = null;
            }
        }

        // Getters
        public String getNom() { return nom; }
        public String getAction() { return action; }
        public String getType() { return type; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public String getDate() { return dateString; } // utilisé par le frontend
    }
}