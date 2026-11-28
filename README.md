# BazaarVoice

A responsive React, Vite, TypeScript, Tailwind CSS frontend for a hands-free Indian retail counter co-pilot.

## Run

```sh
pnpm install
pnpm dev
```

The Figma Make workspace already runs the development server automatically.

```sh
pnpm build
```

## Explore

Open **Try the demo**, configure the counter, then select a scenario or press **Listen**. The price-objection scenario moves from listening to a polite intent, a private suggestion, and the seller's turn. **Share offer** publishes only the offer to the buyer panel. Uncertain scenarios require an explicit price confirmation. **Stop / Wait** cancels pending transitions.

A numeric percentage in Today’s offer drives the demo price and is clamped by the seller’s private discount cap; the buyer sees only the applied offer. Offer text without a percentage stays display-only. Seller tips are scripted in all six demo languages. The ₹900 alternative is a different product, not an unauthorized discount. Locking requires separate buyer and seller confirmations, then a final lock action. Change quantity to reset both confirmations.

## Demo boundaries

- All translations, Tone Shield, sales suggestions, and scenario transcripts are scripted frontend examples, not live AI.
- All five scenarios have scripted intent examples in six languages. These are illustrative demo translations, not a live translation engine.
- Optional browser speech recognition requests microphone permission. It transcribes only, never translates or extracts a price. Browser/vendor speech services may process audio; no application backend receives or stores it.
- Sample audio uses browser speech synthesis if available; device voice/language support varies. There is no Bluetooth routing or real private audio channel.
- Single-device and dual-channel modes are visual previews only. Never treat speaker playback as a private channel.
- Setup and demo state are in memory and reset on refresh. There are no accounts, API keys, payments, persistence, or backend.
- Receipt downloads use static English/Hindi labels; custom seller policy text is retained verbatim, not machine translated. WhatsApp is an explicitly labeled demo share link, opened only when clicked.
- Receipts are demo summaries, not tax invoices or real orders.

Edit `src/scenarios.ts` to change the scripted scenarios and language examples. The generated hero photograph is stored locally in `public/market-counter.png` with a CSS gradient fallback. Reduced-motion preferences disable CSS animations.
