-- ========================================
-- 1. Create Database
-- ========================================

CREATE DATABASE IF NOT EXISTS stayease;

USE stayease;


-- ========================================
-- 2. Users Table
-- ========================================

CREATE TABLE IF NOT EXISTS users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(120) NOT NULL,

    email VARCHAR(190) UNIQUE NOT NULL,

    password VARCHAR(255) NOT NULL,

    role ENUM(
        'customer',
        'owner',
        'admin'
    ) NOT NULL DEFAULT 'customer'

);


-- ========================================
-- 3. Hotels Table
-- ========================================

CREATE TABLE IF NOT EXISTS hotels (

    id INT AUTO_INCREMENT PRIMARY KEY,

    owner_id INT NOT NULL,

    name VARCHAR(150) NOT NULL,

    city VARCHAR(100) NOT NULL,

    description TEXT,

    image VARCHAR(1000),

    approved BOOLEAN DEFAULT FALSE,

    FOREIGN KEY (owner_id)
        REFERENCES users(id)

);


-- ========================================
-- 4. Rooms Table
-- ========================================

CREATE TABLE IF NOT EXISTS rooms (

    id INT AUTO_INCREMENT PRIMARY KEY,

    hotel_id INT NOT NULL,

    name VARCHAR(100) NOT NULL,

    price DECIMAL(10,2) NOT NULL,

    capacity INT NOT NULL,

    stock INT NOT NULL,

    FOREIGN KEY (hotel_id)
        REFERENCES hotels(id)

);


-- ========================================
-- 5. Bookings Table
-- ========================================

CREATE TABLE IF NOT EXISTS bookings (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    room_id INT NOT NULL,

    check_in DATE NOT NULL,

    check_out DATE NOT NULL,

    guests INT NOT NULL,

    total DECIMAL(12,2) NOT NULL,

    status ENUM(
        'confirmed',
        'cancelled',
        'checked_in',
        'completed'
    ) DEFAULT 'confirmed',

    payment ENUM(
        'pay_at_hotel',
        'demo_paid'
    ) DEFAULT 'pay_at_hotel',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id),

    FOREIGN KEY (room_id)
        REFERENCES rooms(id)

);


-- ========================================
-- 6. Reviews Table
-- ========================================

CREATE TABLE IF NOT EXISTS reviews (

    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT UNIQUE NOT NULL,

    rating INT NOT NULL,

    comment TEXT,

    FOREIGN KEY (booking_id)
        REFERENCES bookings(id)

);
