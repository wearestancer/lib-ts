import { ApiEndpoint, baseHandler } from '#api/abstract-api-endpoint.js';
import { type AccessRight, type Handler, defaultHandler, setAccess } from '#core/common/handler/handler.js';
import { IdHandler } from '#core/common/handler/id-handler.js';

import { type IdWebhook, type WebhookData, WebhookModel } from './model.js';

export const booleanHandler = (access: Partial<AccessRight>, name?: string): Handler<boolean | undefined> => {
  const payloadName = name ? { payloadName: name } : {};
  return {
    serialize: (arg0: boolean | undefined) => arg0,
    deserialize: (arg0: unknown) => {
      if (typeof arg0 === 'boolean') {
        return arg0;
      }
      return undefined;
    },
    ...setAccess(access),
    ...payloadName,
  };
};

export class WebhookApiEndpoint extends ApiEndpoint<WebhookData> {
  public override _handler = {
    ...baseHandler('created'),
    id: IdHandler<IdWebhook>(WebhookModel.regex, { postable: false, patchable: false }),
    enabled: booleanHandler({}),
    secret: defaultHandler<WebhookData['secret']>('string', { postable: false, patchable: false }),
    url: defaultHandler<WebhookData['url']>('string', { postRequired: true }),
  };

  constructor() {
    super({
      name: 'webhooks',
    });
  }
}
