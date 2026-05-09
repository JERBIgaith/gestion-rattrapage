// src/main/java/com/universite/rattrapage/repository/AbsenceRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Absence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface AbsenceRepository extends JpaRepository<Absence, Long> {
    List<Absence> findByEnseignantId(Long enseignantId);
    List<Absence> findByDepartementIdAndClasseIdAndDate(Long departementId, Long classeId, LocalDate date);
}