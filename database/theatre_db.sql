-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 05, 2026 at 07:20 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `theatre_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `reservation_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `showtime_id` int(11) NOT NULL,
  `seat_id` int(11) NOT NULL,
  `status` enum('confirmed','cancelled') DEFAULT 'confirmed',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `seats`
--

CREATE TABLE `seats` (
  `seat_id` int(11) NOT NULL,
  `theatre_id` int(11) NOT NULL,
  `seat_row` varchar(5) NOT NULL,
  `seat_number` int(11) NOT NULL,
  `category` enum('standard','vip','balcony') DEFAULT 'standard',
  `price` decimal(6,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `seats`
--

INSERT INTO `seats` (`seat_id`, `theatre_id`, `seat_row`, `seat_number`, `category`, `price`) VALUES
(1, 1, 'A', 1, 'vip', 35.00),
(2, 1, 'A', 2, 'vip', 35.00),
(3, 1, 'A', 3, 'vip', 35.00),
(4, 1, 'A', 4, 'vip', 35.00),
(5, 1, 'A', 5, 'vip', 35.00),
(6, 1, 'B', 1, 'standard', 20.00),
(7, 1, 'B', 2, 'standard', 20.00),
(8, 1, 'B', 3, 'standard', 20.00),
(9, 1, 'B', 4, 'standard', 20.00),
(10, 1, 'B', 5, 'standard', 20.00),
(11, 1, 'C', 1, 'standard', 20.00),
(12, 1, 'C', 2, 'standard', 20.00),
(13, 1, 'C', 3, 'standard', 20.00),
(14, 1, 'C', 4, 'standard', 20.00),
(15, 1, 'C', 5, 'standard', 20.00),
(16, 1, 'D', 1, 'balcony', 15.00),
(17, 1, 'D', 2, 'balcony', 15.00),
(18, 1, 'D', 3, 'balcony', 15.00),
(19, 1, 'D', 4, 'balcony', 15.00),
(20, 1, 'D', 5, 'balcony', 15.00),
(21, 2, 'A', 1, 'vip', 35.00),
(22, 2, 'A', 2, 'vip', 35.00),
(23, 2, 'A', 3, 'vip', 35.00),
(24, 2, 'A', 4, 'vip', 35.00),
(25, 2, 'A', 5, 'vip', 35.00),
(26, 2, 'B', 1, 'standard', 20.00),
(27, 2, 'B', 2, 'standard', 20.00),
(28, 2, 'B', 3, 'standard', 20.00),
(29, 2, 'B', 4, 'standard', 20.00),
(30, 2, 'B', 5, 'standard', 20.00),
(31, 2, 'C', 1, 'balcony', 15.00),
(32, 2, 'C', 2, 'balcony', 15.00),
(33, 2, 'C', 3, 'balcony', 15.00),
(34, 2, 'C', 4, 'balcony', 15.00),
(35, 2, 'C', 5, 'balcony', 15.00),
(36, 3, 'A', 1, 'vip', 35.00),
(37, 3, 'A', 2, 'vip', 35.00),
(38, 3, 'A', 3, 'vip', 35.00),
(39, 3, 'A', 4, 'vip', 35.00),
(40, 3, 'A', 5, 'vip', 35.00),
(41, 3, 'B', 1, 'standard', 20.00),
(42, 3, 'B', 2, 'standard', 20.00),
(43, 3, 'B', 3, 'standard', 20.00),
(44, 3, 'B', 4, 'standard', 20.00),
(45, 3, 'B', 5, 'standard', 20.00),
(46, 3, 'C', 1, 'balcony', 15.00),
(47, 3, 'C', 2, 'balcony', 15.00),
(48, 3, 'C', 3, 'balcony', 15.00),
(49, 3, 'C', 4, 'balcony', 15.00),
(50, 3, 'C', 5, 'balcony', 15.00);

-- --------------------------------------------------------

--
-- Table structure for table `shows`
--

CREATE TABLE `shows` (
  `show_id` int(11) NOT NULL,
  `theatre_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `duration` int(11) NOT NULL,
  `age_rating` varchar(10) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `shows`
--

INSERT INTO `shows` (`show_id`, `theatre_id`, `title`, `description`, `duration`, `age_rating`, `image_url`) VALUES
(1, 1, 'Αντιγόνη', 'Η τραγωδία του Σοφοκλή σε σύγχρονη σκηνοθεσία', 120, 'ALL', NULL),
(2, 1, 'Ο Βυσσινόκηπος', 'Κλασικό έργο του Τσέχωφ', 150, '12+', NULL),
(3, 2, 'Ηλέκτρα', 'Τραγωδία του Σοφοκλή', 90, 'ALL', NULL),
(4, 3, 'Ρωμαίος & Ιουλιέτα', 'Σαίξπηρ σε νέα παραγωγή', 130, 'ALL', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `showtimes`
--

CREATE TABLE `showtimes` (
  `showtime_id` int(11) NOT NULL,
  `show_id` int(11) NOT NULL,
  `show_date` date NOT NULL,
  `show_time` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `showtimes`
--

INSERT INTO `showtimes` (`showtime_id`, `show_id`, `show_date`, `show_time`) VALUES
(1, 1, '2026-05-10', '20:30:00'),
(2, 1, '2026-05-11', '18:00:00'),
(3, 1, '2026-05-15', '20:30:00'),
(4, 2, '2026-05-12', '20:00:00'),
(5, 2, '2026-05-13', '20:00:00'),
(6, 3, '2026-05-14', '19:00:00'),
(7, 4, '2026-05-16', '21:00:00'),
(8, 4, '2026-05-17', '21:00:00'),
(9, 1, '2026-06-01', '20:30:00'),
(10, 1, '2026-06-02', '18:00:00'),
(11, 2, '2026-06-05', '20:00:00'),
(12, 3, '2026-06-10', '19:00:00'),
(13, 4, '2026-06-15', '21:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `theatres`
--

CREATE TABLE `theatres` (
  `theatre_id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `location` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `theatres`
--

INSERT INTO `theatres` (`theatre_id`, `name`, `location`, `description`, `image_url`) VALUES
(1, 'Εθνικό Θέατρο', 'Αθήνα, Αγίου Κωνσταντίνου 22', 'Το κεντρικό εθνικό θέατρο της Ελλάδας', NULL),
(2, 'Θέατρο Τέχνης', 'Αθήνα, Φρυνίχου 14', 'Ιστορικό θέατρο στο κέντρο της Αθήνας', NULL),
(3, 'ΚΘΒΕ', 'Θεσσαλονίκη, Εθνικής Αμύνης 2', 'Κρατικό Θέατρο Βορείου Ελλάδος', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`reservation_id`),
  ADD UNIQUE KEY `unique_reservation` (`showtime_id`,`seat_id`,`status`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `seat_id` (`seat_id`),
  ADD KEY `idx_showtime_seat` (`showtime_id`,`seat_id`);

--
-- Indexes for table `seats`
--
ALTER TABLE `seats`
  ADD PRIMARY KEY (`seat_id`),
  ADD UNIQUE KEY `unique_seat` (`theatre_id`,`seat_row`,`seat_number`);

--
-- Indexes for table `shows`
--
ALTER TABLE `shows`
  ADD PRIMARY KEY (`show_id`),
  ADD KEY `theatre_id` (`theatre_id`);

--
-- Indexes for table `showtimes`
--
ALTER TABLE `showtimes`
  ADD PRIMARY KEY (`showtime_id`),
  ADD KEY `show_id` (`show_id`);

--
-- Indexes for table `theatres`
--
ALTER TABLE `theatres`
  ADD PRIMARY KEY (`theatre_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `reservation_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=169;

--
-- AUTO_INCREMENT for table `seats`
--
ALTER TABLE `seats`
  MODIFY `seat_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `shows`
--
ALTER TABLE `shows`
  MODIFY `show_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `showtimes`
--
ALTER TABLE `showtimes`
  MODIFY `showtime_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `theatres`
--
ALTER TABLE `theatres`
  MODIFY `theatre_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `reservations`
--
ALTER TABLE `reservations`
  ADD CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`showtime_id`) REFERENCES `showtimes` (`showtime_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reservations_ibfk_3` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`seat_id`) ON DELETE CASCADE;

--
-- Constraints for table `seats`
--
ALTER TABLE `seats`
  ADD CONSTRAINT `seats_ibfk_1` FOREIGN KEY (`theatre_id`) REFERENCES `theatres` (`theatre_id`) ON DELETE CASCADE;

--
-- Constraints for table `shows`
--
ALTER TABLE `shows`
  ADD CONSTRAINT `shows_ibfk_1` FOREIGN KEY (`theatre_id`) REFERENCES `theatres` (`theatre_id`) ON DELETE CASCADE;

--
-- Constraints for table `showtimes`
--
ALTER TABLE `showtimes`
  ADD CONSTRAINT `showtimes_ibfk_1` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
