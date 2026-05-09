package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Rattrapage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RattrapageRepository extends JpaRepository<Rattrapage, Long> {

    List<Rattrapage> findByDepartementIdAndClasseIdAndStatut(Long depId, Long classeId, Rattrapage.Statut statut);

    // Enseignant : séances validées + NON terminées
    List<Rattrapage> findByEnseignantIdAndStatutAndTerminerSeanceFalse(
        Long enseignantId,
        Rattrapage.Statut statut
    );

    List<Rattrapage> findByStatut(Rattrapage.Statut statut);
}
