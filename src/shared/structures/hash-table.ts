// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.
//
// Pasos sugeridos:
//   1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
//   2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
//   3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
//   4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//      y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.
type BucketEntry<V> = [string, V];

export class HashTable<V> {
  private buckets: Array<Array<BucketEntry<V>>>;
  private count = 0;
  private readonly loadFactorThreshold = 0.75;

  constructor(initialCapacity = 64) {
    const capacity = Math.max(1, initialCapacity);
    this.buckets = Array.from({ length: capacity }, () => []);
  }
  private hash(key: string): number {
    let hash = 2166136261;
    for (let i = 0; i < key.length; i += 1) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % this.buckets.length;
  }

  private rehash(): void {
    const previousBuckets = this.buckets;
    this.buckets = Array.from({ length: previousBuckets.length * 2 }, () => []);
    this.count = 0;

    for (const bucket of previousBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }
  set(key: string, value: V): void {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (const entry of bucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }
    bucket.push([key, value]);
    this.count += 1;

    if (this.count / this.buckets.length > this.loadFactorThreshold) {
      this.rehash();
    }
  }

  get(key: string): V | undefined {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (const [entryKey, entryValue] of bucket) {
      if (entryKey === key) {
        return entryValue;
      }
    }
    return undefined;
  }

  has(key: string): boolean {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (const [entryKey] of bucket) {
      if (entryKey === key) {
        return true;
      }
    }
    return false;
  }

  delete(key: string): boolean {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i += 1) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.count -= 1;
        return true;
      }
    }
    return false;
  }

  get size(): number {
    return this.count;
  }
}
