import type { Filters, Cafe } from '../domain/types';
import { emptyFilters } from '../domain/types';
import { kindLabels, milkLabels, venueLabels, priceSymbol } from '../domain/labels';
import { Chip } from './bits';

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function FilterPanel({ f, set, roasters, onClose, count }: {
  f: Filters; set: (f: Filters) => void; roasters: string[]; onClose: () => void; count: number; cafes?: Cafe[];
}) {
  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="group"><h3>{title}</h3><div className="chips">{children}</div></section>
  );
  return (
    <div className="filters">
      <header className="bar">
        <h2>Filtry</h2>
        <button className="link" onClick={() => set({ ...emptyFilters, query: f.query })}>Zrušit vše</button>
      </header>
      <div className="scroll">
        <Group title="Můj výběr">
          <Chip on={f.onlyFavorites} onClick={() => set({ ...f, onlyFavorites: !f.onlyFavorites })}>♥ Oblíbené</Chip>
          <Chip on={f.onlyWishlist} onClick={() => set({ ...f, onlyWishlist: !f.onlyWishlist })}>🔖 Chci navštívit</Chip>
          <Chip on={f.openNow} onClick={() => set({ ...f, openNow: !f.openNow })}>🕒 Otevřeno teď</Chip>
        </Group>
        <Group title="Typ podniku">
          {(Object.keys(venueLabels) as (keyof typeof venueLabels)[]).map((t) => (
            <Chip key={t} on={f.types.includes(t)} onClick={() => set({ ...f, types: toggle(f.types, t) })}>{venueLabels[t]}</Chip>))}
        </Group>
        <Group title="Druh kávy">
          {(Object.keys(kindLabels) as (keyof typeof kindLabels)[]).map((k) => (
            <Chip key={k} on={f.kinds.includes(k)} onClick={() => set({ ...f, kinds: toggle(f.kinds, k) })}>{kindLabels[k]}</Chip>))}
          <Chip on={f.decaf} onClick={() => set({ ...f, decaf: !f.decaf })}>Bez kofeinu</Chip>
        </Group>
        <Group title="Značka / pražírna">
          {roasters.map((r) => <Chip key={r} on={f.roasters.includes(r)} onClick={() => set({ ...f, roasters: toggle(f.roasters, r) })}>{r}</Chip>)}
        </Group>
        <Group title="Druhy mléka">
          {(Object.keys(milkLabels) as (keyof typeof milkLabels)[]).map((m) => (
            <Chip key={m} on={f.milks.includes(m)} onClick={() => set({ ...f, milks: toggle(f.milks, m) })}>{milkLabels[m]}</Chip>))}
        </Group>
        <Group title="Cenová úroveň">
          {[1, 2, 3].map((p) => <Chip key={p} on={f.priceLevels.includes(p)} onClick={() => set({ ...f, priceLevels: toggle(f.priceLevels, p) })}>{priceSymbol(p)}</Chip>)}
        </Group>
        <Group title="Moje hodnocení od">
          {[0, 3, 4, 5].map((n) => <Chip key={n} on={f.minRating === n} onClick={() => set({ ...f, minRating: n })}>{n ? `${n}★+` : 'Vše'}</Chip>)}
        </Group>
      </div>
      <footer className="bar"><button className="primary" onClick={onClose}>Zobrazit {count} {count === 1 ? 'podnik' : 'podniků'}</button></footer>
    </div>
  );
}
