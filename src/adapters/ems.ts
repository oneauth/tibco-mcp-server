import { MockAdapter } from './mock.js';

export class EMSAdapter extends MockAdapter {
  constructor() { super('ems'); }
  override readonly product = 'ems' as const;
}
