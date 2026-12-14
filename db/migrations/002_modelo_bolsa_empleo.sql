CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  sector VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vacancies (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  modality VARCHAR(20) NOT NULL CHECK (modality IN ('presencial', 'remoto', 'hibrido')),
  stipend_usd NUMERIC(10, 2) CHECK (stipend_usd IS NULL OR stipend_usd >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'abierta' CHECK (status IN ('abierta', 'cerrada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS vacancy_skills (
  vacancy_id INTEGER NOT NULL REFERENCES vacancies(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  required_level SMALLINT NOT NULL CHECK (required_level BETWEEN 1 AND 5),
  PRIMARY KEY (vacancy_id, skill_id)
);

CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY,
  vacancy_id INTEGER NOT NULL REFERENCES vacancies(id) ON DELETE CASCADE,
  student_name VARCHAR(150) NOT NULL,
  student_email VARCHAR(180) NOT NULL,
  status VARCHAR(25) NOT NULL DEFAULT 'enviada' CHECK (status IN ('enviada', 'en_revision', 'aceptada', 'rechazada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (vacancy_id, student_email)
);
