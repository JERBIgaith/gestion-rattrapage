// src/main/java/com/universite/rattrapage/repository/PresenceRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Presence;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PresenceRepository extends JpaRepository<Presence, Long> {

    List<Presence> findByRattrapageId(Long rattrapageId);

    List<Presence> findByEtudiantId(Long etudiantId);

    Optional<Presence> findByEtudiantIdAndRattrapageId(Long etudiantId, Long rattrapageId);

    void deleteByRattrapageId(Long rattrapageId);
}
