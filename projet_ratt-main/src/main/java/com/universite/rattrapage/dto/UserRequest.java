// src/main/java/com/universite/rattrapage/dto/UserRequest.java

package com.universite.rattrapage.dto;

import jakarta.validation.constraints.Email;

public class UserRequest {

    @Email
    private String email; // ✅ Plus @NotBlank

    private String password; // ✅ Plus @NotBlank

    private String nom;
    private String prenom;
    private String role;
    private Long matiereId;
    private Long departementId;
    private String statut;

    // Getters & Setters
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Long getMatiereId() { return matiereId; }
    public void setMatiereId(Long matiereId) { this.matiereId = matiereId; }

    public Long getDepartementId() { return departementId; }
    public void setDepartementId(Long departementId) { this.departementId = departementId; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    
}