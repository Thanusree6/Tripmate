-- TripMate AI — MySQL 8+ Database Schema
-- Tables: users, trips, itinerary_items, saved_places

CREATE DATABASE IF NOT EXISTS tripmate_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tripmate_ai;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  preferred_language ENUM('en', 'te', 'hi') NOT NULL DEFAULT 'en',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Trips
CREATE TABLE IF NOT EXISTS trips (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  destination VARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  num_days TINYINT UNSIGNED NOT NULL,
  travelers SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  dietary_preference ENUM('veg', 'non-veg', 'both') NOT NULL DEFAULT 'both',
  total_budget DECIMAL(12, 2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  budget_stay DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  budget_food DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  budget_travel DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  budget_activities DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  center_lat DECIMAL(10, 7) DEFAULT NULL,
  center_lng DECIMAL(10, 7) DEFAULT NULL,
  summary TEXT DEFAULT NULL,
  ai_source VARCHAR(30) NOT NULL DEFAULT 'gemini',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_trips_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_num_days CHECK (num_days BETWEEN 1 AND 7),
  CONSTRAINT chk_travelers CHECK (travelers >= 1),
  INDEX idx_trips_user_created (user_id, created_at DESC),
  INDEX idx_trips_destination (destination)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Itinerary Items (grouped by day_number and sort_order for proximity routing)
CREATE TABLE IF NOT EXISTS itinerary_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  trip_id INT UNSIGNED NOT NULL,
  day_number TINYINT UNSIGNED NOT NULL,
  item_type ENUM('hotel', 'breakfast', 'lunch', 'dinner', 'attraction', 'transport') NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  name VARCHAR(200) NOT NULL,
  description TEXT DEFAULT NULL,
  address VARCHAR(300) DEFAULT NULL,
  lat DECIMAL(10, 7) DEFAULT NULL,
  lng DECIMAL(10, 7) DEFAULT NULL,
  rating DECIMAL(2, 1) DEFAULT NULL,
  price_range VARCHAR(80) DEFAULT NULL,
  estimated_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  timings VARCHAR(120) DEFAULT NULL,
  duration_mins SMALLINT UNSIGNED DEFAULT NULL,
  dietary_tag VARCHAR(20) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_trip FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
  CONSTRAINT chk_item_day CHECK (day_number BETWEEN 1 AND 7),
  INDEX idx_items_trip_day (trip_id, day_number, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Saved Places (bookmarked spots by user)
CREATE TABLE IF NOT EXISTS saved_places (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  trip_id INT UNSIGNED DEFAULT NULL,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'attraction',
  destination VARCHAR(150) NOT NULL,
  address VARCHAR(300) DEFAULT NULL,
  lat DECIMAL(10, 7) DEFAULT NULL,
  lng DECIMAL(10, 7) DEFAULT NULL,
  rating DECIMAL(2, 1) DEFAULT NULL,
  price_range VARCHAR(80) DEFAULT NULL,
  timings VARCHAR(120) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_trip FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
  INDEX idx_saved_user (user_id, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
