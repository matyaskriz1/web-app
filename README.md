# Kavárny Brno

Web aplikace (React + TypeScript + Vite, PWA) pro sledování a hodnocení kaváren v Brně: mapa, kombinovatelné filtry, detail podniku, oblíbené, „chci navštívit“ a vlastní hodnocení.

```bash
npm install
npm run dev      # vývoj
npm test         # testy filtrů a otevírací doby
npm run build    # produkční build do dist/
```

## Data
`src/data/cafes.json` obsahuje **pouze ukázková (vymyšlená) data** – nahraď je vlastními. Schéma je v `src/domain/types.ts`
(typ podniku, cena 1–3, otevírací doba po dnech, nabídka kávy se značkou/pražírnou a „decaf“, druhy mléka, fotky jako URL).
Fotky: vlož URL do `photos`; bez nich se zobrazí zástupný obrázek.

## Cesta k mobilní aplikaci
- `src/domain/` je čistý TypeScript bez prohlížečových API (typy, filtry, otevírací doba) – použitelný beze změny v React Native / Expo.
- `src/storage.ts` je tenká abstrakce úložiště (teď localStorage) – v mobilu vyměnit za AsyncStorage nebo backend.
- Dnes už jde appku „Přidat na plochu“ (manifest). Pro nativní balení lze použít Capacitor nad tímto buildem.
- Mapa: Leaflet + OpenStreetMap dlaždice (pro vyšší provoz zvaž vlastního poskytovatele dlaždic).
