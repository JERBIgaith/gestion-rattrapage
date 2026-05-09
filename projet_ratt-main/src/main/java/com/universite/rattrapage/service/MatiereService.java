package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Matiere;
import com.universite.rattrapage.repository.MatiereRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class MatiereService {

    @Autowired private MatiereRepository repo;

    public List<Matiere> getAll() { return repo.findAll(); }
    public Matiere getById(Long id) { return repo.findById(id).orElseThrow(() -> new NoSuchElementException("Matière non trouvée")); }

    public Matiere create(Matiere matiere) {
        if (repo.existsByNom(matiere.getNom()))
            throw new IllegalArgumentException("Matière déjà existante");
        return repo.save(matiere);
    }

    public Matiere update(Long id, Matiere matiere) {
        Matiere existing = getById(id);
        if (!existing.getNom().equals(matiere.getNom()) && repo.existsByNomAndIdNot(matiere.getNom(), id))
            throw new IllegalArgumentException("Nom déjà utilisé");
        existing.setNom(matiere.getNom());
        return repo.save(existing);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NoSuchElementException("Matière non trouvée");
        repo.deleteById(id);
    }
}