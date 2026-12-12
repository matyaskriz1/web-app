import { describe, it, expect } from 'vitest';
import { buildCafes, parseCsv, parseRange, toRecords } from './sheet';

const cafesCsv = `id,Název,lat,lng,Adresa,Typ,Cena,Mléko,Fotky,mon,tue,wed,thu,fri,sat,sun
a1,"Kavárna, U mostu","49,195","16,6",Ulice 1,Výběrová,$$,"ovesné, sójové",https://x.cz/1.jpg https://x.cz/2.jpg,8-18,08:00–18:00,,,,,zavřeno
,Bez souřadnic,,,,,,,,,,,,,,`;
const coffeeCsv = `kavarna_id,Název,Druh,Cena,Značka,Bez kofeinu
a1,Flat white,flat white,"85,5",Industra,
a1,Decaf,espresso,70,Industra,ano`;

describe('Google Sheet import', () => {
  it('parsuje CSV s uvozovkami a čárkami', () => {
    expect(parseCsv('a,b\n"x,1","he said ""hi"""\n')[1]).toEqual(['x,1', 'he said "hi"']);
  });
  it('rozsahy hodin', () => {
    expect(parseRange('8-18')).toEqual(['08:00', '18:00']);
    expect(parseRange('9:30 – 22')).toEqual(['09:30', '22:00']);
    expect(parseRange('zavřeno')).toBeNull();
  });
  it('sestaví kavárny, přeskočí špatné řádky a hlásí varování', () => {
    const { cafes, warnings } = buildCafes(toRecords(parseCsv(cafesCsv)), toRecords(parseCsv(coffeeCsv)));
    expect(cafes).toHaveLength(1);
    const c = cafes[0];
    expect(c).toMatchObject({ id: 'a1', name: 'Kavárna, U mostu', lat: 49.195, type: 'specialty', priceLevel: 2, milks: ['oat', 'soy'] });
    expect(c.photos).toHaveLength(2);
    expect(c.hours.mon).toEqual(['08:00', '18:00']);
    expect(c.hours.sun).toBeNull();
    expect(c.coffees).toEqual([{ name: 'Flat white', kind: 'flat_white', price: 85.5, roaster: 'Industra' }, { name: 'Decaf', kind: 'espresso', price: 70, roaster: 'Industra', decaf: true }]);
    expect(warnings).toEqual(['Kavárny, řádek 3 (Bez souřadnic): chybí/špatné souřadnice']);
  });
});

import { readFileSync } from 'node:fs';
import demo from '../data/cafes.json';
describe('šablona', () => {
  it('sheet-template se načte stejně jako demo data', () => {
    const r = (f: string) => toRecords(parseCsv(readFileSync(`sheet-template/${f}`, 'utf8')));
    const { cafes, warnings } = buildCafes(r('Kavarny.csv'), r('Nabidka.csv'));
    expect(warnings).toEqual([]);
    expect(cafes).toEqual(demo);
  });
});
