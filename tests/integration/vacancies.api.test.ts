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

async function createTestCompany(): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO companies (name, sector, city) VALUES ('Empresa Test ' || clock_timestamp()::text, 'Tecnologia', 'Caracas') RETURNING id`,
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


