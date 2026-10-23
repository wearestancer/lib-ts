import { AbstractRepository, type Repository } from '#core/abstract-repository.js';
import type { EndpointInterface } from '#core/endpoint-interface.js';
import { WebhookApiEndpoint } from '#webhook/api-endpoint.js';
import { type WebhookData, WebhookModel } from '#webhook/model.js';
import { webhookValidator } from '#webhook/validator.js';

export class WebhookRepository
  extends AbstractRepository<WebhookData, WebhookModel>
  implements Repository<WebhookData, WebhookModel>
{
  constructor(endpoint?: EndpointInterface<WebhookData>) {
    super({ endpoint: endpoint ?? new WebhookApiEndpoint(), validator: webhookValidator, model: WebhookModel });
  }
}
