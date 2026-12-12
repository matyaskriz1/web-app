import type { Cafe, CoffeeItem, DrinkKind, Hours, Milk, VenueType, Day } from './types';
import { days, kindLabels, milkLabels, venueLabels } from './labels';

/** Čistý TS (bez DOM) – znovupoužitelný v mobilní appce. */

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); cell = ''; rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[\s-]+/g, '_');

/** CSV -> pole objektů podle hlaviček (hlavičky bez diakritiky, malá písmena). */
export function toRecords(rows: string[][]): Record<string, string>[] {
  if (!rows.length) return [];
  const head = rows[0].map(norm);
  return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

function reverse<T extends string>(labels: Record<T, string>, extra: Record<string, T> = {}): Map<string, T> {
  const m = new Map<string, T>();
  for (const k of Object.keys(labels) as T[]) { m.set(norm(k), k); m.set(norm(labels[k]), k); }
  for (const [k, v] of Object.entries(extra)) m.set(norm(k), v);
  return m;
}
const typeMap = reverse<VenueType>(venueLabels, { klasicka: 'classic', vyberova_kavarna: 'specialty', retezec: 'chain' });
const kindMap = reverse<DrinkKind>(kindLabels, { flatwhite: 'flat_white', filtr: 'filter', filtrovana_kava: 'filter', coldbrew: 'cold_brew' });
const milkMap = reverse<Milk>(milkLabels, { kravske_mleko: 'cow', ovesne_mleko: 'oat', sojove_mleko: 'soy', mandlove_mleko: 'almond', kokosove_mleko: 'coconut', bezlaktozove_mleko: 'lactose_free', kravske: 'cow' });

const num = (s: string) => { const n = parseFloat(s.replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const yes = (s: string) => ['ano', 'yes', 'true', '1', 'x', 'a'].includes(norm(s));
const list = (s: string, sep: RegExp) => s.split(sep).map((x) => x.trim()).filter(Boolean);
const slug = (s: string) => norm(s).replace(/[^a-z0-9_]/g, '').replace(/_+/g, '-');

export function parseRange(s: string): [string, string] | null {
  const m = s.match(/(\d{1,2})(?:[:.](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[:.](\d{2}))?/);
  if (!m) return null;
  const f = (h: string, mi?: string) => `${h.padStart(2, '0')}:${mi ?? '00'}`;
  return [f(m[1], m[2]), f(m[3], m[4])];
}

export interface SheetResult { cafes: Cafe[]; warnings: string[] }

export function buildCafes(cafeRows: Record<string, string>[], coffeeRows: Record<string, string>[]): SheetResult {
  const warnings: string[] = [];
  const coffeesBy = new Map<string, CoffeeItem[]>();
  coffeeRows.forEach((r, i) => {
    const id = r.kavarna_id || r.cafe_id || r.id;
    const name = r.nazev || r.name;
    if (!id || !name) { if (id || name) warnings.push(`Nabídka, řádek ${i + 2}: chybí id kavárny nebo název`); return; }
    const kind = kindMap.get(norm(r.druh || r.kind || '')) ?? 'other';
    const price = num(r.cena || r.price || '');
    const item: CoffeeItem = { name, kind };
    if (!isNaN(price)) item.price = price;
    if (r.znacka || r.pražirna || r.prazirna || r.roaster) item.roaster = r.znacka || r.prazirna || r.roaster;
    if (yes(r.bez_kofeinu || r.decaf || '')) item.decaf = true;
    coffeesBy.set(id, [...(coffeesBy.get(id) ?? []), item]);
  });

  const cafes: Cafe[] = [];
  cafeRows.forEach((r, i) => {
    const where = `Kavárny, řádek ${i + 2}`;
    const name = r.nazev || r.name;
    if (!name) { if (Object.values(r).some(Boolean)) warnings.push(`${where}: chybí název`); return; }
    const lat = num(r.lat || r.sirka || ''), lng = num(r.lng || r.lon || r.delka || '');
    if (isNaN(lat) || isNaN(lng)) { warnings.push(`${where} (${name}): chybí/špatné souřadnice`); return; }
    const type = typeMap.get(norm(r.typ || r.type || ''));
    if (!type) warnings.push(`${where} (${name}): neznámý typ „${r.typ}“, použit „klasická“`);
    let price = num(r.cena || r.cenova_uroven || r.price || '');
    if (isNaN(price)) price = (r.cena || r.cenova_uroven || '').replace(/[^$]/g, '').length || 2;
    const hours = Object.fromEntries(days.map((d: Day) => [d, parseRange(r[d] ?? '')])) as Hours;
    const id = r.id || slug(name);
    cafes.push({
      id, name, lat, lng,
      address: r.adresa || r.address || '',
      description: r.popis || r.description || undefined,
      website: r.web || r.website || undefined,
      type: type ?? 'classic',
      priceLevel: Math.min(3, Math.max(1, Math.round(price))) as 1 | 2 | 3,
      hours,
      photos: list(r.fotky || r.photos || '', /[\s|;\n]+/).filter((u) => /^https?:\/\//.test(u)),
      milks: list(r.mleko || r.milks || '', /[,;|]/).map((m) => milkMap.get(norm(m))).filter((m): m is Milk => {
        return !!m;
      }),
      coffees: coffeesBy.get(id) ?? [],
    });
  });
  const ids = new Set<string>();
  for (const c of cafes) { if (ids.has(c.id)) warnings.push(`Duplicitní id „${c.id}“`); ids.add(c.id); }
  return { cafes, warnings };
}

export const gvizUrl = (sheetId: string, tab: string) =>
  `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
