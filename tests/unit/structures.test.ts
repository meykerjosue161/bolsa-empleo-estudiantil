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

describe('Queue (H3.3)', () => {
  it.todo('dequeue devuelve en el mismo orden en que entraron (FIFO)');
  it.todo('dequeue es O(1) con 100.000 elementos');
});

describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});
