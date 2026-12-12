import { useCallback, useEffect, useState } from 'react';
import demo from './data/cafes.json';
import type { Cafe } from './domain/types';
import { buildCafes, gvizUrl, parseCsv, toRecords } from './domain/sheet';
import { webStorage } from './storage';

const SHEET_ID = import.meta.env.VITE_SHEET_ID as string | undefined;
const TAB_CAFES = (import.meta.env.VITE_SHEET_TAB_CAFES as string) || 'Kavárny';
const TAB_MENU = (import.meta.env.VITE_SHEET_TAB_MENU as string) || 'Nabídka';
const CACHE = 'kavarny-brno:sheet-cache:v1';

export type Source = 'sheet' | 'cache' | 'demo';
export interface CafeState { cafes: Cafe[]; source: Source; loading: boolean; error?: string; warnings: string[]; updatedAt?: string; reload: () => void }

const demoCafes = demo as unknown as Cafe[];
const fetchCsv = async (tab: string) => {
  const r = await fetch(gvizUrl(SHEET_ID!, tab));
  if (!r.ok) throw new Error(`List „${tab}“: HTTP ${r.status}`);
  const t = await r.text();
  if (t.trimStart().startsWith('<')) throw new Error(`Tabulka není veřejná nebo list „${tab}“ neexistuje`);
  return toRecords(parseCsv(t));
};

export function useCafes(): CafeState {
  const [s, setS] = useState<Omit<CafeState, 'reload'>>(() => {
    if (!SHEET_ID) return { cafes: demoCafes, source: 'demo', loading: false, warnings: [] };
    try {
      const c = JSON.parse(webStorage.get(CACHE) ?? 'null');
      if (c?.cafes?.length) return { cafes: c.cafes, source: 'cache', loading: true, warnings: [], updatedAt: c.updatedAt };
    } catch { /* ignore */ }
    return { cafes: [], source: 'demo', loading: true, warnings: [] };
  });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!SHEET_ID) return;
    let alive = true;
    setS((p) => ({ ...p, loading: true, error: undefined }));
    Promise.all([fetchCsv(TAB_CAFES), fetchCsv(TAB_MENU)])
      .then(([a, b]) => {
        const { cafes, warnings } = buildCafes(a, b);
        if (!cafes.length) throw new Error('Tabulka neobsahuje žádné platné kavárny');
        const updatedAt = new Date().toISOString();
        webStorage.set(CACHE, JSON.stringify({ cafes, updatedAt }));
        if (alive) setS({ cafes, source: 'sheet', loading: false, warnings, updatedAt });
      })
      .catch((e: Error) => alive && setS((p) => ({
        ...p, loading: false, error: e.message,
        cafes: p.cafes.length ? p.cafes : demoCafes, source: p.cafes.length ? p.source : 'demo',
      })));
    return () => { alive = false; };
  }, [n]);

  return { ...s, reload: useCallback(() => setN((x) => x + 1), []) };
}
