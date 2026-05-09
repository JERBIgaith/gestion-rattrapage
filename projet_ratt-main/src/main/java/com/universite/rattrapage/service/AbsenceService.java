// src/main/java/com/universite/rattrapage/service/AbsenceService.java
package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Absence;
import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.entity.Role;
import com.universite.rattrapage.repository.AbsenceRepository;
import com.universite.rattrapage.repository.UserRepository;
import com.universite.rattrapage.repository.DepartementRepository;
import com.universite.rattrapage.repository.ClasseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class AbsenceService {

    @Autowired private AbsenceRepository repo;
    @Autowired private UserRepository userRepo;
    @Autowired private DepartementRepository depRepo;
    @Autowired private ClasseRepository classeRepo;

    public Absence declareAbsence(Long enseignantId, Long departementId, Long classeId, String motif, LocalDate date) {
        User enseignant = userRepo.findById(enseignantId)
            .orElseThrow(() -> new NoSuchElementException("Enseignant non trouvé"));
        if (!enseignant.getRole().equals(Role.ENSEIGNANT)) {
            throw new IllegalArgumentException("Seul un enseignant peut déclarer une absence");
        }

        // Vérifier que département et classe existent
        depRepo.findById(departementId).orElseThrow(() -> new NoSuchElementException("Département non trouvé"));
        classeRepo.findById(classeId).orElseThrow(() -> new NoSuchElementException("Classe non trouvée"));

        Absence absence = new Absence();
        absence.setEnseignant(enseignant);
        absence.setDepartement(depRepo.getReferenceById(departementId));
        absence.setClasse(classeRepo.getReferenceById(classeId));
        absence.setMotif(motif);
        absence.setDate(date);
        return repo.save(absence);
    }
    public List<Absence> getAll() {
        return repo.findAll();
    }
    public List<Absence> getAbsencesByEnseignant(Long enseignantId) {
        return repo.findByEnseignantId(enseignantId);
    }

    public List<Absence> getAbsencesForEtudiant(Long departementId, Long classeId, LocalDate date) {
        return repo.findByDepartementIdAndClasseIdAndDate(departementId, classeId, date);
    }
}