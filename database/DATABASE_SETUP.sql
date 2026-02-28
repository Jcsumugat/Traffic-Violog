-- ============================================================================
-- Traffic Violog System - Database Setup
-- Execute these commands in phpMyAdmin or MySQL command line
-- ============================================================================

-- Create Officers Table
CREATE TABLE officers (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    badge_number VARCHAR(50) UNIQUE,
    rank VARCHAR(50),
    department VARCHAR(100),
    role ENUM('officer', 'pnp_admin', 'lgu_admin') DEFAULT 'officer',
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================

-- Create Violation Types Table
CREATE TABLE violation_types (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    base_fine DECIMAL(10, 2) NOT NULL,
    repeat_offense_multiplier DECIMAL(5, 2) DEFAULT 1.5,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================

-- Create Violations Table
CREATE TABLE violations (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    officer_id BIGINT UNSIGNED NOT NULL,
    vehicle_plate VARCHAR(20) NOT NULL,
    vehicle_type ENUM('motorcycle', 'car', 'truck', 'bus', 'van', 'other') DEFAULT 'car',
    violation_type_id BIGINT UNSIGNED NOT NULL,
    violation_date DATETIME NOT NULL,
    location VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    violator_name VARCHAR(100),
    violator_contact VARCHAR(20),
    description TEXT,
    photo_evidence VARCHAR(255),
    status ENUM('recorded', 'ticketed', 'paid', 'contested', 'dismissed') DEFAULT 'recorded',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE CASCADE,
    FOREIGN KEY (violation_type_id) REFERENCES violation_types(id) ON DELETE CASCADE,
    
    INDEX idx_officer_id (officer_id),
    INDEX idx_vehicle_plate (vehicle_plate),
    INDEX idx_violation_date (violation_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================

-- Create E-Tickets Table
CREATE TABLE etickets (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    violation_id BIGINT UNSIGNED NOT NULL,
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    violator_name VARCHAR(100),
    violator_email VARCHAR(100),
    violator_phone VARCHAR(20),
    fine_amount DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('issued', 'delivered', 'paid', 'overdue', 'disputed', 'dismissed') DEFAULT 'issued',
    sent_via ENUM('sms', 'email', 'both', 'manual') DEFAULT 'email',
    sent_date TIMESTAMP NULL,
    paid_date TIMESTAMP NULL,
    payment_reference VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (violation_id) REFERENCES violations(id) ON DELETE CASCADE,
    
    INDEX idx_ticket_number (ticket_number),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================

-- Create Payments Table
CREATE TABLE payments (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    eticket_id BIGINT UNSIGNED NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'check', 'online', 'bank_transfer') DEFAULT 'cash',
    payment_date DATETIME NOT NULL,
    received_by BIGINT UNSIGNED NOT NULL,
    reference_number VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (eticket_id) REFERENCES etickets(id) ON DELETE CASCADE,
    FOREIGN KEY (received_by) REFERENCES officers(id) ON DELETE CASCADE,
    
    INDEX idx_eticket_id (eticket_id),
    INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================

-- Create Attendance Table (Optional)
CREATE TABLE attendance (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    officer_id BIGINT UNSIGNED NOT NULL,
    login_time TIMESTAMP NOT NULL,
    logout_time TIMESTAMP NULL,
    location_login VARCHAR(255),
    location_logout VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE CASCADE,
    
    INDEX idx_officer_id (officer_id),
    INDEX idx_login_time (login_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Sample Data (Optional - Insert after tables are created)
-- ============================================================================

-- Insert Sample Violation Types
INSERT INTO violation_types (code, name, description, base_fine, repeat_offense_multiplier) VALUES
('01', 'Over Speeding', 'Driving beyond posted speed limit', 500.00, 1.5),
('02', 'Illegal Parking', 'Parking in unauthorized location', 300.00, 1.5),
('03', 'No Helmet', 'Motorcycle rider without helmet', 400.00, 2.0),
('04', 'Disregarding Traffic Light', 'Passing red light', 1000.00, 2.0),
('05', 'Expired Registration', 'Vehicle with expired registration', 600.00, 1.5);

-- Insert Sample Officer (for testing)
-- Password: password (hashed with bcrypt)
INSERT INTO officers (username, email, password, first_name, last_name, badge_number, rank, department, role, phone, is_active) VALUES
('officer1', 'officer1@example.com', '$2y$12$G.hqhDDVDGzlyFp3p3FHLux/1rLGxTf5k6NxdJoFG3fRmW2.YLdpO', 'John', 'Doe', 'PNP-001', 'Patrolman', 'Traffic Division', 'officer', '09123456789', TRUE),
('admin_pnp', 'admin@pnp.gov.ph', '$2y$12$G.hqhDDVDGzlyFp3p3FHLux/1rLGxTf5k6NxdJoFG3fRmW2.YLdpO', 'Maria', 'Santos', 'PNP-ADM-001', 'Inspector', 'PNP Command Center', 'pnp_admin', '09198765432', TRUE),
('admin_lgu', 'admin@lgu.gov.ph', '$2y$12$G.hqhDDVDGzlyFp3p3FHLux/1rLGxTf5k6NxdJoFG3fRmW2.YLdpO', 'Pedro', 'Cruz', 'LGU-ADM-001', 'Manager', 'LGU Finance', 'lgu_admin', '09187654321', TRUE);

-- ============================================================================
-- NOTES:
-- Sample password for all test accounts: "password"
-- To generate bcrypt hashes, use: php artisan tinker > Hash::make('password')
-- ============================================================================
