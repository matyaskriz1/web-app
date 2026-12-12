import type { Cafe, Filters, UserData } from './types';
import { isOpenAt } from './hours';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const hasDecaf = (c: Cafe) => c.coffees.some((x) => x.decaf);
export const roastersOf = (c: Cafe) => [...new Set(c.coffees.map((x) => x.roaster).filter(Boolean) as string[])];

/** Mezi kategoriemi filtrů platí AND, uvnitř jedné kategorie OR. */
export function filterCafes(cafes: Cafe[], f: Filters, user: UserData, now = new Date()): Cafe[] {
  const q = norm(f.query.trim());
  return cafes.filter((c) => {
    const u = user[c.id] ?? {};
    if (q && !norm(`${c.name} ${c.address}`).includes(q)) return false;
    if (f.types.length && !f.types.includes(c.type)) return false;
    if (f.kinds.length && !c.coffees.some((x) => f.kinds.includes(x.kind))) return false;
    if (f.roasters.length && !roastersOf(c).some((r) => f.roasters.includes(r))) return false;
    if (f.milks.length && !c.milks.some((m) => f.milks.includes(m))) return false;
    if (f.priceLevels.length && !f.priceLevels.includes(c.priceLevel)) return false;
    if (f.decaf && !hasDecaf(c)) return false;
    if (f.openNow && !isOpenAt(c.hours, now)) return false;
    if (f.onlyFavorites && !u.favorite) return false;
    if (f.onlyWishlist && !u.wishlist) return false;
    if (f.minRating && (u.rating ?? 0) < f.minRating) return false;
    return true;
  });
}

export function activeFilterCount(f: Filters): number {
  return f.types.length + f.kinds.length + f.roasters.length + f.milks.length + f.priceLevels.length +
    [f.decaf, f.openNow, f.onlyFavorites, f.onlyWishlist].filter(Boolean).length + (f.minRating ? 1 : 0);
}
