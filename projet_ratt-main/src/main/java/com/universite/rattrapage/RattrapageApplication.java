// src/main/java/com/universite/rattrapage/RattrapageApplication.java

package com.universite.rattrapage;

import com.universite.rattrapage.entity.User;
import com.universite.rattrapage.repository.UserRepository;
import com.universite.rattrapage.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class RattrapageApplication {

    public static void main(String[] args) {
        SpringApplication.run(RattrapageApplication.class, args);
    }

    // 🔐 Encodage des mots de passe
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 👤 Création automatique de l'admin au démarrage
    @Bean
    public CommandLineRunner initAdmin(UserRepository userRepo, UserService userService) {
        return args -> {
            if (userRepo.findByEmail("admin@univ.dz").isEmpty()) {
                userService.createAdmin("admin@univ.dz", "admin123", "Super", "Admin");
                System.out.println("✅ Admin créé : admin@univ.dz / admin123");
            }
        };
    }
}