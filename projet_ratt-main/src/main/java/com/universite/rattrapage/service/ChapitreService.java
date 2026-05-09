// src/main/java/com/universite/rattrapage/service/ChapitreService.java
package com.universite.rattrapage.service;

import com.universite.rattrapage.entity.Chapitre;
import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.repository.ChapitreRepository;
import com.universite.rattrapage.repository.UserRepository;
import com.universite.rattrapage.repository.DepartementRepository;
import com.universite.rattrapage.repository.ClasseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ChapitreService {

    @Autowired
    private ChapitreRepository repo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private DepartementRepository depRepo;

    @Autowired
    private ClasseRepository classeRepo;

    public Chapitre deposerChapitre(
        Long enseignantId,
        Long departementId,
        Long classeId,
        String nomChapitre,
        MultipartFile fichier
    ) throws IOException {
        User enseignant = userRepo.findById(enseignantId).orElseThrow();
        var departement = depRepo.findById(departementId).orElseThrow();
        var classe = classeRepo.findById(classeId).orElseThrow();

        Path uploadDir = Paths.get(".").toAbsolutePath().normalize().resolve("uploads");
        Files.createDirectories(uploadDir);

        String nomUnique = UUID.randomUUID().toString() + "_" + fichier.getOriginalFilename();
        Path chemin = uploadDir.resolve(nomUnique);
        Files.write(chemin, fichier.getBytes());

        Chapitre c = new Chapitre();
        c.setEnseignant(enseignant);
        c.setDepartement(departement);
        c.setClasse(classe);
        c.setNomChapitre(nomChapitre);
        c.setNomFichier(fichier.getOriginalFilename());
        c.setCheminFichier("/uploads/" + nomUnique);
        c.setTypeFichier(fichier.getContentType());
        c.setDateDepot(LocalDateTime.now());

        return repo.save(c);
    }

    // ✅ Méthode pour remplacer le fichier
    public Chapitre updateChapitre(
        Long id,
        String nomChapitre,
        MultipartFile nouveauFichier
    ) throws IOException {
        Chapitre c = repo.findById(id).orElseThrow();

        // Supprimer l'ancien fichier
        Path ancienChemin = Paths.get(".").toAbsolutePath().normalize().resolve("uploads").resolve(c.getNomFichier());
        Files.deleteIfExists(ancienChemin);

        // Sauvegarder le nouveau
        String nouveauNomUnique = UUID.randomUUID().toString() + "_" + nouveauFichier.getOriginalFilename();
        Path nouveauChemin = Paths.get(".").toAbsolutePath().normalize().resolve("uploads").resolve(nouveauNomUnique);
        Files.createDirectories(nouveauChemin.getParent());
        Files.write(nouveauChemin, nouveauFichier.getBytes());

        c.setNomChapitre(nomChapitre);
        c.setNomFichier(nouveauFichier.getOriginalFilename());
        c.setCheminFichier("/uploads/" + nouveauNomUnique);
        c.setTypeFichier(nouveauFichier.getContentType());
        c.setDateDepot(LocalDateTime.now());

        return repo.save(c);
    }

    // ✅ Méthode pour modifier seulement le nom (pas de fichier)
    public Chapitre updateNomChapitre(Long id, String nomChapitre) {
        Chapitre c = repo.findById(id).orElseThrow();
        c.setNomChapitre(nomChapitre);
        c.setDateDepot(LocalDateTime.now());
        return repo.save(c);
    }

    public void supprimerChapitre(Long id) {
        Chapitre c = repo.findById(id).orElseThrow();
        Path filePath = Paths.get(".").toAbsolutePath().normalize().resolve("uploads").resolve(c.getNomFichier());
        try {
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Ignorer
        }
        repo.deleteById(id);
    }

    public List<Chapitre> getChapitresEtudiant(Long depId, Long classeId) {
        return repo.findByDepartementIdAndClasseId(depId, classeId);
    }

    public List<Chapitre> getChapitresEnseignant(Long enseignantId) {
        return repo.findByEnseignantId(enseignantId);
    }

    public Optional<Chapitre> findById(Long id) {
        return repo.findById(id);
    }
}