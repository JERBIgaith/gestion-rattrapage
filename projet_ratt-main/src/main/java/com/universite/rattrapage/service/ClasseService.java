// src/main/java/com/universite/rattrapage/service/ClasseService.java

package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Classe;
import com.universite.rattrapage.repository.ClasseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class ClasseService {

    @Autowired
    private ClasseRepository repo;

    public List<Classe> getAll() {
        return repo.findAll();
    }

    public Classe getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Classe non trouvée avec ID: " + id));
    }

    public Classe create(String nom, Integer maxEtudiants, Integer maxEnseignants) {
        if (repo.existsByNom(nom)) {
            throw new IllegalArgumentException("Classe déjà existante");
        }
        Classe classe = new Classe();
        classe.setNom(nom);
        if (maxEtudiants != null) classe.setMaxEtudiants(maxEtudiants);
        if (maxEnseignants != null) classe.setMaxEnseignants(maxEnseignants);
        return repo.save(classe);
    }

    public Classe update(Long id, String nom, Integer maxEtudiants, Integer maxEnseignants) {
        Classe classe = getById(id);
        if (nom != null && !nom.isBlank()) {
            if (!classe.getNom().equals(nom) && repo.existsByNom(nom)) {
                throw new IllegalArgumentException("Ce nom de classe est déjà utilisé");
            }
            classe.setNom(nom);
        }
        if (maxEtudiants != null) classe.setMaxEtudiants(maxEtudiants);
        if (maxEnseignants != null) classe.setMaxEnseignants(maxEnseignants);
        return repo.save(classe);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
