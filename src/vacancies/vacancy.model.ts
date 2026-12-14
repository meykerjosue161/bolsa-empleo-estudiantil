export type VacancyModality = 'presencial' | 'remoto' | 'hibrido';
export type VacancyStatus = 'abierta' | 'cerrada';

export interface Vacancy {
  id: number;
  companyId: number;
  title: string;
  modality: VacancyModality;
  stipendUsd: number | null;
  status: VacancyStatus;
  createdAt: string;
}

export interface VacancyFilter {
  modality?: VacancyModality;
  status?: VacancyStatus;
  companyId?: number;
  q?: string;
}

export interface CreateVacancyInput {
  companyId: number;
  title: string;
  modality: VacancyModality;
  stipendUsd?: number | null;
  status?: VacancyStatus;
}

export interface UpdateVacancyInput {
  companyId: number;
  title: string;
  modality: VacancyModality;
  stipendUsd?: number | null;
  status?: VacancyStatus;
}
