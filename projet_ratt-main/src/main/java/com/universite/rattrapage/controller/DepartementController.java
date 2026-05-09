package com.universite.rattrapage.controller;

import com.universite.rattrapage.entity.Departement;
import com.universite.rattrapage.service.DepartementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departements")
public class DepartementController {

    @Autowired private DepartementService service;

    @GetMapping
    public List<Departement> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Departement getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public Departement create(@RequestBody Departement departement) {
        return service.create(departement);
    }

    @PutMapping("/{id}")
    public Departement update(@PathVariable Long id, @RequestBody Departement departement) {
        return service.update(id, departement);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}