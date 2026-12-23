import { describe, expect, it } from 'vitest';
import { parseCsv, serializeCsv } from '../../src/shared/csv.ts';

describe('csv', () => {
    it('exporta e importa filas respetando comas, comillas y saltos de línea', () => {
        const csv = serializeCsv(
            ['id', 'title', 'notes'],
            [
                { id: 1, title: 'Frontend Intern', notes: 'Remoto, Caracas' },
                { id: 2, title: 'Backend "Node"', notes: 'Línea 1\nLínea 2' },
            ],
        );

        const parsed = parseCsv(csv);
        expect(parsed).toEqual([
            { id: '1', title: 'Frontend Intern', notes: 'Remoto, Caracas' },
            { id: '2', title: 'Backend "Node"', notes: 'Línea 1\nLínea 2' },
        ]);
    });

    it('retorna arreglo vacío si no hay filas de datos', () => {
        expect(parseCsv('')).toEqual([]);
        expect(parseCsv('id,title\n')).toEqual([]);
    });
});