// src/main/java/com/universite/rattrapage/controller/ChapitreController.java
package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Chapitre;
import com.universite.rattrapage.service.ChapitreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/chapitres")
public class ChapitreController {

    @Autowired
    private ChapitreService service;

    @PostMapping("/deposer")
    public Chapitre deposer(
        @RequestParam Long enseignantId,
        @RequestParam Long departementId,
        @RequestParam Long classeId,
        @RequestParam String nomChapitre,
        @RequestParam("fichier") MultipartFile fichier
    ) throws IOException {
        return service.deposerChapitre(enseignantId, departementId, classeId, nomChapitre, fichier);
    }

    // ✅ Endpoint de modification avec fichier optionnel
    @PutMapping("/{id}")
    public Chapitre update(
        @PathVariable Long id,
        @RequestParam String nomChapitre,
        @RequestParam(value = "fichier", required = false) MultipartFile fichier
    ) throws IOException {
        if (fichier != null && !fichier.isEmpty()) {
            return service.updateChapitre(id, nomChapitre, fichier);
        } else {
            return service.updateNomChapitre(id, nomChapitre);
        }
    }

    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable Long id) {
        service.supprimerChapitre(id);
    }

    @GetMapping("/etudiant")
    public List<Chapitre> pourEtudiant(
        @RequestParam Long departementId,
        @RequestParam Long classeId
    ) {
        return service.getChapitresEtudiant(departementId, classeId);
    }

    @GetMapping("/enseignant")
    public List<Chapitre> pourEnseignant(@RequestParam Long enseignantId) {
        return service.getChapitresEnseignant(enseignantId);
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<byte[]> download(@PathVariable Long id) throws IOException {
        Chapitre chapitre = service.findById(id)
            .orElseThrow(() -> new RuntimeException("Chapitre non trouvé"));

        Path filePath = Paths.get(".").toAbsolutePath().normalize().resolve("uploads").resolve(chapitre.getNomFichier());
        byte[] fileContent = Files.readAllBytes(filePath);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(chapitre.getTypeFichier()));
        headers.setContentDispositionFormData("attachment", chapitre.getNomFichier());

        return ResponseEntity.ok()
                .headers(headers)
                .body(fileContent);
    }
}