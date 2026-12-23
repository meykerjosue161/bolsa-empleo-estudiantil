import { Queue } from '../shared/structures/queue.ts';
import type { Application, ApplicationStatus } from './application.model.ts';

export interface ProcessedApplication {
    application: Application;
    status: ApplicationStatus;
}

export class ApplicationQueue {
    private readonly queue = new Queue<Application>();

    enqueue(application: Application): void {
        this.queue.enqueue(application);
    }

    peekNext(): Application | undefined {
        return this.queue.peek();
    }

    processNext(nextStatus: ApplicationStatus = 'en_revision'): ProcessedApplication | undefined {
        const application = this.queue.dequeue();
        if (!application) return undefined;

        return {
            application: { ...application, status: nextStatus },
            status: nextStatus,
        };
    }

    drain(
        handler: (item: ProcessedApplication) => void,
        nextStatus: ApplicationStatus = 'en_revision',
    ): number {
        let count = 0;
        while (!this.queue.isEmpty()) {
            const processed = this.processNext(nextStatus);
            if (processed) {
                handler(processed);
                count += 1;
            }
        }
        return count;
    }

    get pendingCount(): number {
        return this.queue.size;
    }
}