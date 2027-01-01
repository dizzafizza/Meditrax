# Meditrax Premium design

Meditrax stays a privacy-first, offline-first PWA: no accounts, no Meditrax server in the data path, AI only on the user’s own OpenRouter key. The owner approved a one-time Premium unlock, testing **CA$29–CA$49**. Health Canada constraint: no feature may recommend doses, schedules, or treatment changes. This note proposes the split, the web licence, the later mobile path, and what this PR actually ships (flag off by default).

## Free vs Premium

Safety, privacy, backups, reminders, and core logging stay free. Premium is convenience and optional analysis.

**Free (always):** Today and dose logging (including undo/edit), medications, reminders, inventory and refill prediction, interaction and redose warnings, taper and cyclic *records the user sets up*, calendar, mood journal, deterministic Insights (adherence, mood, behaviour signals), curated knowledge base, vacation packing (stock/refill for travel), family profiles, health profile, export/import including encrypted backups, legal pages, theme and notification privacy.

**Premium (proposed):** AI Assistant, AI Digest, AI insight narratives, AI knowledge research, capsule calculator, personalized active-effects curves and learned timing models. AI still requires the user’s OpenRouter key and consent; Premium does not sell hosted credits.

Taper, cyclic dosing, behaviour signals, and trip packing stay free because they support tracking and refill safety. Copy on every tier remains descriptive of records the user keeps.

## Web unlock

A purchaser receives a licence string `MTX1.<payload>.<signature>`:

- Payload (JSON, then base64url): `{ "v": 1, "sku": "premium", "iat": <unix>, "id": "<uuid>" }`
- Signature: **Ed25519** over the exact payload bytes
- The app embeds only the **public** key, verifies in the browser (Web Crypto), stores the key in IndexedDB, and re-verifies offline on each check

No Meditrax server sits in the health-data path. Verification never calls the network.

**Issuing later (not in this PR):** keep the production private key off GitHub (host secret or offline machine). Options: (1) Stripe Payment Link; a tiny serverless function receives the paid webhook and emails a signed key; (2) manual issuance for testers. Stripe sees payment identity only. The PWA never talks to Stripe or the signer. This PR ships a **DEV/test** key pair only; the test private key lives in unit tests and must never sign production licences.

Prices live in `frontend/src/config/premium.js` (`testMinCad` 29, `testMaxCad` 49, display `listPriceCad` 39). The paywall is behind `REACT_APP_PREMIUM_ENABLED` (off unless `"true"`). Flag off: the app behaves as today, nothing locked, no unlock UI.

## Mobile path

Wrap the same React app with **Capacitor**. Sell a one-time non-consumable via App Store / Google Play, using RevenueCat or native purchase plugins, plus restore purchases.

Store rules: Apple **3.1.1** requires in-app purchase to unlock features and forbids licence keys, QR codes, and similar mechanisms. Google Play Payments requires Play Billing for digital unlocks and forbids steering users to other payment methods. Store builds must hide the web key field and any Stripe/web checkout link. Apple **3.1.3(b)** may honour a web purchase only if the same item is also sold as IAP. Keep a separate store entitlement check; do not reuse the web-key screen inside store apps.

## Recommendation, refunds, privacy, open questions

**Recommendation:** ship this flagged web verifier now with the flag **off**. When ready to charge, start at **CA$39** one-time (inside the CA$29–CA$49 test band), issue Ed25519 keys after payment, and leave safety/core free. Add Capacitor + IAP only when store listings are actually planned. Do not turn the flag on in GitHub Pages until issuance and a support contact exist.

**Refunds:** mobile refunds follow Apple/Google. Web: 14-day refund on request to the support contact; the buyer stops using the key. Fully offline keys cannot be revoked without a later denylist (which would add a network check). Accept limited leakage for v1.

**Privacy:** licence verification is local. The stored key is not health data. A future checkout processor sees payment details, not medications or logs. Default health backups need not carry the licence; the buyer can paste the key again. No analytics.

**Open questions:** final price in the test band; whether AI should be Premium given users already pay OpenRouter; one key per person vs per device; include the licence in backups or not; production key ceremony; stay PWA-only vs Capacitor timing; support email (still a placeholder on the legal PR).
