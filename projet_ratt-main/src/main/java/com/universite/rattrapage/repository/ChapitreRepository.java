// src/main/java/com/universite/rattrapage/repository/ChapitreRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Chapitre;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChapitreRepository extends JpaRepository<Chapitre, Long> {
    List<Chapitre> findByDepartementIdAndClasseId(Long departementId, Long classeId);
    List<Chapitre> findByEnseignantId(Long enseignantId);
}