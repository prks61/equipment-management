-- ===============================
-- Drop tables (optional, for fresh setup)
-- ===============================

DROP TABLE IF EXISTS maintenance_logs CASCADE;
DROP TABLE IF EXISTS equipment CASCADE;
DROP TABLE IF EXISTS equipment_types CASCADE;

-- ===============================
-- Create Tables
-- ===============================

CREATE TABLE equipment_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE equipment (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type_id INTEGER NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (
        status IN ('Active', 'Inactive', 'Under Maintenance')
    ),
    last_cleaned_date DATE,
    CONSTRAINT fk_equipment_type
        FOREIGN KEY (type_id)
        REFERENCES equipment_types(id)
        ON DELETE RESTRICT
);

CREATE TABLE maintenance_logs (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER NOT NULL,
    maintenance_date DATE NOT NULL,
    notes TEXT,
    performed_by VARCHAR(255) NOT NULL,
    CONSTRAINT fk_equipment
        FOREIGN KEY (equipment_id)
        REFERENCES equipment(id)
        ON DELETE CASCADE
);

-- ===============================
-- Seed Data
-- ===============================

-- Equipment Types
INSERT INTO equipment_types (name) VALUES
    ('HVAC'),
    ('Generator'),
    ('Pump'),
    ('Compressor'),
    ('Conveyor'),
    ('Crane')
ON CONFLICT (name) DO NOTHING;

-- Equipment
INSERT INTO equipment (name, type_id, status, last_cleaned_date) VALUES
    ('Main HVAC Unit - Floor 1', 1, 'Active', '2026-02-10'),
    ('Backup Generator - Building A', 2, 'Active', '2026-01-20'),
    ('Water Pump - Basement', 3, 'Under Maintenance', '2026-02-15'),
    ('Air Compressor - Workshop', 4, 'Active', '2026-02-05'),
    ('Material Conveyor - Line 2', 5, 'Inactive', '2026-01-30'),
    ('Overhead Crane - Warehouse', 6, 'Active', '2026-02-18');

-- Maintenance Logs
INSERT INTO maintenance_logs (equipment_id, maintenance_date, notes, performed_by) VALUES
    (1, '2026-02-10', 'Filter cleaned and airflow checked', 'Ramesh Kumar'),
    (3, '2026-02-15', 'Replaced pump seal and tested pressure', 'Suresh Patel'),
    (4, '2026-02-05', 'Oil level inspection and refill', 'Amit Sharma'),
    (6, '2026-02-18', 'Load test performed successfully', 'Vikram Singh');

-- ===============================
-- End of Script
-- ===============================


