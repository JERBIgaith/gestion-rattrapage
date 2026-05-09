package com.universite.rattrapage.repository;

import com.universite.rattrapage.entity.Role;
import com.universite.rattrapage.entity.StatutCompte;
import com.universite.rattrapage.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    long countByRoleAndClasseId(Role role, Long classeId);
    long countByStatut(StatutCompte statut);
    List<User> findByStatut(StatutCompte statut);
    // Récupérer uniquement les étudiants d’une classe
    List<User> findByRoleAndClasseId(Role role, Long classeId);
}
