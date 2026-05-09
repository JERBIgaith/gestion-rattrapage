// src/main/java/com/universite/rattrapage/repository/ClasseRepository.java
package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Classe;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClasseRepository extends JpaRepository<Classe, Long> {
    boolean existsByNom(String nom);
}