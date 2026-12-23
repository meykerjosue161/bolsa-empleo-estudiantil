// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();

    list.append('Vacante #2');
    list.prepend('Vacante #1');
    list.append('Vacante #3');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['Vacante #1', 'Vacante #2', 'Vacante #3']);
  });
  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>();

    list.append('Vacante #1');
    list.append('Vacante #2');
    list.append('Vacante #3');

    expect(list.removeAt(1)).toBe('Vacante #2');
    expect(list.size).toBe(2);
    expect(list.toArray()).toEqual(['Vacante #1', 'Vacante #3']);
    expect(list.removeAt(5)).toBeUndefined();
  });
  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();

    expect(list.toArray()).toEqual([]);
    list.append(10);
    list.append(20);
    list.prepend(5);

    expect(list.toArray()).toEqual([5, 10, 20]);
  });
});

import { Queue } from '../../src/shared/structures/queue.ts';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    queue.enqueue('a');
    queue.enqueue('b');
    expect(queue.dequeue()).toBe('a');
    expect(queue.dequeue()).toBe('b');
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;
    for (let i = 0; i < total; i += 1) {
      queue.enqueue(i);
    }
    const start = performance.now();
    for (let i = 0; i < total; i += 1) {
      expect(queue.dequeue()).toBe(i);
    }
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>(8);
    table.set('u1', 'Ana');
    expect(table.get('u1')).toBe('Ana');
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>(1);
    table.set('k1', 1);
    table.set('k2', 2);
    expect(table.get('k1')).toBe(1);
    expect(table.get('k2')).toBe(2);
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(4);
    for (let i = 0; i < 20; i += 1) {
      table.set(`key-${i}`, i);
    }
    expect(table.size).toBe(20);
    expect(table.get('key-19')).toBe(19);
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>(64);
    for (let i = 0; i < 10_000; i += 1) {
      table.set(`id-${i}`, i);
    }
    const start = performance.now();
    for (let i = 0; i < 10_000; i += 1) {
      expect(table.get(`id-${i}`)).toBe(i);
    }
    expect(performance.now() - start).toBeLessThan(2000);
  });
});