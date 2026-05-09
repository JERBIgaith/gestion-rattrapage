// src/main/java/com/universite/rattrapage/service/JustificationService.java
package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.*;
import com.universite.rattrapage.repository.AbsenceRepository;
import com.universite.rattrapage.repository.JustificationRepository;
import com.universite.rattrapage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class JustificationService {

    @Autowired private JustificationRepository justificationRepo;
    @Autowired private AbsenceRepository absenceRepo;
    @Autowired private UserRepository userRepo;

    @Value("${upload.dir:uploads}")
    private String uploadDir;

    public Justification soumettre(Long absenceId, Long etudiantId, String raison, MultipartFile fichier) throws IOException {
        // Find absence
        Absence absence = absenceRepo.findById(absenceId)
                .orElseThrow(() -> new NoSuchElementException("Absence non trouvée avec ID: " + absenceId));

        // Find student
        User etudiant = userRepo.findById(etudiantId)
                .orElseThrow(() -> new NoSuchElementException("Étudiant non trouvé avec ID: " + etudiantId));

        if (!etudiant.getRole().equals(Role.ETUDIANT)) {
            throw new IllegalArgumentException("Seul un étudiant peut soumettre une justification");
        }

        // Check if justification already exists for this absence
        if (justificationRepo.findByAbsenceId(absenceId).isPresent()) {
            throw new IllegalArgumentException("Une justification existe déjà pour cette absence");
        }

        Justification justification = new Justification();
        justification.setAbsence(absence);
        justification.setEtudiant(etudiant);
        justification.setRaison(raison);
        justification.setStatut(StatutJustification.EN_ATTENTE);
        justification.setDateEnvoi(LocalDateTime.now());

        // Handle file upload
        if (fichier != null && !fichier.isEmpty()) {
            String originalName = fichier.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            String savedName = UUID.randomUUID() + extension;

            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(uploadPath);
            Path targetPath = uploadPath.resolve(savedName);
            Files.copy(fichier.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            justification.setFichierNom(originalName);
            justification.setCheminFichier(savedName);
        }

        return justificationRepo.save(justification);
    }

    public Justification updateStatut(Long id, StatutJustification statut) {
        Justification justification = justificationRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Justification non trouvée avec ID: " + id));
        justification.setStatut(statut);
        return justificationRepo.save(justification);
    }

    public List<Justification> getAll() {
        return justificationRepo.findAll();
    }

    public List<Justification> getPending() {
        return justificationRepo.findByStatut(StatutJustification.EN_ATTENTE);
    }

    public List<Justification> getByEtudiant(Long etudiantId) {
        return justificationRepo.findByEtudiantId(etudiantId);
    }
}
