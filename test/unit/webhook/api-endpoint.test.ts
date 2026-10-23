import { describe, expect, it, vi } from 'vitest';

import { StancerError } from '#core/error/base-error.js';
import { randomString } from '#test/test-helper.js';
import { WebhookApiEndpoint } from '#webhook/api-endpoint.js';
import type { IdWebhook } from '#webhook/model.js';

import { endpointResource, endpointResourceDeserialized } from './fixtures.js';

vi.mock('#api/http/http.js', async (importHTTP) => {
  const original: Record<string, Promise<unknown>> = await importHTTP();
  return {
    ...original,
    transformResponseToData: vi.fn((value) => value.json()),
  };
});

vi.mock('#api/http/fetch-http-client.js', () => {
  return {
    httpClient: {
      makeRequest: vi.fn(() => {
        return Promise.resolve({
          status: 200,
          json: () => {
            return {
              ...endpointResource,
            };
          },
        });
      }),
    },
  };
});

describe('webhook api endpoint', () => {
  describe('Serialize/Deserialize resources', () => {
    const endpoint = new WebhookApiEndpoint();

    it('test deserialize resource', () => {
      const deserializedResources = endpoint.deserializeResource(endpointResource);
      //Double match to guaranty exact same shape
      expect(deserializedResources).toMatchObject(endpointResourceDeserialized);
      expect(endpointResourceDeserialized).toMatchObject(deserializedResources);
    });

    it('test post serialize resource', () => {
      const serializedResources = endpoint.postObjectSerializer(
        endpointResourceDeserialized,
      ) as typeof endpointResource;
      // property not in postObject are API generated or not postable
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, secret, ...postObject } = endpointResource;
      //Double match to guaranty exact same shape
      expect(serializedResources).toMatchObject(postObject);
      expect(postObject).toMatchObject(serializedResources);
    });

    it('test patch serialize resource (not available in repository)', () => {
      const serializedResources = endpoint.patchObjectSerializer(
        endpointResourceDeserialized,
      ) as typeof endpointResource;
      // property not in patchObject are API generated or not patchable
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { secret, id, ...patchObject } = endpointResource;
      //Double match to guaranty exact same shape
      expect(serializedResources).toMatchObject(patchObject);
      expect(patchObject).toMatchObject(serializedResources);
    });
  });

  describe('endpoint path', () => {
    it('endpoint url', () => {
      const endpoint = new WebhookApiEndpoint();
      const id = ('we_' + randomString(24)) as IdWebhook;
      expect(endpoint._getResourceUri(id)).toStrictEqual(`https://api.stancer.com/v2/webhooks/${id}`);
      expect(endpoint._getResourceUri()).toStrictEqual('https://api.stancer.com/v2/webhooks/');
    });
  });

  describe('verbs', () => {
    const webhookEndpoint = new WebhookApiEndpoint();

    it('get', async () => {
      const responseWithId = await webhookEndpoint.get(('we_' + randomString(24)) as IdWebhook);
      expect(responseWithId).toStrictEqual(endpointResourceDeserialized);
    });

    it('post', async () => {
      const responseWithId = await webhookEndpoint.post(endpointResource);
      expect(responseWithId).toStrictEqual(endpointResourceDeserialized);
    });

    it('patch', async () => {
      const patchResponse = await webhookEndpoint.patch(('we_' + randomString(24)) as IdWebhook, endpointResource);
      expect(patchResponse).toStrictEqual(endpointResourceDeserialized);
    });

    it('delete', async () => {
      expect(await webhookEndpoint.delete(('we_' + randomString(24)) as IdWebhook)).toStrictEqual(
        endpointResourceDeserialized,
      );
    });
  });

  describe('send', () => {
    const { url, enabled } = endpointResourceDeserialized;

    it('does not post with missing required data', async () => {
      const endpoint = new WebhookApiEndpoint();
      expect(() => endpoint.send(undefined, { enabled })).toThrow(StancerError);
    });

    it('Patch if id', async () => {
      const endpoint = new WebhookApiEndpoint();
      const spyonPatch = vi.spyOn(endpoint, 'patch');
      const spyonPost = vi.spyOn(endpoint, 'post');
      await expect(endpoint.send('we_' + randomString(24), { url, enabled })).resolves.toStrictEqual(
        endpointResourceDeserialized,
      );
      expect(spyonPatch).toHaveBeenCalledTimes(1);
      expect(spyonPost).toHaveBeenCalledTimes(0);
    });

    it('post if no id', () => {
      const endpoint = new WebhookApiEndpoint();
      const spyonPatch = vi.spyOn(endpoint, 'patch');
      const spyonPost = vi.spyOn(endpoint, 'post');
      endpoint.send(undefined, { url });
      expect(spyonPatch).toHaveBeenCalledTimes(0);
      expect(spyonPost).toHaveBeenCalledTimes(1);
    });
  });
});
