import { describe, expect, it } from 'vitest';
import { ApplicationQueue } from '../../src/applications/application-queue.ts';
import type { Application } from '../../src/applications/application.model.ts';

describe('ApplicationQueue', () => {
    it('procesa postulaciones en orden FIFO y actualiza su estado', () => {
        const queue = new ApplicationQueue();
        const base: Omit<Application, 'id' | 'studentName' | 'studentEmail'> = {
            vacancyId: 1,
            university: 'UCV',
            notes: null,
            status: 'enviada',
            createdAt: '2026-12-23T00:00:00.000Z',
        };

        queue.enqueue({ ...base, id: 1, studentName: 'Ana', studentEmail: 'ana@example.com' });
        queue.enqueue({ ...base, id: 2, studentName: 'Luis', studentEmail: 'luis@example.com' });

        const processedIds: number[] = [];
        const total = queue.drain((item) => {
            expect(item.status).toBe('en_revision');
            processedIds.push(item.application.id);
        });

        expect(total).toBe(2);
        expect(processedIds).toEqual([1, 2]);
        expect(queue.pendingCount).toBe(0);
    });
});