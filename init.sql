-- Netcafe Management System - Database Setup
-- Run this on the RDS database to create tables and seed data

-- Users table (staff/admins)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(10) CHECK (role IN ('Admin', 'Staff')) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Computers table (workstations)
CREATE TABLE IF NOT EXISTS computers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  status VARCHAR(20) CHECK (status IN ('Available', 'Occupied', 'Maintenance')) DEFAULT 'Available',
  ip_address VARCHAR(15),
  mac_address VARCHAR(17),
  last_ping TIMESTAMP
);

-- Sessions table (usage tracking)
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  computer_id UUID REFERENCES computers(id),
  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,
  duration_minutes INTEGER,
  cost DECIMAL(10,2),
  hourly_rate DECIMAL(10,2) DEFAULT 2.00
);

-- Seed 10 computers
INSERT INTO computers (name) VALUES
  ('PC-01'), ('PC-02'), ('PC-03'), ('PC-04'), ('PC-05'),
  ('PC-06'), ('PC-07'), ('PC-08'), ('PC-09'), ('PC-10');

-- Create default admin user (password: admin123)
-- Generated with: bcrypt.hashSync('admin123', 10)
INSERT INTO users (username, password_hash, role) VALUES (
  'admin',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Admin'
);
