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

The illustrated end-to-end portal flow is available at [http://localhost:3000/bazaarvoice-role-flow.html](http://localhost:3000/bazaarvoice-role-flow.html) and ships as a local static page.

## Demo access

The login screen always provides one-click access for both roles:

- **Shopkeeper:** Ramesh · Telugu · `SHOP-4029`
- **Customer:** Vikash · Bhojpuri / Regional Hindi · connected to `SHOP-4029`

Demo credentials are pre-seeded in the browser. You can also create business or customer accounts with a 10-digit number and a 4-digit PIN. New business accounts receive a unique `SHOP-####` counter code.

## Role flows

- **Business portal:** Live Counter, Store Rules, My Store Items, and Deals & Receipts. Add/edit items by form or browser speech recognition across eight Indian retail categories. Offer cards show market, regular, and offer rates, and seller caps are applied before a buyer price is shown.
- **Offer sharing:** Demo broadcasts create dialect-specific in-app notifications and a customer phone preview with simulated sending/delivery states. The optional WhatsApp buttons open a user-reviewed `wa.me` message draft; they do not send messages in the background.
- **Customer portal:** Connect to a counter, browse the public shelf, view price and exchange terms, use the microphone or sample objection, claim a live demo offer, confirm a pending deal with **Haan / Yes**, and play or share receipts in the buyer wallet.
- **Deal completion:** Locking a confirmed deal saves it to both matching demo ledgers. The next **Simulate PhonePe / UPI payment received** action marks the receipt paid and plays a browser Telugu soundbox announcement. No payment is processed.
- Store accounts, catalog items, rules, offer notifications, active counter connections, payment-demo status, and receipt summaries persist in this browser's `localStorage`. For a seller/customer cross-login demonstration, keep each role open in a separate tab.

## Demo boundaries

- Authentication is a frontend-only prototype. PINs are stored in browser `localStorage`; do not use it as production authentication or store real credentials.
- Translations, Tone Shield, and private sales suggestions are scripted examples. No AI service or translation engine is connected.
- Browser speech recognition is optional and transcribes only. Browser speech synthesis provides sample playback when available. Browser speech services may process opted-in audio.
- Single-device and dual-channel options are visual previews. There is no Bluetooth routing or private audio stream.
- WhatsApp notifications, translation, AI coaching, UPI/PhonePe payment, and the soundbox announcement are demo simulations. WhatsApp is only opened with a pre-filled message when you explicitly click a customer action; there is no WhatsApp API or background delivery.
- Receipt cards and the included sample receipt are demo records, not tax invoices or real purchases. WhatsApp sharing opens only when clicked.

The local landing artwork is an original SVG at `public/market-counter.svg`; CSS gradients remain as a fallback. Reduced-motion preferences disable the decorative animations.

