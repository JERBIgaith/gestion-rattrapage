// MatiereRepository.java
package com.universite.rattrapage.repository;
import com.universite.rattrapage.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
public interface MatiereRepository extends JpaRepository<Matiere, Long> {
    boolean existsByNom(String nom);
    boolean existsByNomAndIdNot(String nom, Long id);
}