import { useCallback, useEffect, useState } from 'react';
import type { UserCafeState, UserData } from './domain/types';

/** Abstrakce úložiště – v mobilní appce stačí vyměnit za AsyncStorage / backend. */
export interface KeyValueStorage { get(k: string): string | null; set(k: string, v: string): void }
export const webStorage: KeyValueStorage = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* plné/zakázané */ } },
};
const KEY = 'kavarny-brno:user:v1';

export function useUserData(storage: KeyValueStorage = webStorage) {
  const [data, setData] = useState<UserData>(() => {
    try { return JSON.parse(storage.get(KEY) ?? '{}'); } catch { return {}; }
  });
  useEffect(() => storage.set(KEY, JSON.stringify(data)), [data, storage]);
  const update = useCallback((id: string, patch: Partial<UserCafeState>) =>
    setData((d) => ({ ...d, [id]: { ...d[id], ...patch } })), []);
  return { data, update };
}
