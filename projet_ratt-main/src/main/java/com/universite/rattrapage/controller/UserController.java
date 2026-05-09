package com.universite.rattrapage.controller;

import com.universite.rattrapage.dto.UserRequest;
import com.universite.rattrapage.entity.*;
import com.universite.rattrapage.service.UserService;
import com.universite.rattrapage.service.ClasseService;
import com.universite.rattrapage.service.DepartementService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService service;

    @Autowired
    private ClasseService classeService;

    @Autowired
    private DepartementService departementService;

    // ─── INIT ADMIN (use once to create first admin account) ────
    @PostMapping("/init-admin")
    public ResponseEntity<?> initAdmin(@RequestBody UserRequest req) {
        try {
            User admin = service.createAdmin(req.getEmail(), req.getPassword(), req.getNom(), req.getPrenom());
            return ResponseEntity.ok("Admin created: " + admin.getEmail());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // ─── GET ALL ────────────────────────────────────────────────
    @GetMapping
    public List<User> getAll() {
        return service.getAll();
    }

    // ─── GET BY ID ───────────────────────────────────────────────
    @GetMapping("/{id}")
    public User getById(@PathVariable Long id) {
        return service.getById(id);
    }

    // ─── CREATE ─────────────────────────────────────────────────
    @PostMapping
    public User create(@Valid @RequestBody UserRequest req) {
        return service.create(req);
    }

    // ─── UPDATE ─────────────────────────────────────────────────
    @PutMapping("/{id}")
    public User update(@PathVariable Long id, @Valid @RequestBody UserRequest req) {
        return service.update(id, req);
    }

    // ─── DELETE ─────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ─── ASSIGNER CLASSE ÉTUDIANT ───────────────────────────────
    @PostMapping("/{userId}/assigner-classe")
    public User assignerClasse(
            @PathVariable Long userId,
            @RequestBody AssignClasseRequest req) {

        User user = service.getById(userId);

        if (!user.getRole().equals(Role.ETUDIANT))
            throw new IllegalArgumentException("Seul un étudiant peut avoir une classe");

        long nb = service.countEtudiantsByClasse(req.getClasseId());
        Classe classe = classeService.getById(req.getClasseId());
        if (nb >= classe.getMaxEtudiants())
            throw new IllegalArgumentException("Classe saturée (max " + classe.getMaxEtudiants() + " étudiants)");

        user.setClasse(classe);
        user.setElementClasse(classe.getNom());

        UserRequest r = toUserRequest(user);
        return service.update(user.getId(), r);
    }

    // ─── ASSIGNER CLASSE ENSEIGNANT ─────────────────────────────
    @PostMapping("/{userId}/assigner-classe-enseignant")
    public User assignerClasseEnseignant(
            @PathVariable Long userId,
            @RequestBody AssignClasseEnseignantRequest req) {

        User user = service.getById(userId);

        if (!user.getRole().equals(Role.ENSEIGNANT))
            throw new IllegalArgumentException("Seul un enseignant peut avoir une classe");

        long nb = service.countEnseignantsByClasse(req.getClasseId());
        Classe classe = classeService.getById(req.getClasseId());
        if (nb >= classe.getMaxEnseignants())
            throw new IllegalArgumentException("Classe saturée (max " + classe.getMaxEnseignants() + " enseignants)");

        Departement departement = departementService.getById(req.getDepartementId());

        user.setClasse(classe);
        user.setDepartement(departement);
        user.setElementClasse(classe.getNom());

        UserRequest r = toUserRequest(user);
        return service.update(user.getId(), r);
    }

    // ─── NOUVEAU ENDPOINT : ÉTUDIANTS D’UNE CLASSE ──────────────
    @GetMapping("/etudiants/classe")
    public List<User> getEtudiantsByClasse(@RequestParam Long classeId) {
        return service.getEtudiantsByClasse(classeId);
    }

    // ─── DTOs internes ──────────────────────────────────────────
    public static class AssignClasseRequest {
        private Long classeId;
        public Long getClasseId() { return classeId; }
        public void setClasseId(Long classeId) { this.classeId = classeId; }
    }

    public static class AssignClasseEnseignantRequest {
        private Long classeId;
        private Long departementId;
        public Long getClasseId() { return classeId; }
        public void setClasseId(Long classeId) { this.classeId = classeId; }
        public Long getDepartementId() { return departementId; }
        public void setDepartementId(Long departementId) { this.departementId = departementId; }
    }

    // ─── UTILITAIRE ─────────────────────────────────────────────
    private UserRequest toUserRequest(User u) {
        UserRequest r = new UserRequest();
        r.setEmail(u.getEmail());
        r.setNom(u.getNom());
        r.setPrenom(u.getPrenom());
        r.setRole(u.getRole().name());
        r.setStatut(u.getStatut().name());
        return r;
    }
}
