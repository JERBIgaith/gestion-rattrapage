-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : lun. 02 mars 2026 à 12:02
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `rattrapage_db`
--

-- --------------------------------------------------------

--
-- Structure de la table `absence`
--

CREATE TABLE `absence` (
  `id` bigint(20) NOT NULL,
  `date` date NOT NULL,
  `motif` varchar(100) NOT NULL,
  `classe_id` bigint(20) NOT NULL,
  `departement_id` bigint(20) NOT NULL,
  `enseignant_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `absence`
--

INSERT INTO `absence` (`id`, `date`, `motif`, `classe_id`, `departement_id`, `enseignant_id`) VALUES
(1, '2025-11-22', 'Congé', 1, 2, 2),
(2, '2025-11-22', 'Formation', 1, 1, 2),
(3, '2025-11-20', 'Congé', 1, 2, 2),
(4, '2025-11-26', 'Réunion pédagogique', 1, 2, 2),
(5, '2025-11-22', 'Congé', 1, 2, 5),
(6, '2025-11-23', 'Congé', 3, 2, 2),
(7, '2025-11-28', 'Réunion pédagogique', 3, 4, 11),
(8, '2025-12-01', 'Réunion pédagogique', 2, 3, 5),
(9, '2025-11-29', 'Autre', 1, 2, 5),
(10, '2025-11-30', 'Maladie', 1, 2, 2),
(11, '2025-12-01', 'Réunion pédagogique', 1, 2, 2),
(12, '2025-12-02', 'Congé', 3, 1, 14),
(13, '2025-12-04', 'Formation', 3, 3, 2),
(14, '2025-12-04', 'Maladie', 1, 2, 5),
(15, '2025-12-09', 'Réunion pédagogique', 1, 1, 2),
(16, '2025-12-10', 'Congé', 1, 2, 2),
(17, '2025-12-12', 'Maladie', 1, 2, 2);

-- --------------------------------------------------------

--
-- Structure de la table `chapitre`
--

CREATE TABLE `chapitre` (
  `id` bigint(20) NOT NULL,
  `chemin_fichier` varchar(255) NOT NULL,
  `date_depot` datetime(6) NOT NULL,
  `nom_chapitre` varchar(255) NOT NULL,
  `nom_fichier` varchar(255) NOT NULL,
  `type_fichier` varchar(255) NOT NULL,
  `classe_id` bigint(20) NOT NULL,
  `departement_id` bigint(20) NOT NULL,
  `enseignant_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `chapitre`
--

INSERT INTO `chapitre` (`id`, `chemin_fichier`, `date_depot`, `nom_chapitre`, `nom_fichier`, `type_fichier`, `classe_id`, `departement_id`, `enseignant_id`) VALUES
(2, '/uploads/95f6f1e0-754b-4dc0-a3a9-b42a302fb26d_DP_10_1_Practice.docx', '2025-11-30 10:36:30.000000', 'chapite1', 'DP_10_1_Practice.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 1, 2, 2),
(3, '/uploads/734ed0cc-230e-4834-baa3-69ebf73bfeb3_DP_14_3_Practice.docx', '2025-12-01 19:57:36.000000', 'test', 'DP_14_3_Practice.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 2, 3, 2),
(4, '/uploads/52e2c6f4-a47c-4889-811e-96d481a442ce_DP_14_3_Practice.docx', '2025-12-01 22:23:40.000000', 'tp', 'DP_14_3_Practice.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 1, 2, 11),
(5, '/uploads/1379676a-aa4a-4854-a2a2-0747f5ff1e07_DP_10_4_Practice.docx', '2025-12-04 10:36:18.000000', 'chpt2', 'DP_10_4_Practice.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 1, 2, 5),
(6, '/uploads/7b0b5466-5afd-4958-b8ac-ed06af518918_page-de-garde.docx', '2025-12-12 12:38:44.000000', 'chapitre3', 'page-de-garde.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 1, 2, 2);

-- --------------------------------------------------------

--
-- Structure de la table `classe`
--

CREATE TABLE `classe` (
  `id` bigint(20) NOT NULL,
  `nom` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `classe`
--

INSERT INTO `classe` (`id`, `nom`) VALUES
(1, 'L1'),
(2, 'L2'),
(3, 'L3');

-- --------------------------------------------------------

--
-- Structure de la table `departement`
--

CREATE TABLE `departement` (
  `id` bigint(20) NOT NULL,
  `nom` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `departement`
--

INSERT INTO `departement` (`id`, `nom`) VALUES
(2, 'genie cevil'),
(3, 'mecanique'),
(4, 'svt'),
(1, 'technologie');

-- --------------------------------------------------------

--
-- Structure de la table `matiere`
--

CREATE TABLE `matiere` (
  `id` bigint(20) NOT NULL,
  `nom` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `matiere`
--

INSERT INTO `matiere` (`id`, `nom`) VALUES
(5, 'chimie'),
(4, 'deutsh'),
(2, 'gestion'),
(3, 'info'),
(1, 'math');

-- --------------------------------------------------------

--
-- Structure de la table `message`
--

CREATE TABLE `message` (
  `id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `is_read` bit(1) NOT NULL,
  `sent_at` datetime(6) NOT NULL,
  `receiver_id` bigint(20) NOT NULL,
  `sender_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `presence`
--

CREATE TABLE `presence` (
  `id` bigint(20) NOT NULL,
  `absent` bit(1) NOT NULL,
  `etudiant_id` bigint(20) NOT NULL,
  `rattrapage_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `presence`
--

INSERT INTO `presence` (`id`, `absent`, `etudiant_id`, `rattrapage_id`) VALUES
(1, b'1', 4, 2),
(2, b'1', 6, 2),
(3, b'1', 4, 5),
(4, b'1', 9, 1),
(5, b'1', 9, 12),
(6, b'1', 3, 10),
(7, b'1', 6, 10),
(8, b'1', 4, 13),
(9, b'1', 4, 14);

-- --------------------------------------------------------

--
-- Structure de la table `rattrapage`
--

CREATE TABLE `rattrapage` (
  `id` bigint(20) NOT NULL,
  `date_debut` datetime(6) NOT NULL,
  `date_fin` datetime(6) NOT NULL,
  `local` varchar(10) NOT NULL,
  `statut` enum('EN_ATTENTE','REFUSE','VALIDE') NOT NULL,
  `classe_id` bigint(20) NOT NULL,
  `departement_id` bigint(20) NOT NULL,
  `enseignant_id` bigint(20) NOT NULL,
  `terminer_seance` bit(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `rattrapage`
--

INSERT INTO `rattrapage` (`id`, `date_debut`, `date_fin`, `local`, `statut`, `classe_id`, `departement_id`, `enseignant_id`, `terminer_seance`) VALUES
(1, '2025-12-20 13:00:00.000000', '2025-12-20 15:00:00.000000', '1.1', 'VALIDE', 2, 1, 5, b'1'),
(2, '2025-11-23 07:30:00.000000', '2025-11-23 11:30:00.000000', '1.3', 'VALIDE', 1, 2, 2, b'1'),
(3, '2025-11-24 07:30:00.000000', '2025-11-24 14:30:00.000000', '2.1', 'VALIDE', 2, 1, 2, b'1'),
(5, '2025-11-23 07:30:00.000000', '2025-11-23 09:00:00.000000', '2.2', 'VALIDE', 1, 2, 5, b'1'),
(6, '2025-11-29 12:45:00.000000', '2025-11-29 15:50:00.000000', '2.2', 'REFUSE', 3, 1, 11, b'0'),
(7, '2025-11-27 08:10:00.000000', '2025-11-27 12:40:00.000000', '1.3', 'VALIDE', 2, 4, 5, b'1'),
(8, '2025-11-30 12:00:00.000000', '2025-11-30 15:00:00.000000', '2.2', 'REFUSE', 3, 2, 5, b'0'),
(9, '2025-12-01 09:10:00.000000', '2025-12-01 10:10:00.000000', '1.2', 'VALIDE', 1, 4, 5, b'0'),
(10, '2025-12-03 08:00:00.000000', '2025-12-03 10:00:00.000000', '2.1', 'VALIDE', 1, 1, 2, b'1'),
(11, '2025-12-04 09:00:00.000000', '2025-12-04 12:00:00.000000', '2.2', 'EN_ATTENTE', 2, 4, 7, b'1'),
(12, '2025-11-29 10:00:00.000000', '2025-11-29 13:00:00.000000', '2.2', 'REFUSE', 2, 3, 2, b'1'),
(13, '2025-12-02 09:20:00.000000', '2025-12-02 12:20:00.000000', '2.3', 'VALIDE', 1, 2, 2, b'1'),
(14, '2025-12-04 09:00:00.000000', '2025-12-04 11:00:00.000000', '2.1', 'VALIDE', 1, 2, 2, b'1'),
(15, '2025-12-08 08:50:00.000000', '2025-12-08 11:50:00.000000', '2.3', 'EN_ATTENTE', 1, 2, 2, b'0'),
(16, '2025-12-09 09:00:00.000000', '2025-12-09 12:09:00.000000', '1.3', 'EN_ATTENTE', 2, 3, 2, b'0'),
(17, '2025-12-13 13:30:00.000000', '2025-12-13 16:00:00.000000', '1.3', 'VALIDE', 1, 2, 2, b'0');

-- --------------------------------------------------------

--
-- Structure de la table `user`
--

CREATE TABLE `user` (
  `id` bigint(20) NOT NULL,
  `element_classe` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `prenom` varchar(255) DEFAULT NULL,
  `role` varchar(255) NOT NULL,
  `statut` varchar(255) NOT NULL,
  `departement_id` bigint(20) DEFAULT NULL,
  `matiere_id` bigint(20) DEFAULT NULL,
  `classe_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `user`
--

INSERT INTO `user` (`id`, `element_classe`, `email`, `nom`, `password`, `prenom`, `role`, `statut`, `departement_id`, `matiere_id`, `classe_id`) VALUES
(1, NULL, 'admin@univ.dz', 'Super', '$2a$10$ovKnbRb9x2Jg1Ir3qNUd6uyFECqOS5smmy8..0.tlPED30dLfUkGy', 'Admin', 'ADMIN', 'ACTIF', NULL, NULL, NULL),
(2, 'L1', 'prof.math@univ.dz', 'Benali', '$2a$10$tGAvA45XayXzsb2nL1xaSeS7dJBGxSThBkFZmH/fRbUKVIkd0diau', 'Ahmed', 'ENSEIGNANT', 'ACTIF', 2, 1, 1),
(3, 'L1', 'etud.info@univ.dz', 'Djemai', '$2a$10$1V3CYqwjBWWW7LSOxp37kuyJMk0bgvFlVBuiMOTlvQMp2wJJ3d1WK', 'Yasmine', 'ETUDIANT', 'ACTIF', 1, NULL, 1),
(4, 'L1', 'walidchouadhi7@gmail.com', 'walid', '$2a$10$UR/PAs24FPs9uNaDm9awKusWXsZCgiVD7Oo50mWgrZQUkgRN.OMW.', 'walid', 'ETUDIANT', 'ACTIF', 2, NULL, 1),
(5, 'L2', 'ahmed@gmail.com', 'ahmed', '$2a$10$I6RnDHc2KaIizOCS8F7vhOofK/NrTRhueopakppx5aYsML2.kGBhy', 'ahmed', 'ENSEIGNANT', 'ACTIF', 4, 4, 2),
(6, 'L1', 'salah@gmail.com', 'salah', '$2a$10$i9kTQPO.jKjJLo1Hv282FO9rBrU3HmIsP4tASDDnWJzqqt3oJMI3a', 'salah', 'ETUDIANT', 'ACTIF', 3, NULL, 1),
(7, 'L2', 'mouhsen@gmail.com', 'mouhsen', '$2a$10$vYr/ebes8VT4L0JOlr05/eoSnpAdh4qEccnbIrScM2xIxkW/3OnLO', 'mouhsen', 'ENSEIGNANT', 'ACTIF', 3, 2, 2),
(8, NULL, 'azeaz@geg.cvvp', 'zdzd', '$2a$10$7KfmMEfblPzqvHx2BU9YxOn5zfaKIkmKbAbSrJylInTWAg.NyFJ8S', 'zdzd', 'ENSEIGNANT', 'ACTIF', NULL, 1, NULL),
(9, 'L2', 'safa@gmail.com', 'safa', '$2a$10$eSwjw1f81CECmRKUC5U1lumxhNdQWIotUOih2wfjlgtJuhD9AcQjC', 'safa', 'ETUDIANT', 'ACTIF', 3, NULL, 2),
(10, 'L3', 'benoo@gmail.com', 'beno', '$2a$10$gyI3E3lOuNqH9LoAsbF5oOgAYncpSmsOwRnWivwcBKTiJOw9ZjdOu', 'benoo', 'ETUDIANT', 'ACTIF', 2, NULL, 3),
(11, NULL, 'senda@gmail.com', 'senda', '$2a$10$fGhczKJxb40IlliciB4JKuadhh8lM8zDWtfmjf5vBbxXE6lRxZk/y', 'senda', 'ENSEIGNANT', 'ACTIF', NULL, 3, NULL),
(12, 'L3', 'sameh@gmail.com', 'sameh', '$2a$10$zWBZBFXNOP5MR8rNwV1zDOHOLRRA/1oBwMqfdG3BYcq.mSl7.vMYy', 'sameh', 'ETUDIANT', 'ACTIF', 1, NULL, 3),
(13, NULL, 'samir@gmail.com', 'samir', '$2a$10$DZ.a6Z/ymYP2vmIWxgtB.e4LNdoxTWrCVI0Xsf9NECMX0SA7HVu9q', 'samir', 'ENSEIGNANT', 'EN_ATTENTE', NULL, 2, NULL),
(14, NULL, 'safaa@gmail.com', 'safa', '$2a$10$TWfaPzg08dR06d2rA./XiuxMY7zK1XYEtRU5SBcPU0nf89L7xPWie', 'ahmed', 'ENSEIGNANT', 'ACTIF', NULL, 2, NULL),
(15, NULL, 'toto@gmail.com', 'toto', '$2a$10$E19Or1Fp3KUs8Kt7h5eEieMTjxZgMWRb0WyF5/GcupH2UtdpjKjpK', 'toto', 'ETUDIANT', 'EN_ATTENTE', 3, NULL, NULL),
(16, NULL, 'morad@gmail.com', 'morad', '$2a$10$skmG..3xQ2A4Uk11X6/b4.KDEZYZRqC1XPCpweojai6Eqpi0whDjy', 'morad', 'ETUDIANT', 'EN_ATTENTE', 3, NULL, NULL),
(17, 'L3', 'ahlem@gmail.com', 'ahlem', '$2a$10$m0f.735TlF388z6XbSZSMuNhebIPdftuhFJxUKlvMmBE7lIzkiOiy', 'ahlem', 'ETUDIANT', 'ACTIF', 2, NULL, 3);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `absence`
--
ALTER TABLE `absence`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKf18tbrti1x3uj5bhr2cgh2747` (`classe_id`),
  ADD KEY `FK7pv4rbfayd6uydk8i6fmgro4d` (`departement_id`),
  ADD KEY `FKfoybo6f4hhle6bgc2t7d9987p` (`enseignant_id`);

--
-- Index pour la table `chapitre`
--
ALTER TABLE `chapitre`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKpf9cm44miqaweo275d7rsvwq6` (`classe_id`),
  ADD KEY `FKl3cu2y36glirx40knuke4rt85` (`departement_id`),
  ADD KEY `FKel8clc29d45g63g5b9qpb5msh` (`enseignant_id`);

--
-- Index pour la table `classe`
--
ALTER TABLE `classe`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKhu6eyu0cag98cyic04gq4e1jo` (`nom`);

--
-- Index pour la table `departement`
--
ALTER TABLE `departement`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKjbmk4bl6awhfv82n6xywtxe5d` (`nom`);

--
-- Index pour la table `matiere`
--
ALTER TABLE `matiere`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKt26eepai4pf0ty5qe2p3jffx9` (`nom`);

--
-- Index pour la table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK86f0kc2mt26ifwupnivu6v8oa` (`receiver_id`),
  ADD KEY `FKcnj2qaf5yc36v2f90jw2ipl9b` (`sender_id`);

--
-- Index pour la table `presence`
--
ALTER TABLE `presence`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK6qvoolbsku5vidx3ewb5bpq8n` (`etudiant_id`,`rattrapage_id`),
  ADD KEY `FKtp3dik0qkqrb40b8uyldirxpp` (`rattrapage_id`);

--
-- Index pour la table `rattrapage`
--
ALTER TABLE `rattrapage`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKie1y16f5kftbmrnhspfsbhk0o` (`classe_id`),
  ADD KEY `FK7uvut6f0i79nk7y71xu3lm1qb` (`departement_id`),
  ADD KEY `FKgjcmiyphc408bdqj5vwh0cher` (`enseignant_id`);

--
-- Index pour la table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK_ob8kqyqqgmefl0aco34akdtpe` (`email`),
  ADD UNIQUE KEY `UKob8kqyqqgmefl0aco34akdtpe` (`email`),
  ADD KEY `FKrc15tfmw1v8xl1u659ypf9418` (`departement_id`),
  ADD KEY `FKtmv5j05j7daqec7y1m28mspnm` (`matiere_id`),
  ADD KEY `FKc9mscol8rp167pn9pon5a4nsb` (`classe_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `absence`
--
ALTER TABLE `absence`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT pour la table `chapitre`
--
ALTER TABLE `chapitre`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `classe`
--
ALTER TABLE `classe`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `departement`
--
ALTER TABLE `departement`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `matiere`
--
ALTER TABLE `matiere`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `message`
--
ALTER TABLE `message`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `presence`
--
ALTER TABLE `presence`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `rattrapage`
--
ALTER TABLE `rattrapage`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT pour la table `user`
--
ALTER TABLE `user`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `absence`
--
ALTER TABLE `absence`
  ADD CONSTRAINT `FK7pv4rbfayd6uydk8i6fmgro4d` FOREIGN KEY (`departement_id`) REFERENCES `departement` (`id`),
  ADD CONSTRAINT `FKf18tbrti1x3uj5bhr2cgh2747` FOREIGN KEY (`classe_id`) REFERENCES `classe` (`id`),
  ADD CONSTRAINT `FKfoybo6f4hhle6bgc2t7d9987p` FOREIGN KEY (`enseignant_id`) REFERENCES `user` (`id`);

--
-- Contraintes pour la table `chapitre`
--
ALTER TABLE `chapitre`
  ADD CONSTRAINT `FKel8clc29d45g63g5b9qpb5msh` FOREIGN KEY (`enseignant_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `FKl3cu2y36glirx40knuke4rt85` FOREIGN KEY (`departement_id`) REFERENCES `departement` (`id`),
  ADD CONSTRAINT `FKpf9cm44miqaweo275d7rsvwq6` FOREIGN KEY (`classe_id`) REFERENCES `classe` (`id`);

--
-- Contraintes pour la table `message`
--
ALTER TABLE `message`
  ADD CONSTRAINT `FK86f0kc2mt26ifwupnivu6v8oa` FOREIGN KEY (`receiver_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `FKcnj2qaf5yc36v2f90jw2ipl9b` FOREIGN KEY (`sender_id`) REFERENCES `user` (`id`);

--
-- Contraintes pour la table `presence`
--
ALTER TABLE `presence`
  ADD CONSTRAINT `FKbeogatlkiyxl22gumyms1wsui` FOREIGN KEY (`etudiant_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `FKtp3dik0qkqrb40b8uyldirxpp` FOREIGN KEY (`rattrapage_id`) REFERENCES `rattrapage` (`id`);

--
-- Contraintes pour la table `rattrapage`
--
ALTER TABLE `rattrapage`
  ADD CONSTRAINT `FK7uvut6f0i79nk7y71xu3lm1qb` FOREIGN KEY (`departement_id`) REFERENCES `departement` (`id`),
  ADD CONSTRAINT `FKgjcmiyphc408bdqj5vwh0cher` FOREIGN KEY (`enseignant_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `FKie1y16f5kftbmrnhspfsbhk0o` FOREIGN KEY (`classe_id`) REFERENCES `classe` (`id`);

--
-- Contraintes pour la table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `FKc9mscol8rp167pn9pon5a4nsb` FOREIGN KEY (`classe_id`) REFERENCES `classe` (`id`),
  ADD CONSTRAINT `FKrc15tfmw1v8xl1u659ypf9418` FOREIGN KEY (`departement_id`) REFERENCES `departement` (`id`),
  ADD CONSTRAINT `FKtmv5j05j7daqec7y1m28mspnm` FOREIGN KEY (`matiere_id`) REFERENCES `matiere` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
