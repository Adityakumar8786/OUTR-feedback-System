


CREATE DATABASE IF NOT EXISTS outr_feedback;
USE outr_feedback;


SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS feedback_window;
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS teachers;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- Step 3: Create tables

CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('admin','student','teacher','hod') NOT NULL,
  department_id INT         DEFAULT NULL,
  is_active   TINYINT(1)   DEFAULT 1,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE departments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  code       VARCHAR(20)  NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE branches (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  code          VARCHAR(20)  NOT NULL,
  department_id INT NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
  UNIQUE KEY unique_branch (code, department_id)
);

CREATE TABLE subjects (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  code          VARCHAR(30)  NOT NULL UNIQUE,
  department_id INT NOT NULL,
  semester      INT NOT NULL,
  credits       INT DEFAULT 3,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE teachers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL UNIQUE,
  employee_id   VARCHAR(50) NOT NULL UNIQUE,
  department_id INT NOT NULL,
  designation   VARCHAR(100) DEFAULT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)       REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL UNIQUE,
  roll_number VARCHAR(50) NOT NULL UNIQUE,
  branch_id   INT NOT NULL,
  year        INT NOT NULL,
  semester    INT NOT NULL,
  section     VARCHAR(10) NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
);

CREATE TABLE assignments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  teacher_id    INT NOT NULL,
  subject_id    INT NOT NULL,
  branch_id     INT NOT NULL,
  section       VARCHAR(10)  NOT NULL,
  semester      INT NOT NULL,
  academic_year VARCHAR(20)  NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (branch_id)  REFERENCES branches(id) ON DELETE CASCADE,
  UNIQUE KEY unique_assignment (teacher_id, subject_id, branch_id, section, semester, academic_year)
);

CREATE TABLE feedback_window (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  is_open       TINYINT(1)  DEFAULT 0,
  start_date    DATE        DEFAULT NULL,
  end_date      DATE        DEFAULT NULL,
  semester      INT NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  created_by    INT NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE feedback (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  assignment_id INT NOT NULL,
  window_id     INT NOT NULL,
  q1  INT NOT NULL CHECK (q1  BETWEEN 1 AND 5),
  q2  INT NOT NULL CHECK (q2  BETWEEN 1 AND 5),
  q3  INT NOT NULL CHECK (q3  BETWEEN 1 AND 5),
  q4  INT NOT NULL CHECK (q4  BETWEEN 1 AND 5),
  q5  INT NOT NULL CHECK (q5  BETWEEN 1 AND 5),
  q6  INT NOT NULL CHECK (q6  BETWEEN 1 AND 5),
  q7  INT NOT NULL CHECK (q7  BETWEEN 1 AND 5),
  q8  INT NOT NULL CHECK (q8  BETWEEN 1 AND 5),
  q9  INT NOT NULL CHECK (q9  BETWEEN 1 AND 5),
  q10 INT NOT NULL CHECK (q10 BETWEEN 1 AND 5),
  comment       TEXT        DEFAULT NULL,
  submitted_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY one_feedback_per_subject (student_id, assignment_id, window_id),
  FOREIGN KEY (student_id)    REFERENCES students(id)         ON DELETE CASCADE,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id)      ON DELETE CASCADE,
  FOREIGN KEY (window_id)     REFERENCES feedback_window(id)  ON DELETE CASCADE
);

-- =====================================================
--  Seed: Default Admin Account
--  Email    : admin@outr.ac.in
--  Password : Admin@123
--  Hash below is bcrypt of "Admin@123" with 10 rounds
-- =====================================================
INSERT INTO users (name, email, password, role)
VALUES (
  'System Administrator',
  'admin@outr.ac.in',
  '$2a$10$n/ZaS3FMtYcUndxkpXLyjO2aQ7wkXo.mHojIbjk3AwKPoUFQdoHbK',
  'admin'
);

-- Verify seed
SELECT id, name, email, role FROM users WHERE role = 'admin';

SELECT 'Schema created successfully!' AS Status;
SELECT 'Admin login: admin@outr.ac.in  /  Admin@123' AS Login;
