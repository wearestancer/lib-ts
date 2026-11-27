import { IdValidator } from '#core/common/id-validator.js';
import { type Validator, goldilocksValidator } from '#core/validator.js';

import { type IdWebhook, type WebhookData, WebhookModel } from './model.js';

const booleanValidator = (name: string) => ({
  errorMessage: (value: unknown) => `${name} must be a boolean, ${value} given`,
  validate: (value: boolean) => typeof value === 'boolean',
});

export const webhookValidator: Validator<WebhookData> = {
  id: IdValidator<IdWebhook>(WebhookModel.regex),
  createdAt: true,
  deleted: true,
  enabled: booleanValidator('enabled'),
  secret: true,
  url: goldilocksValidator('url', { min: 1, max: 2048 }),
};
