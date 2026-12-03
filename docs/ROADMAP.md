# Roadmap and known limitations

## Known limitations

- No backend, login or cloud sync: entries live in `localStorage` on one device.
- Photos are held as object URLs for the current browser session, not durable
  uploaded assets.
- Barcode lookup only covers products present in Open Food Facts.
- Camera access and barcode scanning depend on browser support (the native
  `BarcodeDetector` is not universal) and on a secure context, so manual
  barcode entry stays as a fallback.
- The interface is Chinese-facing; code and documentation are in English.
- AI meal parsing returns editable suggestions, not medical-grade nutrition data.

## Next steps

1. **Durable photos** — store images in IndexedDB, later in object storage.
2. **Generic food search** — add USDA FoodData Central through the server proxy
   so its API key is never exposed to the client.
3. **Backend and sync** — user accounts and cloud sync behind the existing
   proxy boundary.
4. **Scanning fallback** — add a library decoder such as ZXing where
   `BarcodeDetector` is unavailable.
5. **Goals and history** — weekly trends and search over past entries.
6. **End-to-end tests** — Playwright journeys for manual add, delete and the
   barcode fallback, alongside the existing Vitest unit suite.
