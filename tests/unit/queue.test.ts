import { describe, expect, it } from 'vitest';
import { Queue } from '../../src/shared/structures/queue.ts';

describe('Queue', () => {
    it('empieza vacía', () => {
        const queue = new Queue<string>();
        expect(queue.isEmpty()).toBe(true);
        expect(queue.size).toBe(0);
        expect(queue.peek()).toBeUndefined();
        expect(queue.dequeue()).toBeUndefined();
    });

    it('devuelve los elementos en orden FIFO', () => {
        const queue = new Queue<number>();
        queue.enqueue(1);
        queue.enqueue(2);
        queue.enqueue(3);

        expect(queue.size).toBe(3);
        expect(queue.peek()).toBe(1);
        expect(queue.dequeue()).toBe(1);
        expect(queue.dequeue()).toBe(2);
        expect(queue.peek()).toBe(3);
        expect(queue.dequeue()).toBe(3);
        expect(queue.isEmpty()).toBe(true);
    });

    it('limpia la cola correctamente', () => {
        const queue = new Queue<string>();
        queue.enqueue('a');
        queue.enqueue('b');
        queue.clear();

        expect(queue.isEmpty()).toBe(true);
        expect(queue.size).toBe(0);
        expect(queue.dequeue()).toBeUndefined();
    });
});