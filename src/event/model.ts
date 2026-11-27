import type { IdValue } from '#core/common/branded-type.js';
import { validateID } from '#core/common/id-validator.js';
import { StancerValidationError } from '#core/error/validation-error.js';

type IdEvent = IdValue<`evt_${string}`>;
export const idEvent = (id: string) => validateID<IdEvent>(id, EventModel.regex);

export type EventData = {
  id: IdEvent;
  data: Record<string, unknown>;
  type: `${string}.${string}`;
};

export class EventModel {
  //#region static
  static regex = /^evt_[a-zA-Z0-9]{24}$/;
  //#endregion

  //#region fields
  public readonly id: IdEvent;
  public readonly action: string;
  public readonly data: Record<string, unknown>;
  public readonly modelId: string;
  public readonly modelName: string;
  public readonly type: string;
  //#endregion

  //#region constructor
  public constructor(data: EventData) {
    this.id = data.id;
    this.type = data.type;
    this.data = data.data;
    const [modelName, action] = data.type.split('.');
    this.modelName = modelName as string;
    this.action = action as string;
    if (!Object.hasOwn(data.data, 'id') || typeof data.data['id'] !== 'string') {
      throw new StancerValidationError('Event is malformed (missing data id)');
    }
    this.modelId = data.data['id'];
  }
  //#endregion
}
