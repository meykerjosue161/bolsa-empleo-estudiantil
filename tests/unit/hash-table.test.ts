import { describe, expect, it } from 'vitest';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

describe('HashTable', () => {
    it('inserta, consulta, sobrescribe y elimina claves', () => {
        const table = new HashTable<string>(4);

        table.set('a', 'uno');
        table.set('b', 'dos');
        expect(table.size).toBe(2);
        expect(table.has('a')).toBe(true);
        expect(table.get('a')).toBe('uno');

        table.set('a', 'uno-actualizado');
        expect(table.size).toBe(2);
        expect(table.get('a')).toBe('uno-actualizado');

        expect(table.delete('b')).toBe(true);
        expect(table.delete('b')).toBe(false);
        expect(table.has('b')).toBe(false);
        expect(table.size).toBe(1);
    });

    it('maneja colisiones y rehash con 10.000 registros', () => {
        const table = new HashTable<number>(64);
        const total = 10_000;

        const startInsert = performance.now();
        for (let i = 0; i < total; i += 1) {
            table.set(`student-${i}`, i);
        }
        const insertMs = performance.now() - startInsert;

        expect(table.size).toBe(total);

        const startLookup = performance.now();
        for (let i = 0; i < total; i += 1) {
            expect(table.get(`student-${i}`)).toBe(i);
        }
        const lookupMs = performance.now() - startLookup;

        expect(insertMs).toBeLessThan(2000);
        expect(lookupMs).toBeLessThan(2000);
    });
});