import { createHmac, timingSafeEqual } from 'crypto';
import { Temporal } from 'temporal-polyfill';

import { AbstractModel, type ModelData } from '#core/abstract-model.js';
import type { IdValue } from '#core/common/branded-type.js';
import { validateID } from '#core/common/id-validator.js';
import { StancerValidationError } from '#core/error/validation-error.js';
import { type EventData, EventModel, idEvent } from '#event/model.js';

export type IdWebhook = IdValue<`we_${string}`>;
export const idWebhook = (id: string) => validateID<IdWebhook>(id, WebhookModel.regex);

export interface WebhookData extends ModelData {
  id: IdWebhook;
  enabled: boolean;
  secret: string;
  url: string;
}

const isEventData = (data: unknown): data is EventData => {
  if (!data || typeof data !== 'object') {
    return false;
  }
  const properties = Object.getOwnPropertyNames(data);
  if (!properties.includes('id') || !idEvent((data as { id: string }).id)) {
    return false;
  }
  if (
    !properties.includes('type') ||
    typeof (data as { type: unknown }).type !== 'string' ||
    (data as { type: string }).type.indexOf('.') < 0
  ) {
    return false;
  }
  if (!properties.includes('data') || typeof (data as { data: unknown }).data !== 'object') {
    return false;
  }
  return true;
};

export class WebhookModel extends AbstractModel<WebhookData> {
  //#region static
  static regex = /^we_[a-zA-Z0-9]{24}$/;
  //#endregion

  //#region getters
  get enabled() {
    return this._data.enabled;
  }

  get secret() {
    return this._data.secret;
  }

  get url() {
    return this._data.url;
  }
  //#endregion

  //#region methods
  checkHmac(data: string, hmac: string): boolean {
    if (!this.secret) {
      return false;
    }
    const generatedHmac = createHmac('sha256', Buffer.from(this.secret, 'hex')).update(data).digest('hex');
    return timingSafeEqual(Buffer.from(hmac), Buffer.from(generatedHmac));
  }

  checkPayload(
    signature: string,
    payload: string | ReadableStream<unknown>,
    time: { now: Temporal.Instant; delta: Temporal.Duration } = {
      now: Temporal.Now.instant(),
      delta: new Temporal.Duration(0, 0, 0, 0, 0, 1),
    },
  ) {
    const parsedSignature = this.parseSignature(signature);
    const signatureTime = Temporal.Instant.fromEpochMilliseconds(Number(parsedSignature.timestamp) * 1000);
    const deltaNow = time.now.subtract(time.delta);
    if (Temporal.Instant.compare(deltaNow, signatureTime) > 0) {
      throw new StancerValidationError('Expired signature');
    }

    const ok = this.checkHmac(`${parsedSignature.timestamp}.${payload}`, parsedSignature.expected);
    if (!ok) {
      throw new StancerValidationError('Invalid signature');
    }
  }

  checkRequest(request: Request, time?: { now: Temporal.Instant; delta: Temporal.Duration }) {
    const signature: string | null = request.headers.get('stancer-signature');
    if (!signature) {
      throw new StancerValidationError('Invalid signature');
    }
    if (!request.body) {
      throw new StancerValidationError('Invalid signature');
    }
    this.checkPayload(signature, request.body, time);
  }

  async getEvent(request: Request, time: { now: Temporal.Instant; delta: Temporal.Duration }) {
    this.checkRequest(request, time);
    const data = await request.json();
    if (!isEventData(data)) {
      throw new StancerValidationError('Event is malformed');
    }
    return new EventModel(data);
  }

  private parseSignature(signature: string, version = 'v1'): { timestamp: number; expected: string } {
    const tmp = signature.split(',');
    const parts: Record<string, string> = {};
    let timestamp = undefined;
    for (const part of tmp) {
      const subPart = part.split('=');
      if (!subPart[0] || typeof subPart[0] !== 'string' || !subPart[1] || typeof subPart[1] !== 'string') {
        throw new StancerValidationError('Invalid signature');
      }
      if (subPart[0] === 't') {
        timestamp = Number(subPart[1]);
      }
      parts[subPart[0]] = subPart[1];
    }
    if (!timestamp || !parts[version]) {
      throw new StancerValidationError('Invalid signature');
    }
    return { timestamp: timestamp, expected: parts[version] };
  }

  setEnabled(enabled: boolean) {
    this._data.enabled = enabled;
    return this;
  }

  setUrl(url: string) {
    this._data.url = url;
    return this;
  }
  //#endregion
}
