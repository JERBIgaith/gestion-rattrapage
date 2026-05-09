// src/main/java/com/universite/rattrapage/repository/JustificationRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Justification;
import com.universite.rattrapage.entity.StatutJustification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JustificationRepository extends JpaRepository<Justification, Long> {
    List<Justification> findByStatut(StatutJustification statut);
    Optional<Justification> findByAbsenceId(Long absenceId);
    List<Justification> findByEtudiantId(Long etudiantId);
}
