export type VenueType = 'specialty' | 'classic' | 'patisserie' | 'bistro' | 'chain';
export type DrinkKind = 'espresso' | 'americano' | 'flat_white' | 'cappuccino' | 'latte' | 'filter' | 'cold_brew' | 'other';
export type Milk = 'cow' | 'oat' | 'soy' | 'almond' | 'coconut' | 'lactose_free';
export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
/** [open, close] ve formátu HH:MM; null = zavřeno. Zavírací čas < otevírací = přes půlnoc. */
export type Hours = Record<Day, [string, string] | null>;

export interface CoffeeItem {
  name: string;
  kind: DrinkKind;
  price?: number; // Kč
  decaf?: boolean;
  roaster?: string; // značka / pražírna
}

export interface Cafe {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  description?: string;
  type: VenueType;
  priceLevel: 1 | 2 | 3;
  hours: Hours;
  photos: string[]; // URL; prázdné = zástupný obrázek
  coffees: CoffeeItem[];
  milks: Milk[];
  website?: string;
}

export interface Filters {
  query: string;
  types: VenueType[];
  kinds: DrinkKind[];
  roasters: string[];
  milks: Milk[];
  priceLevels: number[];
  decaf: boolean;
  openNow: boolean;
  onlyFavorites: boolean;
  onlyWishlist: boolean;
  minRating: number; // 0 = vše
}

export interface UserCafeState {
  favorite?: boolean;
  wishlist?: boolean;
  rating?: number; // 1-5
  note?: string;
  visitedAt?: string;
}
export type UserData = Record<string, UserCafeState>;

export const emptyFilters: Filters = {
  query: '', types: [], kinds: [], roasters: [], milks: [], priceLevels: [],
  decaf: false, openNow: false, onlyFavorites: false, onlyWishlist: false, minRating: 0,
};
