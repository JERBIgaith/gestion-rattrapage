package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Rattrapage;
import com.universite.rattrapage.repository.RattrapageRepository;
import com.universite.rattrapage.repository.UserRepository;
import com.universite.rattrapage.repository.DepartementRepository;
import com.universite.rattrapage.repository.ClasseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RattrapageService {

    @Autowired private RattrapageRepository repo;
    @Autowired private UserRepository userRepo;
    @Autowired private DepartementRepository depRepo;
    @Autowired private ClasseRepository classeRepo;

    public List<Rattrapage> getAll() {
        return repo.findAll();
    }

    public Rattrapage creerDemande(Long enseignantId, Long departementId, Long classeId,
                                   String local, LocalDateTime dateDebut, LocalDateTime dateFin) {

        var enseignant = userRepo.findById(enseignantId).orElseThrow();
        var departement = depRepo.findById(departementId).orElseThrow();
        var classe = classeRepo.findById(classeId).orElseThrow();

        Rattrapage r = new Rattrapage();
        r.setEnseignant(enseignant);
        r.setDepartement(departement);
        r.setClasse(classe);
        r.setLocal(local);
        r.setDateDebut(dateDebut);
        r.setDateFin(dateFin);
        r.setStatut(Rattrapage.Statut.EN_ATTENTE);
        r.setTerminerSeance(false);

        return repo.save(r);
    }

    public Rattrapage changerStatut(Long id, Rattrapage.Statut statut) {
        Rattrapage r = repo.findById(id).orElseThrow();
        r.setStatut(statut);
        return repo.save(r);
    }

    public List<Rattrapage> getDemandesAdmin() {
        return repo.findByStatut(Rattrapage.Statut.EN_ATTENTE);
    }

    public List<Rattrapage> getCalendrierAdmin() {
        return repo.findByStatut(Rattrapage.Statut.VALIDE);
    }

    public List<Rattrapage> getRattrapagesEtudiant(Long depId, Long classeId) {
        return repo.findByDepartementIdAndClasseIdAndStatut(depId, classeId, Rattrapage.Statut.VALIDE);
    }

    // Enseignant : uniquement les séances validées et non terminées
    public List<Rattrapage> getSeancesEnseignantNonTerminees(Long enseignantId) {
        return repo.findByEnseignantIdAndStatutAndTerminerSeanceFalse(
            enseignantId,
            Rattrapage.Statut.VALIDE
        );
    }

    // 🔥 Confirmer appel = terminer séance
    public Rattrapage terminerSeance(Long id) {
        Rattrapage r = repo.findById(id).orElseThrow();
        r.setTerminerSeance(true);
        return repo.save(r);
    }
}
