# Kavárny Brno

Web aplikace (React + TypeScript + Vite, PWA) pro sledování a hodnocení kaváren v Brně: mapa, kombinovatelné filtry, detail podniku, oblíbené, „chci navštívit“ a vlastní hodnocení.

```bash
npm install
npm run dev      # vývoj
npm test         # testy filtrů a otevírací doby
npm run build    # produkční build do dist/
```

## Data z Google Sheetu
1. V Google Sheets vytvoř tabulku se dvěma listy a naimportuj do nich šablony ze složky `sheet-template/`
   (Soubor → Importovat → Nahrát; „Nahradit aktuální list“): `Kavarny.csv` → list **Kavárny**, `Nabidka.csv` → list **Nabídka**.
2. Sdílení → „Kdokoli s odkazem může zobrazit“ (aplikace čte tabulku bez přihlášení, takže data jsou veřejná).
3. `cp .env.example .env` a do `VITE_SHEET_ID` vlož ID tabulky (část URL mezi `/d/` a `/edit`). Restartuj `npm run dev`.

Aplikace při startu stáhne tabulku, uloží ji do paměti (funguje i offline) a tlačítkem „Obnovit“ ji načte znovu.
Chybné řádky se přeskočí a zobrazí se jako varování. Bez `VITE_SHEET_ID` se použijí ukázková data.

**List Kavárny** (jeden řádek = jedna kavárna): `id` (volitelné), `Název`, `lat`, `lng` (z Google Map: pravý klik → souřadnice),
`Adresa`, `Typ` (Výběrová / Klasická kavárna / Cukrárna / Bistro / Řetězec), `Cena` (`$`, `$$`, `$$$` nebo 1–3), `Popis`, `Web`,
`Mléko` (čárkami: Ovesné, Sójové…), `Fotky` (URL oddělené mezerou nebo novým řádkem), `mon`…`sun` (`8-18`, `08:00-02:00`, prázdné nebo `zavřeno`).

**List Nabídka** (jeden řádek = jedna káva): `kavarna_id` (= `id` kavárny), `Název`, `Druh` (Espresso, Flat white, Filtrovaná, Cold brew…),
`Cena`, `Značka` (pražírna), `Bez kofeinu` (`ano`).

Pro produkční nasazení nastav stejné proměnné `VITE_SHEET_*` v hostingu při buildu.

## Cesta k mobilní aplikaci
- `src/domain/` je čistý TypeScript bez prohlížečových API (typy, filtry, otevírací doba) – použitelný beze změny v React Native / Expo.
- `src/storage.ts` je tenká abstrakce úložiště (teď localStorage) – v mobilu vyměnit za AsyncStorage nebo backend.
- Dnes už jde appku „Přidat na plochu“ (manifest). Pro nativní balení lze použít Capacitor nad tímto buildem.
- Mapa: Leaflet + OpenStreetMap dlaždice (pro vyšší provoz zvaž vlastního poskytovatele dlaždic).

## Nasazení (GitHub Pages)
Workflow `.github/workflows/pages.yml` při každém pushi spustí testy, build a nasadí web. Jednorázově: Settings → Pages → Source: **GitHub Actions**.
Google Sheet připojíš v Settings → Secrets and variables → Actions → **Variables**: `VITE_SHEET_ID` (a případně `VITE_SHEET_TAB_CAFES`, `VITE_SHEET_TAB_MENU`).
