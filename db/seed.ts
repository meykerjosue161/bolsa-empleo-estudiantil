import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_TARGET = 10_000;
const COMPANIES_COUNT = 100;
const VACANCIES_COUNT = 1_000;
const SKILLS_COUNT = 50;
const VACANCY_SKILLS_COUNT = 3_000;
const APPLICATIONS_COUNT = TOTAL_TARGET - (COMPANIES_COUNT + VACANCIES_COUNT + SKILLS_COUNT + VACANCY_SKILLS_COUNT);

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query('TRUNCATE TABLE applications, vacancy_skills, vacancies, skills, companies RESTART IDENTITY CASCADE');

  await client.query(
    `
    INSERT INTO companies (name, sector, city)
    SELECT
      'Empresa Aliada ' || n,
      CASE (n % 5)
        WHEN 0 THEN 'Tecnologia'
        WHEN 1 THEN 'Finanzas'
        WHEN 2 THEN 'Salud'
        WHEN 3 THEN 'Educacion'
        ELSE 'Logistica'
      END,
      CASE (n % 4)
        WHEN 0 THEN 'Caracas'
        WHEN 1 THEN 'Valencia'
        WHEN 2 THEN 'Maracaibo'
        ELSE 'Barquisimeto'
      END
    FROM generate_series(1, $1::int) AS n
    `,
    [COMPANIES_COUNT],
  );

  await client.query(
    `
    INSERT INTO vacancies (company_id, title, modality, stipend_usd, status)
    SELECT
      ((n - 1) % $2::int) + 1,
      'Pasantia / Vacante #' || n,
      CASE (n % 3)
        WHEN 0 THEN 'presencial'
        WHEN 1 THEN 'remoto'
        ELSE 'hibrido'
      END,
      ROUND(((n % 40) * 15 + 150)::numeric, 2),
      CASE WHEN n % 5 = 0 THEN 'cerrada' ELSE 'abierta' END
    FROM generate_series(1, $1::int) AS n
    `,
    [VACANCIES_COUNT, COMPANIES_COUNT],
  );

  await client.query(
    `
    INSERT INTO skills (name, category)
    SELECT
      'Habilidad #' || n,
      CASE (n % 3)
        WHEN 0 THEN 'Tecnica'
        WHEN 1 THEN 'Blanda'
        ELSE 'Idioma'
      END
    FROM generate_series(1, $1::int) AS n
    `,
    [SKILLS_COUNT],
  );

  await client.query(
    `
    INSERT INTO vacancy_skills (vacancy_id, skill_id, required_level)
    SELECT
      ((n - 1) % $2::int) + 1,
      (((n - 1) / $2::int)::int % $3::int) + 1,
      ((n - 1) % 5) + 1
    FROM generate_series(1, $1::int) AS n
    ON CONFLICT (vacancy_id, skill_id) DO NOTHING
    `,
    [VACANCY_SKILLS_COUNT, VACANCIES_COUNT, SKILLS_COUNT],
  );

  await client.query(
    `
    INSERT INTO applications (vacancy_id, student_name, student_email, status)
    SELECT
      ((n - 1) % $2::int) + 1,
      'Estudiante ' || n,
      'estudiante' || n || '@universidad.edu.ve',
      CASE (n % 4)
        WHEN 0 THEN 'enviada'
        WHEN 1 THEN 'en_revision'
        WHEN 2 THEN 'aceptada'
        ELSE 'rechazada'
      END
    FROM generate_series(1, $1::int) AS n
    `,
    [APPLICATIONS_COUNT, VACANCIES_COUNT],
  );

  await client.query('COMMIT');
  console.log(`Listo: ${TOTAL_TARGET.toLocaleString('es-VE')} registros de prueba cargados.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
