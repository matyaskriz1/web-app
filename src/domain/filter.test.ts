import { describe, it, expect } from 'vitest';
import { filterCafes } from './filter';
import { isOpenAt } from './hours';
import { emptyFilters } from './types';
import cafes from '../data/cafes.json';
import type { Cafe } from './types';

const all = cafes as unknown as Cafe[];
describe('filtry', () => {
  it('bez filtru vrátí vše', () => expect(filterCafes(all, emptyFilters, {})).toHaveLength(all.length));
  it('kombinuje kategorie jako AND', () => {
    const a = filterCafes(all, { ...emptyFilters, milks: ['oat'] }, {});
    const b = filterCafes(all, { ...emptyFilters, milks: ['oat'], decaf: true }, {});
    expect(b.length).toBeLessThanOrEqual(a.length);
    expect(b.every((c) => c.coffees.some((x) => x.decaf) && c.milks.includes('oat'))).toBe(true);
  });
  it('hledání ignoruje diakritiku', () => {
    expect(filterCafes(all, { ...emptyFilters, query: 'kavarna' }, {}).length).toBeGreaterThan(0);
  });
  it('oblíbené', () => {
    expect(filterCafes(all, { ...emptyFilters, onlyFavorites: true }, { [all[0].id]: { favorite: true } })).toHaveLength(1);
  });
});
describe('otevírací doba', () => {
  const h = { mon: ['20:00', '02:00'], tue: null, wed: null, thu: null, fri: null, sat: null, sun: null } as Cafe['hours'];
  it('přes půlnoc', () => {
    expect(isOpenAt(h, new Date('2026-12-14T21:00:00'))).toBe(true); // pondělí
    expect(isOpenAt(h, new Date('2026-12-15T01:00:00'))).toBe(true); // úterý ráno
    expect(isOpenAt(h, new Date('2026-12-15T03:00:00'))).toBe(false);
  });
});
