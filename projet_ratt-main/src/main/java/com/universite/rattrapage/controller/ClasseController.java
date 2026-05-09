// src/main/java/com/universite/rattrapage/controller/ClasseController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Classe;
import com.universite.rattrapage.service.ClasseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
public class ClasseController {

    @Autowired private ClasseService service;

    @GetMapping
    public List<Classe> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Classe getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public Classe create(@RequestBody ClasseRequest request) {
        return service.create(request.getNom(), request.getMaxEtudiants(), request.getMaxEnseignants());
    }

    @PutMapping("/{id}")
    public Classe update(@PathVariable Long id, @RequestBody ClasseRequest request) {
        return service.update(id, request.getNom(), request.getMaxEtudiants(), request.getMaxEnseignants());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    // DTO
    public static class ClasseRequest {
        private String nom;
        private Integer maxEtudiants;
        private Integer maxEnseignants;

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public Integer getMaxEtudiants() { return maxEtudiants; }
        public void setMaxEtudiants(Integer maxEtudiants) { this.maxEtudiants = maxEtudiants; }

        public Integer getMaxEnseignants() { return maxEnseignants; }
        public void setMaxEnseignants(Integer maxEnseignants) { this.maxEnseignants = maxEnseignants; }
    }
}
