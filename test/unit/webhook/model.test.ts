import { Temporal } from 'temporal-polyfill';
import { describe, expect, it } from 'vitest';

import { SetterGetter, SetterGetterId, randomNumber, randomString } from '#test/test-helper.ts';
import { IdWebhook, WebhookModel } from '#webhook/model.ts';

describe('webhook Class', () => {
  describe('Validate event', () => {
    const webhook = new WebhookModel({});
    it('id', () => {
      SetterGetterId((value: IdWebhook) => new WebhookModel({}, value), 'we_' + randomString(24));
    });

    const ExampleSignature = 't=1792485781,v1=02f0efd40bcfdbf23fab999953cbdc0323b8817657947bd56966f1b0fe7dabde';
    const timestamp = 1792485781;
    const hmac = '02f0efd40bcfdbf23fab999953cbdc0323b8817657947bd56966f1b0fe7dabde';
    const content =
      '{"id": "evt_9Om8qngWyslwRJizGObuXH5y", "type": "customer.created", "data": {"id": "cust_Rm5yShB2eas3QD93nyRZaiix", "country": null, "created": "2026-10-20T10:43:00", "date_birth": null, "email": null, "external_id": null, "legal_id": null, "mobile": "+33646464600", "name": null, "billing_address": null, "shipping_address": null, "deleted": false}}';

    const signature = 'f61e1955a003c1a9973ccf0cb849bd861a4452d0ead317bb';
    it('Parse signature', () => {
      const parsedSignature = webhook.parseSignature(ExampleSignature);
      expect(parsedSignature.timestamp).toBe(timestamp);
      expect(parsedSignature.expected).toBe(hmac);
    });
    it('check Hmac', () => {
      webhook._data.secret = signature;
      const data = `${timestamp}.${content}`;
      expect(webhook.checkHmac(data, hmac)).toBeTruthy();
    });
    it('check baseHmac', () => {
      webhook._data.secret = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      const hmac = '7996915bd0a63c0ad70956d7e43c5c0a788c2895c3cce3dd63c8391b834ef961';
      const data = `946684800.foo`;
      expect(webhook.checkHmac(data, hmac)).toBeTruthy();
    });

    it('check Request', () => {
      webhook._data.secret = signature;
      const mockRequest = {
        json: () =>
          JSON.parse(
            '{"id": "evt_9Om8qngWyslwRJizGObuXH5y", "type": "customer.created", "data": {"id": "cust_Rm5yShB2eas3QD93nyRZaiix", "country": null, "created": "2026-10-20T10:43:00", "date_birth": null, "email": null, "external_id": null, "legal_id": null, "mobile": "+33646464600", "name": null, "billing_address": null, "shipping_address": null, "deleted": false}}',
          ),
        body: '{"id": "evt_9Om8qngWyslwRJizGObuXH5y", "type": "customer.created", "data": {"id": "cust_Rm5yShB2eas3QD93nyRZaiix", "country": null, "created": "2026-10-20T10:43:00", "date_birth": null, "email": null, "external_id": null, "legal_id": null, "mobile": "+33646464600", "name": null, "billing_address": null, "shipping_address": null, "deleted": false}}',
        headers: {
          get: () => 't=1792485781,v1=02f0efd40bcfdbf23fab999953cbdc0323b8817657947bd56966f1b0fe7dabde',
        },
      } as unknown as Request;

      expect(
        webhook.checkRequest(mockRequest, {
          now: Temporal.Instant.fromEpochMilliseconds(timestamp * 1000),
          delta: new Temporal.Duration(0, 0, 0, 0, 0, 1),
        }),
      ).toBeUndefined();
    });
  });
  describe('Setter & Getter', () => {
    const webhook = new WebhookModel({});
    it('url', () => {
      SetterGetter(
        (value: string) => webhook.setUrl(value),
        () => webhook.url,
        randomString(1, 2048),
      );
    });
    it('enabled', () => {
      SetterGetter(
        (value: boolean) => webhook.setEnabled(value),
        () => webhook.enabled,
        Boolean(randomNumber(0, 1)),
      );
    });
    it('secret', () => {
      SetterGetter(
        (value: string) => (webhook._data.secret = value),
        () => webhook.secret,
        randomString(1, 24),
      );
    });
  });
  describe('getEvent', async () => {
    const webhook = new WebhookModel({});
    const time = {
      now: Temporal.Instant.fromEpochMilliseconds(1792485781 * 1000),
      delta: new Temporal.Duration(0, 0, 0, 0, 0, 1),
    };
    webhook.checkRequest = () => null;
    it('create event with valid request', async () => {
      const request = {
        json: () => {
          return {
            id: 'evt_9Om8qngWyslwRJizGObuXH5y',
            type: 'customer.created',
            data: { id: 'cust_Rm5yShB2eas3QD93nyRZaiix' },
          };
        },
      } as unknown as Request;
      const event = await webhook.getEvent(request, time);
      expect(event.id).toBe('evt_9Om8qngWyslwRJizGObuXH5y');
      expect(event.modelId).toBe('cust_Rm5yShB2eas3QD93nyRZaiix');
    });
    it('no id throw error', async () => {
      const request = {
        json: () => {
          return { type: 'customer.created', data: { id: 'cust_Rm5yShB2eas3QD93nyRZaiix' } };
        },
      } as unknown as Request;
      expect(() => webhook.getEvent(request, time)).rejects.toThrow();
    });
    it('no type throw error', async () => {
      const request = {
        json: () => {
          return { id: 'evt_9Om8qngWyslwRJizGObuXH5y', data: { id: 'cust_Rm5yShB2eas3QD93nyRZaiix' } };
        },
      } as unknown as Request;
      expect(() => webhook.getEvent(request, time)).rejects.toThrow();
    });
    it('no "." in type throw error', async () => {
      const request = {
        json: () => {
          return {
            id: 'evt_9Om8qngWyslwRJizGObuXH5y',
            type: 'customercreated',
            data: { id: 'cust_Rm5yShB2eas3QD93nyRZaiix' },
          };
        },
      } as unknown as Request;
      expect(() => webhook.getEvent(request, time)).rejects.toThrow();
    });

    it('no data throw error', async () => {
      const request = {
        json: () => {
          return { id: 'evt_9Om8qngWyslwRJizGObuXH5y', type: 'customer.created' };
        },
      } as unknown as Request;
      expect(() => webhook.getEvent(request, time)).rejects.toThrow();
    });

    it('no data id throw error', async () => {
      const request = {
        json: () => {
          return {
            id: 'evt_9Om8qngWyslwRJizGObuXH5y',
            type: 'customer.created',
            data: { country: 'cust_Rm5yShB2eas3QD93nyRZaiix' },
          };
        },
      } as unknown as Request;
      expect(() => webhook.getEvent(request, time)).rejects.toThrow();
    });
  });
});
