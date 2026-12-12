import type { Cafe, UserCafeState } from '../domain/types';
import { dayOf, formatDay, isOpenAt } from '../domain/hours';
import { days, dayLabels, kindLabels, milkLabels, venueLabels, priceLabel } from '../domain/labels';
import { roastersOf } from '../domain/filter';
import { Photo, Price, Stars } from './bits';

export function CafeDetail({ cafe, user, update, onClose }: {
  cafe: Cafe; user: UserCafeState; update: (p: Partial<UserCafeState>) => void; onClose: () => void;
}) {
  const open = isOpenAt(cafe.hours);
  const today = dayOf(new Date());
  const photos = cafe.photos.length ? cafe.photos : [''];
  return (
    <article className="detail">
      <button className="close" onClick={onClose} aria-label="Zavřít">✕</button>
      <div className="gallery">{photos.map((p, i) => <Photo key={i} cafe={cafe} src={p || undefined} />)}</div>
      <div className="body">
        <h2>{cafe.name}</h2>
        <p className="meta">
          <span className={`badge ${open ? 'open' : 'closed'}`}>{open ? 'Otevřeno' : 'Zavřeno'}</span>
          {venueLabels[cafe.type]} · <Price level={cafe.priceLevel} /> {priceLabel(cafe.priceLevel)}
        </p>
        <p className="muted">{cafe.address}</p>
        {cafe.description && <p>{cafe.description}</p>}

        <div className="actions">
          <button className={user.favorite ? 'act on' : 'act'} onClick={() => update({ favorite: !user.favorite })}>{user.favorite ? '♥' : '♡'} Oblíbená</button>
          <button className={user.wishlist ? 'act on' : 'act'} onClick={() => update({ wishlist: !user.wishlist })}>🔖 Chci navštívit</button>
          <a className="act" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?to=${cafe.lat},${cafe.lng}`}>➜ Navigovat</a>
        </div>

        <h3>Moje hodnocení</h3>
        <Stars value={user.rating ?? 0} size={30} onChange={(v) => update({ rating: v || undefined, visitedAt: v ? new Date().toISOString() : user.visitedAt })} />
        <textarea placeholder="Poznámka (co jsem pil/a, dojem…)" value={user.note ?? ''} onChange={(e) => update({ note: e.target.value })} rows={3} />

        <h3>Otevírací doba</h3>
        <table className="hours"><tbody>
          {days.map((d) => <tr key={d} className={d === today ? 'today' : ''}><td>{dayLabels[d]}</td><td>{formatDay(cafe.hours[d])}</td></tr>)}
        </tbody></table>

        <h3>Nabídka kávy</h3>
        <ul className="menu">
          {cafe.coffees.map((c, i) => (
            <li key={i}>
              <span>{c.name}{c.decaf && <em className="tag"> bez kofeinu</em>}<small>{kindLabels[c.kind]}{c.roaster ? ` · ${c.roaster}` : ''}</small></span>
              <b>{c.price ? `${c.price} Kč` : ''}</b>
            </li>))}
        </ul>
        {roastersOf(cafe).length > 0 && <p className="muted">Pražírny: {roastersOf(cafe).join(', ')}</p>}

        <h3>Druhy mléka</h3>
        <div className="chips">{cafe.milks.map((m) => <span key={m} className="chip static">{milkLabels[m]}</span>)}</div>
      </div>
    </article>
  );
}
