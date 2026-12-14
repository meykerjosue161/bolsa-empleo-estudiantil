import { Router } from 'express';
import { z } from 'zod';
import type { VacancyRepository } from './vacancy.repository.ts';

const IdParam = z.coerce.number().int().positive();

const VacancyQuery = z.object({
  modality: z.enum(['presencial', 'remoto', 'hibrido']).optional(),
  status: z.enum(['abierta', 'cerrada']).optional(),
  companyId: z.coerce.number().int().positive().optional(),
  q: z.string().trim().min(1).max(180).optional(),
});

const VacancyInput = z.object({
  companyId: z.coerce.number().int().positive(),
  title: z.string().trim().min(1).max(180),
  modality: z.enum(['presencial', 'remoto', 'hibrido']),
  stipendUsd: z.number().nonnegative().nullable().optional(),
  status: z.enum(['abierta', 'cerrada']).optional(),
});

export function createVacancyRouter(vacancies: VacancyRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    const filter = VacancyQuery.parse(req.query);
    res.json(await vacancies.list(filter));
  });

  router.get('/:id', async (req, res) => {
    const vacancy = await vacancies.findById(IdParam.parse(req.params.id));
    if (!vacancy) {
      res.status(404).json({ error: 'Vacante no encontrada' });
      return;
    }
    res.json(vacancy);
  });

  router.post('/', async (req, res) => {
    const input = VacancyInput.parse(req.body);
    res.status(201).json(await vacancies.create(input));
  });

  router.put('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const input = VacancyInput.parse(req.body);
    const vacancy = await vacancies.update(id, input);
    if (!vacancy) {
      res.status(404).json({ error: 'Vacante no encontrada' });
      return;
    }
    res.json(vacancy);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await vacancies.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
