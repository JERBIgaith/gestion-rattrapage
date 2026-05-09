// src/main/java/com/universite/rattrapage/entity/Justification.java
package com.universite.rattrapage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "justification")
public class Justification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "absence_id", nullable = false, unique = true)
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties("justification")
    private Absence absence;

    @ManyToOne
    @JoinColumn(name = "etudiant_id", nullable = false)
    private User etudiant;

    @Column(nullable = false, length = 500)
    private String raison;

    private String fichierNom;    // original filename
    private String cheminFichier; // path on disk

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutJustification statut = StatutJustification.EN_ATTENTE;

    @Column(nullable = false)
    private LocalDateTime dateEnvoi = LocalDateTime.now();

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Absence getAbsence() { return absence; }
    public void setAbsence(Absence absence) { this.absence = absence; }

    public User getEtudiant() { return etudiant; }
    public void setEtudiant(User etudiant) { this.etudiant = etudiant; }

    public String getRaison() { return raison; }
    public void setRaison(String raison) { this.raison = raison; }

    public String getFichierNom() { return fichierNom; }
    public void setFichierNom(String fichierNom) { this.fichierNom = fichierNom; }

    public String getCheminFichier() { return cheminFichier; }
    public void setCheminFichier(String cheminFichier) { this.cheminFichier = cheminFichier; }

    public StatutJustification getStatut() { return statut; }
    public void setStatut(StatutJustification statut) { this.statut = statut; }

    public LocalDateTime getDateEnvoi() { return dateEnvoi; }
    public void setDateEnvoi(LocalDateTime dateEnvoi) { this.dateEnvoi = dateEnvoi; }
}
