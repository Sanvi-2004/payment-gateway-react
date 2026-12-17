# PayFlow — React Payment Gateway Assignment

A modular, accessible Payment Gateway UI built with **React**, **TypeScript**, **Vite**, and **Zustand** — without any third-party payment SDKs.

## Features Implemented

- **Real-time validated payment form:** Cardholder name, card number (auto-spaced every 4 digits), expiry (`MM/YY`, rejecting past dates), CVV (3 digits, or 4 for Amex), and amount with `INR`/`USD` currency selector. Submit stays disabled until every field is valid.
- **Card network detection & live preview:** Automatically detects Visa, Mastercard, and Amex from BIN prefixes, displays a badge, and updates a live card-style preview as you type.
- **Full payment lifecycle:** `idle` → `processing` (~2s) → `success` / `failed` / `timeout`, each with its own screen and focus management.
- **Mock gateway with `AbortSignal`:** `src/services/mockGateway.ts` simulates ~60% success (2s), ~25% decline with reason (2s), and ~15% delayed response (8s). The client cancels requests after **6 seconds** via `AbortController`.
- **Idempotency & retry cap:** Uses `crypto.randomUUID()` before the first attempt and reuses the same transaction ID across retries (max **3 attempts** per transaction) so transaction history never creates duplicates.
- **Persistent transaction history:** Saved in `localStorage` via Zustand `persist`. Click any row to open an accessible detail modal (`Escape` or backdrop click closes).
- **Accessibility & responsiveness:** Works cleanly at `375px` mobile and `1280px` desktop widths, uses visible `<label>` elements, links errors via `aria-describedby`, and moves focus to the status heading on lifecycle transitions.

## Why Zustand?

For a focused payment flow with a small shared state surface (lifecycle status, active transaction metadata, attempt count, and persisted history), **Zustand** gives clean, minimal boilerplate and built-in `persist` middleware without requiring Redux Toolkit slices, action creators, or `<Provider>` wrappers. Form field values remain local in `useState` inside `PaymentForm`.

## Folder Structure

```text
src/
├── components/
│   ├── CardInput.tsx          # Accessible input with aria-describedby error binding
│   ├── CardPreview.tsx        # Live card preview + network styling
│   ├── PaymentForm.tsx        # Form state + real-time validation wiring
│   ├── StatusScreen.tsx       # Distinct Processing/Success/Failed/Timeout views
│   ├── TransactionHistory.tsx # Persisted transaction list
│   └── TransactionModal.tsx   # Accessible transaction detail dialog
├── hooks/
│   └── usePaymentFlow.ts      # Orchestrates idempotency, AbortController timeout, retries
├── services/
│   └── mockGateway.ts         # Simulated gateway with AbortSignal support
├── store/
│   └── usePaymentStore.ts     # Zustand store + localStorage persistence
├── types/
│   └── payment.ts             # Strict TypeScript interfaces & unions (no `any`)
├── utils/
│   ├── card.ts                # Formatting, BIN detection, Luhn check
│   ├── format.ts              # Currency & timestamp formatting
│   └── validation.ts          # Per-field & whole-form validation rules
├── App.tsx
├── index.css
└── main.tsx
```

## Setup & Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Assumptions Made

- **Test card numbers:** Valid Luhn-passing card numbers are required (e.g., Visa `4242 4242 4242 4242`, Amex `3782 8224 6310 005`).
- **Card spacing:** Numbers auto-format every 4 digits as specified in the assignment prompt (max 15 digits for Amex, 16 for Visa/Mastercard).
- **CVV security:** CVV is kept only in memory for the simulated request and is never persisted to `localStorage`.
- **Browser reload:** Transaction history persists across refreshes, while the active checkout state resets to `idle` to avoid getting stuck in `processing`.

## Suggested Git Commit Milestones

1. `chore: scaffold Vite React TypeScript project with Zustand`
2. `feat: add payment types, card formatting, and validation utils`
3. `feat: build live card preview and real-time validated payment form`
4. `feat: implement mock gateway with AbortSignal and 6s timeout handling`
5. `feat: add Zustand store, idempotent retry flow, and status screens`
6. `feat: add localStorage transaction history and detail modal`
7. `docs: add README with architecture, assumptions, and deploy guide`

## Deployment

Push to a public GitHub repository and deploy via **Vercel** or **Netlify**:
- **Build command:** `npm run build`
- **Output directory:** `dist`
