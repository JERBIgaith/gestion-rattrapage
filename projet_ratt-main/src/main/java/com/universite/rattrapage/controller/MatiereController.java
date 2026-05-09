package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Matiere;
import com.universite.rattrapage.service.MatiereService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matieres")
public class MatiereController {

    @Autowired private MatiereService service;

    @GetMapping
    public List<Matiere> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Matiere getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public Matiere create(@RequestBody Matiere matiere) {
        return service.create(matiere);
    }

    @PutMapping("/{id}")
    public Matiere update(@PathVariable Long id, @RequestBody Matiere matiere) {
        return service.update(id, matiere);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}