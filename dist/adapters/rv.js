import { MockAdapter } from './mock.js';
export class RVAdapter extends MockAdapter {
    constructor() { super('rv'); }
    product = 'rv';
}
