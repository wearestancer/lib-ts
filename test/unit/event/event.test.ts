import { describe, expect, it } from 'vitest';

import { EventData, EventModel, idEvent } from '#event/model.js';

const eventData: EventData = {
  id: idEvent('evt_9Om8qngWyslwRJizGObuXH5y'),
  type: 'customer.created',
  data: {
    id: 'cust_Rm5yShB2eas3QD93nyRZaiix',
    country: null,
    created: '2026-10-20T10:43:00',
    date_birth: null,
    email: null,
    external_id: null,
    legal_id: null,
    mobile: '+33646464600',
    name: null,
    billing_address: null,
    shipping_address: null,
    deleted: false,
  },
};

describe('EventModel', () => {
  it('create event', () => {
    const event = new EventModel(eventData);
    expect(event.id).toBe('evt_9Om8qngWyslwRJizGObuXH5y');
    expect(event.type).toBe('customer.created');
    expect(event.modelName).toBe('customer');
    expect(event.action).toBe('created');
    expect(event.modelId).toBe('cust_Rm5yShB2eas3QD93nyRZaiix');
    expect(event.data).toStrictEqual(eventData.data);
  });
  it('cannot create with malformed Event', () => {
    expect(() => new EventModel()).toThrow();
  });
});
