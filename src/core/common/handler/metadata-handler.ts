import pkg from '../../../../package.json' with { type: 'json' };
import { type AccessRight, setAccess } from './handler.js';

export const metadataHandler = (access?: Partial<AccessRight>) => {
  return {
    serialize: (metadata: object | string) => {
      return {
        SDK: {
          type: 'TypeScript',
          version: pkg.version,
          'NodeJS-version': process.version,
        },
        'custom-metadata': metadata,
      };
    },
    deserialize: (value: unknown) => value as object,
    ...setAccess(access ?? {}),
  };
};
