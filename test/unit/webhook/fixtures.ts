import { randomNumber, randomString } from '#test/test-helper.js';
import { IdWebhook } from '#webhook/model.js';

const id = 'we_' + randomString(24);
const url = randomString(24);
const secret = randomString(24);
const enabled = Boolean(randomNumber(0, 1));

export const endpointResource = {
  id,
  url,
  enabled,
  secret,
};

export const endpointResourceDeserialized = {
  id: id as IdWebhook,
  url,
  enabled,
  secret,
};

export const creationResource = {
  url,
};
export const listResource = [
  {
    ...endpointResource,
    url: 'item1',
  },
  {
    ...endpointResource,
    url: 'item2',
  },
];
