import type { DrinkKind, Milk, VenueType, Day } from './types';
export const venueLabels: Record<VenueType, string> = {
  specialty: 'Výběrová', classic: 'Klasická kavárna', patisserie: 'Cukrárna', bistro: 'Bistro', chain: 'Řetězec',
};
export const kindLabels: Record<DrinkKind, string> = {
  espresso: 'Espresso', americano: 'Americano', flat_white: 'Flat white', cappuccino: 'Cappuccino',
  latte: 'Latte', filter: 'Filtrovaná', cold_brew: 'Cold brew', other: 'Jiné',
};
export const milkLabels: Record<Milk, string> = {
  cow: 'Kravské', oat: 'Ovesné', soy: 'Sójové', almond: 'Mandlové', coconut: 'Kokosové', lactose_free: 'Bezlaktózové',
};
export const dayLabels: Record<Day, string> = {
  mon: 'Pondělí', tue: 'Úterý', wed: 'Středa', thu: 'Čtvrtek', fri: 'Pátek', sat: 'Sobota', sun: 'Neděle',
};
export const days: Day[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const priceLabel = (l: number) => ['', 'levné', 'střední', 'dražší'][l];
export const priceSymbol = (l: number) => '$'.repeat(l);
