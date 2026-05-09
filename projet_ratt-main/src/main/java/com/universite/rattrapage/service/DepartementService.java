package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Departement;
import com.universite.rattrapage.repository.DepartementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class DepartementService {

    @Autowired private DepartementRepository repo;

    public List<Departement> getAll() { return repo.findAll(); }
    public Departement getById(Long id) { return repo.findById(id).orElseThrow(() -> new NoSuchElementException("Département non trouvé")); }

    public Departement create(Departement dep) {
        if (repo.existsByNom(dep.getNom()))
            throw new IllegalArgumentException("Département déjà existant");
        return repo.save(dep);
    }

    public Departement update(Long id, Departement dep) {
        Departement existing = getById(id);
        if (!existing.getNom().equals(dep.getNom()) && repo.existsByNomAndIdNot(dep.getNom(), id))
            throw new IllegalArgumentException("Nom déjà utilisé");
        existing.setNom(dep.getNom());
        return repo.save(existing);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NoSuchElementException("Département non trouvé");
        repo.deleteById(id);
    }
}