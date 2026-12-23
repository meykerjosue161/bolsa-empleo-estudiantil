import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openOperationLog } from '../../src/shared/operation-log.ts';

describe('openOperationLog', () => {
    const dirs: string[] = [];

    afterEach(async () => {
        await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
    });

    it('escribe en modo append-only y cierra el descriptor', async () => {
        const dir = await mkdtemp(join(tmpdir(), 'op-log-'));
        dirs.push(dir);
        const logPath = join(dir, 'operaciones.log');

        const log = await openOperationLog(logPath);
        await log.write({ action: 'create', entity: 'job', id: 101 });
        await log.write({ action: 'update', entity: 'application', id: 202 });
        await log.close();

        const content = await readFile(logPath, 'utf8');
        const lines = content.trim().split('\n');
        expect(lines).toHaveLength(2);
        expect(JSON.parse(lines[0])).toMatchObject({ action: 'create', entity: 'job', id: 101 });
        expect(JSON.parse(lines[1])).toMatchObject({ action: 'update', entity: 'application', id: 202 });
    });
});