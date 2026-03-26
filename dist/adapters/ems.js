import { MockAdapter } from './mock.js';
export class EMSAdapter extends MockAdapter {
    constructor() { super('ems'); }
    product = 'ems';
}
