package com.universite.rattrapage.service;

import com.universite.rattrapage.dto.UserRequest;
import com.universite.rattrapage.entity.*;
import com.universite.rattrapage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private MatiereRepository matiereRepo;

    @Autowired
    private DepartementRepository departementRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // ─── RÉCUPÉRER TOUS LES USERS ───────────────────────────────
    @Transactional(readOnly = true)
    public List<User> getAll() {
        return userRepo.findAll();
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Utilisateur non trouvé avec ID: " + id));
    }

    // ─── COMPTEURS ──────────────────────────────────────────────
    public long countEnseignantsByClasse(Long classeId) {
        return userRepo.countByRoleAndClasseId(Role.ENSEIGNANT, classeId);
    }

    public long countEtudiantsByClasse(Long classeId) {
        return userRepo.countByRoleAndClasseId(Role.ETUDIANT, classeId);
    }

    // ─── RÉCUPÉRER ÉTUDIANTS D’UNE CLASSE ─────────────────────────
    public List<User> getEtudiantsByClasse(Long classeId) {
        return userRepo.findByRoleAndClasseId(Role.ETUDIANT, classeId);
    }

    // ─── CRÉATION USER ───────────────────────────────────────────
    public User create(UserRequest req) {
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            throw new IllegalArgumentException("L'email est requis.");
        }
        if (req.getPassword() == null || req.getPassword().isBlank()) {
            throw new IllegalArgumentException("Le mot de passe est requis.");
        }

        if (userRepo.findByEmail(req.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Cet email est déjà utilisé.");
        }

        User user = new User();
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setNom(req.getNom());
        user.setPrenom(req.getPrenom());

        if ("ENSEIGNANT".equals(req.getRole())) {
            user.setRole(Role.ENSEIGNANT);

            if (req.getMatiereId() == null) {
                throw new IllegalArgumentException("Le champ 'matiereId' est requis pour un enseignant.");
            }

            Matiere matiere = matiereRepo.findById(req.getMatiereId())
                    .orElseThrow(() -> new NoSuchElementException("Matière non trouvée."));
            user.setMatiere(matiere);

        } else if ("ETUDIANT".equals(req.getRole())) {
            user.setRole(Role.ETUDIANT);

            if (req.getDepartementId() == null) {
                throw new IllegalArgumentException("Le champ 'departementId' est requis pour un étudiant.");
            }

            Departement dep = departementRepo.findById(req.getDepartementId())
                    .orElseThrow(() -> new NoSuchElementException("Département non trouvé."));
            user.setDepartement(dep);

        } else {
            throw new IllegalArgumentException("Rôle invalide.");
        }

        user.setStatut(StatutCompte.EN_ATTENTE);
        return userRepo.save(user);
    }

    // ─── MISE À JOUR USER ────────────────────────────────────────
    public User update(Long id, UserRequest req) {
        User user = getById(id);

        if (req.getEmail() != null && !req.getEmail().isBlank()) {
            if (!user.getEmail().equals(req.getEmail()) &&
                userRepo.findByEmail(req.getEmail()).isPresent())
                throw new IllegalArgumentException("Cet email est déjà utilisé.");

            user.setEmail(req.getEmail());
        }

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }

        if (req.getNom() != null) user.setNom(req.getNom());
        if (req.getPrenom() != null) user.setPrenom(req.getPrenom());

        if (req.getRole() != null) {
            if ("ENSEIGNANT".equals(req.getRole())) {
                user.setRole(Role.ENSEIGNANT);

                if (req.getMatiereId() != null) {
                    Matiere matiere = matiereRepo.findById(req.getMatiereId())
                            .orElseThrow(() -> new NoSuchElementException("Matière non trouvée."));
                    user.setMatiere(matiere);
                }

            } else if ("ETUDIANT".equals(req.getRole())) {
                user.setRole(Role.ETUDIANT);

                if (req.getDepartementId() != null) {
                    Departement dep = departementRepo.findById(req.getDepartementId())
                            .orElseThrow(() -> new NoSuchElementException("Département non trouvé."));
                    user.setDepartement(dep);
                }
            }
        }

        if (req.getStatut() != null) {
            switch (req.getStatut()) {
                case "ACTIF" -> user.setStatut(StatutCompte.ACTIF);
                case "REFUSE" -> user.setStatut(StatutCompte.REFUSE);
                case "EN_ATTENTE" -> user.setStatut(StatutCompte.EN_ATTENTE);
                default -> throw new IllegalArgumentException("Statut invalide.");
            }
        }

        return userRepo.save(user);
    }

    // ─── SUPPRESSION ─────────────────────────────────────────────
    public void delete(Long id) {
        if (!userRepo.existsById(id)) {
            throw new NoSuchElementException("Utilisateur non trouvé.");
        }
        userRepo.deleteById(id);
    }

    // ─── CRÉATION ADMIN ─────────────────────────────────────────
    public User createAdmin(String email, String pass, String nom, String prenom) {
        User admin = new User();
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(pass));
        admin.setNom(nom);
        admin.setPrenom(prenom);
        admin.setRole(Role.ADMIN);
        admin.setStatut(StatutCompte.ACTIF);
        return userRepo.save(admin);
    }
}
