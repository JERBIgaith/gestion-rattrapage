// src/main/java/com/universite/rattrapage/entity/Classe.java
package com.universite.rattrapage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "classe")
public class Classe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nom; // ex: L1, L2, M1

    @Column(nullable = false, columnDefinition = "int default 15")
    private int maxEtudiants = 15;

    @Column(nullable = false, columnDefinition = "int default 15")
    private int maxEnseignants = 15;

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public int getMaxEtudiants() { return maxEtudiants > 0 ? maxEtudiants : 15; }
    public void setMaxEtudiants(int maxEtudiants) { this.maxEtudiants = maxEtudiants > 0 ? maxEtudiants : 15; }

    public int getMaxEnseignants() { return maxEnseignants > 0 ? maxEnseignants : 15; }
    public void setMaxEnseignants(int maxEnseignants) { this.maxEnseignants = maxEnseignants > 0 ? maxEnseignants : 15; }
}
