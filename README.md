# Fortune & Time

A standalone Angular app that combines a Chinese zodiac reading, a live clock, and current weather in a WeChat-inspired interface.

## Features

- **Chinese zodiac reading:** Enter a birthday to see the lunar zodiac year, animal, Chinese name, Pinyin, traits, lucky numbers, element, and Yin/Yang force.
- **Lunar New Year handling:** Uses a date lookup for 1999–2030 and an approximate February boundary for years outside that range.
- **Zodiac insights:** Browse animal proverbs and switch between animal- and element-related insights.
- **Shareable readings:** Open the share sheet to copy a link, use native device sharing, or share through WhatsApp, X, and LinkedIn. Links use query parameters on the root page, for example `/?bday=2002-05-14&q=3`.
- **Live clock:** Shows the current local date and time with a greeting that changes throughout the day.
- **Weather:** Loads local weather using browser geolocation when available, with Amsterdam as the default. Search for another city and choose from suggestions.
- **Weather details:** Displays temperature, wind speed, and a condition label, Chinese description, and icon based on the Open-Meteo weather code.
- **Theme toggle:** Switch between light and dark themes.

Weather forecasts and city search use the public Open-Meteo APIs. Reverse geocoding uses OpenStreetMap's Nominatim service. No API keys or application backend are required. Weather and geolocation features need an internet connection; browser geolocation also requires permission and a secure context.

## Requirements

- Node.js compatible with the project's Angular CLI version
- npm

Install dependencies:

```bash
npm install
```

## Run locally

```bash
npm start
```

Open `http://localhost:4200/`. The development server reloads when source files change.

## Build

```bash
npm run build
```

The production build is written to `dist/wechat-zodiac/`.

## Tests

Run the unit tests with Vitest through Angular CLI:

```bash
npm test -- --watch=false
```

## Project scripts

- `npm start` — start the Angular development server
- `npm run build` — create a production build
- `npm run watch` — rebuild when source files change
- `npm test` — run unit tests
