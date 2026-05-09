// src/main/java/com/universite/rattrapage/entity/Presence.java
package com.universite.rattrapage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "presence",
       uniqueConstraints = @UniqueConstraint(columnNames = {"etudiant_id", "rattrapage_id"}))
public class Presence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Etudiant
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "etudiant_id", nullable = false)
    private User etudiant;

    // Séance
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rattrapage_id", nullable = false)
    private Rattrapage rattrapage;

    // true = absent, false = present
    @Column(nullable = false)
    private boolean absent = false;

    public Presence() {}

    public Presence(User etudiant, Rattrapage rattrapage, boolean absent) {
        this.etudiant = etudiant;
        this.rattrapage = rattrapage;
        this.absent = absent;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getEtudiant() { return etudiant; }
    public void setEtudiant(User etudiant) { this.etudiant = etudiant; }

    public Rattrapage getRattrapage() { return rattrapage; }
    public void setRattrapage(Rattrapage rattrapage) { this.rattrapage = rattrapage; }

    public boolean isAbsent() { return absent; }
    public void setAbsent(boolean absent) { this.absent = absent; }
}
