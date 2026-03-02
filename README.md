
<img width="902" height="340" alt="Screenshot 2026-03-02 075206" src="https://github.com/user-attachments/assets/a506f66d-62e6-4c8b-9aee-81913c1d0cbd" />

# Equipment Management System

A full-stack web application to manage equipment and their maintenance lifecycle. Built with React + shadcn/ui on the frontend and Spring Boot + PostgreSQL on the backend.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v3, shadcn/ui, Axios |
| Backend | Spring Boot 3.5, Java 17+, Spring Data JPA, Hibernate |
| Database | PostgreSQL 14+ |
| Build Tool | Maven (via Maven Wrapper) |

---

## Features

- View all equipment in a table with name, type, status, and last cleaned date
- Add, edit, and delete equipment records
- Equipment types loaded dynamically from the database (not hardcoded)
- Log maintenance events for any equipment
- View full maintenance history per equipment
- **Business Rule:** Equipment cannot be set to `Active` if the Last Cleaned Date is older than 30 days — enforced on the backend
- **Business Rule:** When a maintenance log is added, the equipment status automatically changes to `Active` and Last Cleaned Date updates to the maintenance date — enforced on the backend

---

## Prerequisites

Make sure the following are installed on your system:

- [Java 17+](https://adoptium.net/) — check with `java -version`
- [Node.js 18+](https://nodejs.org/) — check with `node -v`
- [PostgreSQL 14+](https://www.postgresql.org/download/) — check with `psql --version`
- [Git](https://git-scm.com/)

---

## Project Structure

```
equipment-management/
├── backend/          # Spring Boot application
├── frontend/         # React + Vite application
├── db/
│   └── init.sql      # Database schema and seed data
├── README.md
└── COMPLIANCE.md
```

---

## Step 1 — Clone the Repository

```bash
git clone https://github.com/prks61/equipment-management.git
cd equipment-management
```

---

## Step 2 — Database Setup (via pgAdmin 4)

### 2a. Open pgAdmin 4

- Open **pgAdmin 4** from your system
- In the left panel, expand **Servers → PostgreSQL**
- Right-click on **Databases** → click **Create → Database**
- Set the name as `equipment_db` and click **Save**

### 2b. Open Query Tool

- Expand **Databases** → click on `equipment_db`
- Click on **Tools → Query Tool** from the top menu bar

### 2c. Run the following SQL — copy and paste the entire script into the Query Tool and press **F5** (or click the ▶ Run button):

```sql
-- Drop tables if they exist (for fresh setup)
DROP TABLE IF EXISTS maintenance_logs CASCADE;
DROP TABLE IF EXISTS equipment CASCADE;
DROP TABLE IF EXISTS equipment_types CASCADE;

-- Create Tables (use BIGSERIAL for compatibility with Spring Boot JPA)
CREATE TABLE equipment_types (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE equipment (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type_id BIGINT NOT NULL,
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
    id BIGSERIAL PRIMARY KEY,
    equipment_id BIGINT NOT NULL,
    maintenance_date DATE NOT NULL,
    notes TEXT,
    performed_by VARCHAR(255) NOT NULL,
    CONSTRAINT fk_equipment
        FOREIGN KEY (equipment_id)
        REFERENCES equipment(id)
        ON DELETE CASCADE
);

-- Seed Equipment Types (modifiable without code changes)
INSERT INTO equipment_types (name) VALUES
    ('HVAC'),
    ('Generator'),
    ('Pump'),
    ('Compressor'),
    ('Conveyor'),
    ('Crane')
ON CONFLICT (name) DO NOTHING;

-- Seed Equipment
INSERT INTO equipment (name, type_id, status, last_cleaned_date) VALUES
    ('Main HVAC Unit - Floor 1', 1, 'Active', '2026-02-10'),
    ('Backup Generator - Building A', 2, 'Active', '2026-01-20'),
    ('Water Pump - Basement', 3, 'Under Maintenance', '2026-02-15'),
    ('Air Compressor - Workshop', 4, 'Active', '2026-02-05'),
    ('Material Conveyor - Line 2', 5, 'Inactive', '2026-01-30'),
    ('Overhead Crane - Warehouse', 6, 'Active', '2026-02-18');

-- Seed Maintenance Logs
INSERT INTO maintenance_logs (equipment_id, maintenance_date, notes, performed_by) VALUES
    (1, '2026-02-10', 'Filter cleaned and airflow checked', 'Ramesh Kumar'),
    (3, '2026-02-15', 'Replaced pump seal and tested pressure', 'Suresh Patel'),
    (4, '2026-02-05', 'Oil level inspection and refill', 'Amit Sharma'),
    (6, '2026-02-18', 'Load test performed successfully', 'Vikram Singh');
```

> ⚠️ **Important:** Make sure you use `BIGSERIAL` (not `SERIAL`) for all `id` columns. This is required for compatibility with Spring Boot's JPA which maps `Long` to `bigint`.

This will create all 3 tables and insert sample data automatically.

---

## Step 3 — Backend Setup

### 3a. Configure database credentials

Open `backend/src/main/resources/application.properties` and update:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/equipment_db
spring.datasource.username=postgres
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

Replace `YOUR_POSTGRES_PASSWORD` with your actual PostgreSQL password.

### 3b. Run the backend

```bash
cd backend
./mvnw spring-boot:run
```

> **Windows users:** Use `./mvnw spring-boot:run` in PowerShell or `mvnw.cmd spring-boot:run` in CMD.

The backend will start at: **http://localhost:8080**

You should see:
```
Started BackendApplication in X.XXX seconds
Tomcat started on port 8080 (http)
```

---

## Step 4 — Frontend Setup

Open a **new terminal** window.

### 4a. Install dependencies

```bash
cd frontend
npm install
```

### 4b. Initialize shadcn/ui (first time only)

```bash
npx shadcn@latest init
```

When prompted:
- Style → **Default**
- Base color → **Slate**
- CSS variables → **Yes**

### 4c. Add required shadcn components (first time only)

```bash
npx shadcn@latest add button input select table dialog badge label textarea alert
```

### 4d. Start the frontend

```bash
npm run dev
```

The frontend will start at: **http://localhost:5173**

---

## Step 5 — Open the App

With both backend and frontend running, open your browser and go to:

```
http://localhost:5173
```

---

## REST API Endpoints

### Equipment

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/equipment` | Get all equipment |
| POST | `/api/equipment` | Create new equipment |
| PUT | `/api/equipment/{id}` | Update equipment |
| DELETE | `/api/equipment/{id}` | Delete equipment |
| GET | `/api/equipment-types` | Get all equipment types |

### Maintenance

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/maintenance` | Add a maintenance log |
| GET | `/api/equipment/{id}/maintenance` | Get maintenance history for equipment |

---

## Additional Libraries Used

### Frontend
| Library | Purpose | Install Command |
|---------|---------|-----------------|
| `axios` | HTTP client for API calls | `npm install axios` |
| `shadcn/ui` | UI component library | `npx shadcn@latest init` |
| `tailwindcss@3` | Utility-first CSS | `npm install -D tailwindcss@3 postcss autoprefixer` |

### Backend
| Library | Purpose | Added via |
|---------|---------|-----------|
| `spring-boot-starter-data-jpa` | ORM & repository layer | pom.xml |
| `spring-boot-starter-validation` | Request validation | pom.xml |
| `postgresql` | JDBC driver | pom.xml |
| `lombok` | Boilerplate reduction | pom.xml |

---

## Assumptions

- PostgreSQL is running locally on the default port `5432`
- The database user is `postgres` (can be changed in `application.properties`)
- CORS is configured for `http://localhost:5173` only — update `@CrossOrigin` in controllers if deploying elsewhere
- Equipment types are managed directly in the database via SQL — no UI is provided for managing types (as per requirements)
- The 30-day rule for `Active` status is calculated from the current server date

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `password authentication failed` | Check password in `application.properties` |
| `relation does not exist` | Open pgAdmin 4 → Query Tool on `equipment_db` → re-run the SQL script from Step 2 |
| `Schema-validation: wrong column type` | Use `BIGSERIAL` in SQL (not `SERIAL`) — re-run `db/init.sql` |
| CORS error in browser | Make sure backend is running on port `8080` |
| Blank page on frontend | Press `F12` → Console tab → check for errors |
| `./mvnw: Permission denied` (Mac/Linux) | Run `chmod +x mvnw` inside the `backend/` folder |
| shadcn components missing | Run `npx shadcn@latest add <component-name>` |

---

## Bonus Features Implemented

- Status badge color coding (Active = dark, Inactive = grey, Under Maintenance = red)
- Maintenance history modal with full log display
- Form validation with user-friendly error messages
- Same `EquipmentForm` component reused for both Add and Edit

---

## License

This project was built as part of a technical assignment.
