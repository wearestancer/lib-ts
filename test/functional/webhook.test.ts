import { describe, expect, it } from 'vitest';

import { Configuration } from '#api/configuration.js';
import { randomString } from '#test/test-helper.js';
import { WebhookModel, idWebhook } from '#webhook/model.js';
import { WebhookRepository } from '#webhook/repository.js';

const config = Configuration;
const url = 'https://example.com/stancer_webhook' + randomString(24);
describe('webhook functional', async () => {
  config.setKey({
    privateLiveKey: null,
    privateTestKey: process.env['API_KEY'] ?? null,
  });
  config._host = process.env['API_HOST'] ?? 'api.stancer.com';

  const repository = new WebhookRepository();
  it('test post, patch and deleted', async () => {
    const webhook = await repository.create();
    webhook.setUrl(url);
    webhook.setEnabled(false);
    await repository.send(webhook);

    expect(webhook.url).toBe(url);
    expect(webhook.enabled).toBeFalsy();
    expect(webhook.secret).toBeDefined();

    webhook.setEnabled(true);
    await repository.send(webhook);
    expect(webhook.enabled).toBeTruthy();

    await repository.delete(webhook);
  });
  it('test list', async () => {
    const webhooks = repository.list();
    for await (const webhook of webhooks) {
      expect(webhook).toBeInstanceOf(WebhookModel);
      expect(webhook.id).toBeDefined();
      expect(webhook.url).toBeDefined();
      expect(webhook.enabled).toBeDefined();
      expect(webhook.secret).toBeDefined();
    }
  });
  it('test get', async () => {
    const webhook = await repository.create(idWebhook('we_0ZjL3xjz3I04vztenWwVCWT8'));
    expect(webhook.id).toBeDefined();
    expect(webhook.url).toBe('https://example.com/stancer');
    expect(webhook.enabled).toBeFalsy();
    expect(webhook.secret).toBe('15dc23af918e5dcf6b909166e9519d1bdfb9ea36792e9209');
  });
});
