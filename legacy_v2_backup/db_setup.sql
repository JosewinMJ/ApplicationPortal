-- Database Setup for MySQL (XAMPP)
CREATE DATABASE IF NOT EXISTS care_portal;
USE care_portal;

-- USERS Table
CREATE TABLE IF NOT EXISTS USERS (
    email VARCHAR(60) PRIMARY KEY,
    password_hash VARCHAR(100) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(30) DEFAULT 'user',
    login_count INT DEFAULT 0,
    last_pwd_change VARCHAR(100)
);

-- APPLICATIONS Table
CREATE TABLE IF NOT EXISTS APPLICATIONS (
    id INT PRIMARY KEY,
    name VARCHAR(100),
    role VARCHAR(30),
    phone VARCHAR(50),
    email VARCHAR(60),
    address VARCHAR(1000),
    nationality VARCHAR(100),
    degree VARCHAR(100),
    university VARCHAR(100),
    country VARCHAR(100),
    experience TEXT,
    specialty VARCHAR(100),
    workplace VARCHAR(100),
    shift VARCHAR(100),
    availability VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Pending',
    applied_date VARCHAR(100),
    documents_json LONGTEXT,
    nmc_pin VARCHAR(20),
    dbs_number VARCHAR(30),
    training_expiry VARCHAR(100),
    share_code VARCHAR(50),
    visa_type VARCHAR(50)
);

-- QUESTIONS Table
CREATE TABLE IF NOT EXISTS QUESTIONS (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(60),
    message TEXT,
    asked_at VARCHAR(100),
    answer TEXT,
    status VARCHAR(50) DEFAULT 'Pending'
);

-- ACTIVITY_LOGS Table
CREATE TABLE IF NOT EXISTS ACTIVITY_LOGS (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(60),
    action VARCHAR(100),
    timestamp VARCHAR(100)
);

-- USER_PROFILES Table
CREATE TABLE IF NOT EXISTS USER_PROFILES (
    email VARCHAR(60) PRIMARY KEY,
    phone VARCHAR(50),
    address VARCHAR(400),
    nationality VARCHAR(100),
    country VARCHAR(100),
    degree VARCHAR(100),
    university VARCHAR(100),
    specialty VARCHAR(100),
    experience TEXT,
    nmc_pin VARCHAR(20),
    dbs_number VARCHAR(30),
    training_expiry VARCHAR(100),
    share_code VARCHAR(50),
    visa_type VARCHAR(50),
    gender VARCHAR(20),
    dob VARCHAR(50),
    updated_at VARCHAR(100)
);

-- PASSWORD_RESETS Table
CREATE TABLE IF NOT EXISTS PASSWORD_RESETS (
    email VARCHAR(60) PRIMARY KEY,
    otp VARCHAR(10),
    expires_at VARCHAR(100)
);

-- LOGIN_OTPS Table
CREATE TABLE IF NOT EXISTS LOGIN_OTPS (
    email VARCHAR(60) PRIMARY KEY,
    otp VARCHAR(10),
    expires_at VARCHAR(100)
);

-- INTERVIEWS Table
CREATE TABLE IF NOT EXISTS INTERVIEWS (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    applicant_email VARCHAR(60),
    applicant_name VARCHAR(100),
    scheduled_date VARCHAR(100),
    round_number INT DEFAULT 1,
    interviewer VARCHAR(100),
    meeting_link VARCHAR(400),
    status VARCHAR(50) DEFAULT 'Scheduled',
    outcome VARCHAR(50),
    notes TEXT,
    created_at VARCHAR(100)
);

-- NOTIFICATIONS Table
CREATE TABLE IF NOT EXISTS NOTIFICATIONS (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_email VARCHAR(60),
    title VARCHAR(100),
    message TEXT,
    type VARCHAR(50) DEFAULT 'info',
    is_read TINYINT(1) DEFAULT 0,
    created_at VARCHAR(100)
);

-- ADMIN_NOTES Table
CREATE TABLE IF NOT EXISTS ADMIN_NOTES (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    notes TEXT,
    updated_at VARCHAR(100),
    updated_by VARCHAR(100)
);

-- DOC_REQUESTS Table
CREATE TABLE IF NOT EXISTS DOC_REQUESTS (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    applicant_email VARCHAR(60),
    doc_name VARCHAR(100),
    status VARCHAR(30) DEFAULT 'Requested',
    file_data LONGTEXT,
    file_name VARCHAR(200),
    requested_at VARCHAR(100),
    uploaded_at VARCHAR(100)
);

-- STATUS_HISTORY Table
CREATE TABLE IF NOT EXISTS STATUS_HISTORY (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    applicant_email VARCHAR(60),
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    changed_by VARCHAR(100) DEFAULT 'admin',
    changed_at VARCHAR(100)
);
