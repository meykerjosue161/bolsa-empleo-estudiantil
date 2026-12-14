import type { Pool } from '../shared/db.ts';
import type { CreateVacancyInput, UpdateVacancyInput, Vacancy, VacancyFilter, VacancyModality, VacancyStatus } from './vacancy.model.ts';

type VacancyRow = {
  id: number;
  company_id: number;
  title: string;
  modality: VacancyModality;
  stipend_usd: string | number | null;
  status: VacancyStatus;
  created_at: Date;
};

const COLUMNS = 'id, company_id, title, modality, stipend_usd, status, created_at';

function toVacancy(row: VacancyRow): Vacancy {
  return {
    id: row.id,
    companyId: row.company_id,
    title: row.title,
    modality: row.modality,
    stipendUsd: row.stipend_usd === null ? null : Number(row.stipend_usd),
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

export function createVacancyRepository(pool: Pool) {
  return {
    async list(filter: VacancyFilter = {}): Promise<Vacancy[]> {
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (filter.modality) {
        params.push(filter.modality);
        conditions.push(`modality = $${params.length}`);
      }
      if (filter.status) {
        params.push(filter.status);
        conditions.push(`status = $${params.length}`);
      }
      if (filter.companyId !== undefined) {
        params.push(filter.companyId);
        conditions.push(`company_id = $${params.length}`);
      }
      if (filter.q) {
        params.push(`%${filter.q}%`);
        conditions.push(`title ILIKE $${params.length}`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const { rows } = await pool.query<VacancyRow>(
        `SELECT ${COLUMNS} FROM vacancies ${where} ORDER BY created_at DESC, id DESC LIMIT 500`,
        params,
      );
      return rows.map(toVacancy);
    },

    async findById(id: number): Promise<Vacancy | null> {
      const { rows } = await pool.query<VacancyRow>(
        `SELECT ${COLUMNS} FROM vacancies WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toVacancy(row) : null;
    },

    async create(input: CreateVacancyInput): Promise<Vacancy> {
      const stipend = input.stipendUsd ?? null;
      const status = input.status ?? 'abierta';
      const { rows } = await pool.query<VacancyRow>(
        `INSERT INTO vacancies (company_id, title, modality, stipend_usd, status) VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNS}`,
        [input.companyId, input.title, input.modality, stipend, status],
      );
      return toVacancy(rows[0]!);
    },

    async update(id: number, input: UpdateVacancyInput): Promise<Vacancy | null> {
      const stipend = input.stipendUsd ?? null;
      const status = input.status ?? 'abierta';
      const { rows } = await pool.query<VacancyRow>(
        `UPDATE vacancies SET company_id = $2, title = $3, modality = $4, stipend_usd = $5, status = $6 WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, input.companyId, input.title, input.modality, stipend, status],
      );
      const row = rows[0];
      return row ? toVacancy(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM vacancies WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type VacancyRepository = ReturnType<typeof createVacancyRepository>;
