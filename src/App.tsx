import { useMemo, useState } from 'react';
import { useCafes } from './useCafes';
import type { Cafe, Filters } from './domain/types';
import { emptyFilters } from './domain/types';
import { activeFilterCount, filterCafes, roastersOf } from './domain/filter';
import { isOpenAt } from './domain/hours';
import { venueLabels } from './domain/labels';
import { useUserData } from './storage';
import { MapView } from './components/MapView';
import { FilterPanel } from './components/FilterPanel';
import { CafeDetail } from './components/CafeDetail';
import { Photo, Price, Stars } from './components/bits';


export default function App() {
  const { cafes, source, loading, error, warnings, updatedAt, reload } = useCafes();
  const allRoasters = useMemo(() => [...new Set(cafes.flatMap(roastersOf))].sort(), [cafes]);
  const { data: user, update } = useUserData();
  const [f, setF] = useState<Filters>(emptyFilters);
  const [selected, setSelected] = useState<string>();
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState<'map' | 'list'>('map'); // jen mobil

  const shown = useMemo(() => filterCafes(cafes, f, user), [cafes, f, user]);
  const cafe = cafes.find((c) => c.id === selected);
  const n = activeFilterCount(f);

  return (
    <div className={`app view-${view}`}>
      <aside className="side">
        <header className="top">
          <h1>☕ Kavárny Brno</h1>
          <div className="search">
            <input type="search" placeholder="Hledat kavárnu…" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} />
            <button className={`filterbtn ${n ? 'has' : ''}`} onClick={() => setShowFilters(true)}>Filtry{n ? ` · ${n}` : ''}</button>
          </div>
        </header>
        <div className={`status ${error ? 'err' : ''}`}>
          <span>
            {loading ? 'Načítám data…' : source === 'sheet' ? `Google Sheet · ${updatedAt ? new Date(updatedAt).toLocaleTimeString('cs') : ''}` : source === 'cache' ? 'Data z paměti (offline)' : 'Ukázková data'}
            {error && ` · ${error}`}{warnings.length > 0 && ` · ${warnings.length} varování v tabulce`}
          </span>
          <button className="link" onClick={reload} disabled={loading}>Obnovit</button>
        </div>
        {warnings.length > 0 && <details className="warn"><summary>Zobrazit varování</summary><ul>{warnings.map((w, i) => <li key={i}>{w}</li>)}</ul></details>}
        <ul className="list">
          {shown.map((c) => {
            const u = user[c.id] ?? {};
            return (
              <li key={c.id}>
                <button className={c.id === selected ? 'card sel' : 'card'} onClick={() => setSelected(c.id)}>
                  <Photo cafe={c} src={c.photos[0]} className="thumb" />
                  <span className="info">
                    <b>{c.name}{u.favorite && <span className="heart"> ♥</span>}{u.wishlist && ' 🔖'}</b>
                    <small>{venueLabels[c.type]} · <Price level={c.priceLevel} /></small>
                    <small className={isOpenAt(c.hours) ? 'ok' : 'no'}>{isOpenAt(c.hours) ? 'Otevřeno' : 'Zavřeno'}</small>
                    {u.rating ? <Stars value={u.rating} size={14} /> : null}
                  </span>
                </button>
              </li>);
          })}
          {!shown.length && <li className="empty">Žádná kavárna nevyhovuje filtrům.<br /><button className="link" onClick={() => setF(emptyFilters)}>Zrušit filtry</button></li>}
        </ul>
      </aside>

      <main className="mapwrap">
        <MapView active={view === 'map' || !window.matchMedia('(max-width: 760px)').matches} cafes={shown} user={user} selectedId={selected} onSelect={setSelected} />
        <div className="count">{shown.length} / {cafes.length}</div>
      </main>

      <nav className="tabs">
        <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>🗺 Mapa</button>
        <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>☰ Seznam</button>
      </nav>

      {cafe && <div className="sheet"><CafeDetail key={cafe.id} cafe={cafe} user={user[cafe.id] ?? {}} update={(p) => update(cafe.id, p)} onClose={() => setSelected(undefined)} /></div>}
      {showFilters && (
        <div className="modal" onClick={() => setShowFilters(false)}>
          <div className="modal-in" onClick={(e) => e.stopPropagation()}>
            <FilterPanel f={f} set={setF} roasters={allRoasters} count={shown.length} onClose={() => setShowFilters(false)} />
          </div>
        </div>)}
    </div>
  );
}
