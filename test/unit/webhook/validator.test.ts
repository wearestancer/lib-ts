import { describe, it } from 'vitest';

import { checkType, goldilocks, goldilocksId, randomNumber, randomString } from '#test/test-helper.ts';
import { WebhookModel } from '#webhook/model.js';
import { webhookValidator } from '#webhook/validator.js';

describe('Goldilocks & type', () => {
  const webhook = new WebhookModel(webhookValidator);
  it('id', () => {
    goldilocksId((value: string) => new WebhookModel(webhookValidator, value), 'we_');
  });
  it('url', () => {
    goldilocks((value: string) => webhook.setUrl(value), 'string', { min: 1, max: 2048 });
    checkType((value: string) => webhook.setUrl(value), ['string'], randomString(100));
  });
  it('enabled', () => {
    checkType((value: boolean) => webhook.setEnabled(value), ['boolean'], Boolean(randomNumber(0, 1)));
  });
});
