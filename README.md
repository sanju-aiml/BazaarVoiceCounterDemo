# BazaarVoice

BazaarVoice is a voice-first counter co-pilot demo for Indian retail. It has separate business and customer portals, a scripted bilingual counter simulator, local demo authentication, shop rules, and saved voice-receipt summaries.

## Start locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

The build runs TypeScript checking before Vite creates the production bundle.

## Run with Docker

```sh
docker compose up
```

Open [http://localhost:3000](http://localhost:3000). Compose builds a static frontend image; no `.env`, secrets, database, or external service is required. The runtime illustration, styles, and typefaces are local. Stop with `Ctrl+C` (or `docker compose down`).

## Demo access

The login screen always provides one-click access for both roles:

- **Shopkeeper:** Ramesh · Telugu · `SHOP-4029`
- **Customer:** Vikash · Bhojpuri / Regional Hindi · connected to `SHOP-4029`

Demo credentials are pre-seeded in the browser. You can also create business or customer accounts with a 10-digit number and a 4-digit PIN. New business accounts receive a unique `SHOP-####` counter code.

## Role flows

- **Business portal:** Live Counter, Store Rules, and Deals & Receipts. The existing five scripted judge scenarios are available from Live Counter. A confirmed deal saves to this shop's ledger; the demo buyer can accept the pending deal from a customer session in another tab.
- **Customer portal:** Connect to a counter, view public price and policy, use the microphone or sample objection, confirm a pending deal with **Haan / Yes**, and play or share receipts in the buyer wallet.
- Store accounts, rules, active counter connections, and receipt summaries persist in this browser's `localStorage`.

## Demo boundaries

- Authentication is a frontend-only prototype. PINs are stored in browser `localStorage`; do not use it as production authentication or store real credentials.
- Translations, Tone Shield, and private sales suggestions are scripted examples. No AI service or translation engine is connected.
- Browser speech recognition is optional and transcribes only. Browser speech synthesis provides sample playback when available. Browser speech services may process opted-in audio.
- Single-device and dual-channel options are visual previews. There is no Bluetooth routing or private audio stream.
- Receipt cards and the included sample receipt are demo records, not tax invoices or real purchases. WhatsApp sharing opens only when clicked.

The local landing artwork is an original SVG at `public/market-counter.svg`; CSS gradients remain as a fallback. Reduced-motion preferences disable the decorative animations.

