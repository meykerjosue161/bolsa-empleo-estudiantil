// Prueba de integracion: la API de vacantes contra un PostgreSQL REAL (base app_test).
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

async function createTestCompany(_name = 'Empresa Test'): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO companies (name, sector, city) VALUES ($1, 'Tecnologia', 'Caracas') RETURNING id`,
    [` ${Date.now()} ${Math.random()}`],
  );
  return rows[0]!.id;
}

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE applications, vacancy_skills, vacancies, skills, companies RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/vacancies', () => {
  it('crea una vacante, la lista y la consulta por id', async () => {
    const companyId = await createTestCompany();
    const created = await request(app).post('/api/vacancies').send({
      companyId,
      title: 'Pasantia Backend Node',
      modality: 'remoto',
      stipendUsd: 250,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      companyId,
      title: 'Pasantia Backend Node',
      modality: 'remoto',
      stipendUsd: 250,
      status: 'abierta',
    });

    const fetched = await request(app).get(`/api/vacancies/${created.body.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.title).toBe('Pasantia Backend Node');

    const list = await request(app).get('/api/vacancies');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rechaza datos invalidos con 400', async () => {
    const companyId = await createTestCompany();
    const res = await request(app).post('/api/vacancies').send({
      companyId,
      title: '   ',
      modality: 'remoto',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('filtra vacantes por modalidad, estado, empresa y busqueda q', async () => {
    const companyA = await createTestCompany('Alfa');
    const companyB = await createTestCompany('Beta');

    await request(app).post('/api/vacancies').send({
      companyId: companyA,
      title: 'Pasantia Frontend React',
      modality: 'remoto',
      status: 'abierta',
    });
    await request(app).post('/api/vacancies').send({
      companyId: companyB,
      title: 'Analista SQL Datos',
      modality: 'presencial',
      status: 'cerrada',
    });

    const byModality = await request(app).get('/api/vacancies?modality=remoto');
    expect(byModality.status).toBe(200);
    expect(byModality.body).toHaveLength(1);
    expect(byModality.body[0].title).toBe('Pasantia Frontend React');

    const byStatus = await request(app).get('/api/vacancies?status=cerrada');
    expect(byStatus.status).toBe(200);
    expect(byStatus.body).toHaveLength(1);
    expect(byStatus.body[0].title).toBe('Analista SQL Datos');

    const byCompany = await request(app).get(`/api/vacancies?companyId=${companyA}`);
    expect(byCompany.status).toBe(200);
    expect(byCompany.body).toHaveLength(1);

    const byQuery = await request(app).get('/api/vacancies?q=SQL');
    expect(byQuery.status).toBe(200);
    expect(byQuery.body).toHaveLength(1);
    expect(byQuery.body[0].title).toBe('Analista SQL Datos');

    const badQuery = await request(app).get('/api/vacancies?modality=invalida');
    expect(badQuery.status).toBe(400);
    expect(badQuery.body.error).toBe('Datos no válidos');
  });

  it('edita una vacante existente y devuelve 404 si no existe', async () => {
    const companyId = await createTestCompany();
    const created = await request(app).post('/api/vacancies').send({
      companyId,
      title: 'Pasantia Inicial',
      modality: 'presencial',
    });

    const updated = await request(app).put(`/api/vacancies/${created.body.id}`).send({
      companyId,
      title: 'Pasantia Actualizada',
      modality: 'hibrido',
      stipendUsd: 300,
      status: 'cerrada',
    });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      title: 'Pasantia Actualizada',
      modality: 'hibrido',
      stipendUsd: 300,
      status: 'cerrada',
    });

    const missing = await request(app).get('/api/vacancies/999999');
    expect(missing.status).toBe(404);
  });

  it('elimina una vacante y luego responde 404', async () => {
    const companyId = await createTestCompany();
    const created = await request(app).post('/api/vacancies').send({
      companyId,
      title: 'Vacante Temporal',
      modality: 'remoto',
    });

    const del = await request(app).delete(`/api/vacancies/${created.body.id}`);
    expect(del.status).toBe(204);

    const afterDelete = await request(app).get(`/api/vacancies/${created.body.id}`);
    expect(afterDelete.status).toBe(404);
  });

  it('no permite inyeccion SQL en el titulo: se guarda como texto', async () => {
    const companyId = await createTestCompany();
    const malicious = `x'); DROP TABLE vacancies; --`;
    const res = await request(app).post('/api/vacancies').send({
      companyId,
      title: malicious,
      modality: 'remoto',
    });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);
  });
});
