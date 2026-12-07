## Library rules
- Country hero photos are CDN pointers in `src/assets/heroes/<code>.json`, resolved by `src/lib/heroes.ts`.
- Country page headlines use the country's first official language via `src/lib/country-copy.ts`.
- Required documents per country/legal form: `src/lib/requirements.ts`; tax deadlines: `src/lib/tax-calendar.ts` (pure, tested in src/test/country-tools.test.ts).
