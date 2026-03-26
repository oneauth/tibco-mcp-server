import { MockAdapter } from './mock.js';
export class FTLAdapter extends MockAdapter {
    constructor() { super('ftl'); }
    product = 'ftl';
}
