import type { Cafe } from '../domain/types';
import { priceSymbol } from '../domain/labels';

export function Stars({ value = 0, onChange, size = 20 }: { value?: number; onChange?: (v: number) => void; size?: number }) {
  return (
    <span className="stars" role={onChange ? 'radiogroup' : 'img'} aria-label={`Hodnocení ${value} z 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} style={{ fontSize: size }}
          className={n <= value ? 'on' : ''} aria-label={`${n} hvězd`}
          onClick={() => onChange?.(n === value ? 0 : n)}>★</button>
      ))}
    </span>
  );
}

export const Price = ({ level }: { level: number }) => (
  <span className="price" title="Cenová úroveň"><b>{priceSymbol(level)}</b><i>{priceSymbol(3 - level)}</i></span>
);

const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
export function Photo({ cafe, src, className = '' }: { cafe: Cafe; src?: string; className?: string }) {
  if (src) return <img className={`photo ${className}`} src={src} alt={cafe.name} loading="lazy" />;
  const h = hue(cafe.id);
  return <div className={`photo ph ${className}`} style={{ background: `linear-gradient(135deg,hsl(${h} 35% 82%),hsl(${(h + 40) % 360} 30% 70%))` }} aria-label="Bez fotky">☕</div>;
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>;
}
