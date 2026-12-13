import { Global } from 'src/app/global';
import { Transport } from 'src/shared/transport/transport';
import { MessageAction, MessageRequest } from 'src/shared/transport/message';

export class WebWorker {
    private readonly url = Global.context.getResourceUrl('worker.mjs');
    private readonly worker = new Worker(this.url, { name: 'Worker' });
    private readonly transport = new Transport(this.worker, Global.logger);

    constructor() {
        this.worker.onerror = (event: ErrorEvent) => {
            Global.logger.error('The simulator worker failed.', event);
            this.transport.rejectPending(`The simulator worker failed: ${event?.message ?? 'unknown error'}`, true);
        };

        this.worker.onmessageerror = (event: MessageEvent) => {
            Global.logger.error('The simulator worker sent a message that could not be read.', event);
            this.transport.rejectPending('The simulator worker sent a message that could not be read.');
        };
    }

    public async send<K extends MessageAction>(payload: MessageRequest<K>) {
        return this.transport.send(payload);
    }
}
