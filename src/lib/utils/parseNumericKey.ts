import type { Key } from 'react';

export const parseNumericKey = (key: Key | Key[] | null): number | undefined => {
  const singleKey = Array.isArray(key) ? key[0] : key;
  return singleKey != null ? Number(singleKey) : undefined;
};
