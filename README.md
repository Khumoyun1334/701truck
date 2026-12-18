# 701 TRUCK — Telegram Mini App (frontend MVP)

Premium black-and-red ordering app for **701 TRUCK — Coffee & Fast Food**, built as a Telegram Mini App.

- **Orders go to Telegram.** Inside Telegram, orders are sent by a small Vercel Function (`api/orders.ts`) to the admin bot. Statuses are kept in Upstash Redis.
- **Delivery.** Customers pick the delivery point on a map; a courier brings the order.
- **Cash only.** Payment is made in cash to the courier on delivery.
- **Real menu.** Fast food and Coffee items and prices come from the official 701 TRUCK menu. Coffee has two sizes (Katta / Kichkina).
- **Demo orders in a normal browser.** Outside Telegram the app uses demo orders, which are saved in `localStorage` and **not sent to the restaurant**. The UI labels them "Demo".

## Features

| Area | What's included |
| --- | --- |
| 3D | Procedural black 701 TRUCK step-van (React Three Fiber + Drei): branded livery, red glowing headlights with light beams, spinning wheels, serving hatch with awning, illuminated roof sign, contact shadows, studio reflections and floating particles |
| Intro | Black screen → headlights flicker on → truck drives in → logo → homepage. Plays once per session and can be skipped |
| Home | Header (logo, greeting, cart counter), 3D hero, popular products, menu categories, special offers, "Nima uchun 701 TRUCK?", restaurant info |
| Menu | 6 categories (Nonkabob, Lavash, Shaurma va Haggi, Burger, Hot Dog, Coffee), sticky search, animated category pills with counts, URL-synced filter (`#/menu?category=coffee`) |
| Product | Large photo with 3D tilt, description, portion, demo price, quantity stepper, add to cart, related items |
| Cart | Add/remove, +/- quantity, order note, subtotal/total, empty state, animated counters, persisted in `localStorage` |
| Checkout | Name, Uzbek phone mask (`+998 XX XXX XX XX`), delivery time slots built from opening hours, required map location + address details, cash-only payment, order summary, validation |
| Orders | Demo confirmation animation, order history with details and re-order |
| Profile | Local demo profile (pre-filled from Telegram when opened in Telegram), previous orders, about, contacts |
| Admin preview | Read-only view of the menu data (`#/admin`, linked from Profile) |
| Telegram | SDK init, dark header/background colors, viewport + safe-area CSS variables, native BackButton, MainButton, haptics, native confirm dialogs |

## Tech stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · React Router (hash routing) · Zustand · Framer Motion · Three.js · React Three Fiber · Drei · Lucide React · Telegram WebApp SDK.

## Install and run

Requires **Node.js 20+**.

```powershell
npm install
npm run dev
```

Open http://localhost:5173. Outside Telegram the app runs in **browser preview mode**: Telegram-only features are skipped, and in-page buttons replace the native Telegram buttons.

Other scripts:

```powershell
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ locally
npm run typecheck
npm run test:api   # tests the order flow with fake tokens
```

Environment variables are listed in `.env.example`. The server ones are set in Vercel, not in a file.

## Project structure

```
src/
  config/restaurant.ts      Restaurant name, contacts, hours, prep time, notices  ← edit
  data/products.ts          All products and DEMO prices                          ← edit
  data/categories.ts        The 6 categories, order and search keywords           ← edit
  data/images.ts            Photo URLs
  types/                    Shared TypeScript types
  services/
    orderService.ts         OrderService interface
    apiOrderService.ts      Real orders → /api/orders (inside Telegram)
    demoOrderService.ts     Demo orders (normal browser)
    orderHistory.ts         Order history in localStorage
    index.ts                Picks the active implementation
api/                        Vercel Functions (see "Orders: customer bot + admin bot")
  store/                    Zustand stores: cart, orders, profile, ui
  lib/                      telegram.ts, format.ts, pickup.ts, webgl.ts
  hooks/                    Telegram BackButton/MainButton, reduced motion, in-view
  components/
    three/                  TruckModel, TruckStage, HeroTruckScene, IntroTruckScene, StaticTruck fallback
    intro/                  Opening sequence overlay
    layout/                 BottomNav, transitions, Telegram router bridge
    product/                Cards, tilt, category tabs, add-to-cart
    order/, ui/, brand/     Shared components and the Logo
  pages/                    One file per screen
```

## Editing the menu

- **Products:** edit `src/data/products.ts`. Each product has `name`, `description`, `longDescription`, `price` (UZS) or `variants`, `image`, optional `portion`, `tags`, `priceIsDemo` and `available`.
  - **Sizes:** `variants: sizes(22000, 16000)` gives Katta / Kichkina. Customers pick a size on the product page, and each size is its own cart line.
  - `priceIsDemo: true` shows a "Demo" badge. Items from the real menu use `false`.
  - Add the `'popular'` tag to show a product in **Mashhur mahsulotlar**.
  - Set `available: false` to hide its add button. Saved carts drop it automatically.
- **Combos ("Maxsus takliflar"):** edit `src/data/offers.ts`. A combo's price is the sum of its items at regular menu prices, and one tap adds them all to the cart.
- **Categories:** edit `src/data/categories.ts`.
- **Prices are demo values.** The UI labels them as demo until you replace them.
- **Photos:** the current photos are free-licence Unsplash images loaded from the web. To use the restaurant's own photos, put them in `public/images/` and set `image: './images/nonkabob.jpg'`.

## Brand assets

The official logo is `public/brand/logo.png` (set via `logoUrl` in `src/config/restaurant.ts`). The current file is 150×150 px; a 512×512 px or larger version, or an SVG, will look sharper on phone screens. If the image fails to load, the app falls back to a vector wordmark. The 3D truck's livery is drawn on canvases (`src/components/three/brandTextures.ts`).

Opening hours are set to **24/7** (`hours.is24h` in `src/config/restaurant.ts`), so delivery times are offered for the next 6 hours.

**The phone, Telegram handle and address in `src/config/restaurant.ts` are still demo values.** The UI labels them "Demo ma'lumot" until `isDemoContactInfo` is set to `false`.

## 3D performance and fallbacks

- The three.js code is a separate lazy chunk, loaded only after the first paint.
- The device pixel ratio is capped, and low-power devices get lower shadow and texture resolution, fewer particles and no antialiasing.
- The hero stops rendering when scrolled off-screen.
- **No WebGL:** a static SVG truck is shown, and the intro shows only the logo.
- **`prefers-reduced-motion`:** the intro becomes a short logo fade, the truck stays still, and particles and tilt effects are off.
- If a 3D chunk fails to load or crashes, an error boundary shows the static fallback.
- No external 3D assets, HDRs or fonts are downloaded for the scene.

## Orders: customer bot + admin bot

```
Customer bot (Mini App) ──POST /api/orders──▶ Vercel Function ──▶ Admin bot chat
                                             │ 1. verify initData (CUSTOMER_BOT_TOKEN)   text order + Google Maps link
                                             │ 2. recompute prices (api/_menu.ts)         [Tayyorlanmoqda] [Bekor qilish]
                                             │ 3. save in Upstash Redis                         │
                                             └ 4. confirmation via customer bot                 │ button press
Customer "Buyurtmalar" page ◀── /api/my-orders ◀── Redis ◀── /api/admin-webhook ◀───────────────┘
                                                              + customer bot message ("tayyor!")
```

- **Two bots.** The customer bot opens the Mini App. The admin bot is a separate bot without a Mini App: it only receives orders as text messages.
- **Admin message:** items, total, delivery time, name, phone, Telegram link, note, and a Google Maps link to the delivery point the customer picked (required), plus optional address details.
- **Status buttons:** Yangi → Tayyorlanmoqda → Yetkazishga chiqdi → Yetkazildi, or Bekor qilish. Pressing one updates the message for every admin chat, saves the status, and tells the customer through the customer bot (preparing, ready, cancelled). Only chats or users listed in `ADMIN_CHAT_ID` can press them.
- **Customer side:** the Orders page fetches statuses from `/api/my-orders` (verified with initData) and refreshes every 20 seconds.
- **Security:** customer requests need a valid Telegram `initData` signature under 24 hours old. Browser prices are ignored. The admin webhook needs Telegram's secret-token header.
- **Without Redis** orders still reach the admin bot, but without status buttons.
- **The map** is Leaflet with OpenStreetMap tiles (no API key). "Mening joylashuvim" uses Telegram's LocationManager, or browser geolocation.
- **`api/_menu.ts` is generated** from `src/data/products.ts` (`npm run sync-menu`, run automatically by `npm run build`).
- **Tests:** `npm run test:api` runs the whole flow with fake tokens, a mocked Telegram API and in-memory Redis.

### Files

| File | Purpose |
| --- | --- |
| `api/orders.ts` | Receives orders from the Mini App |
| `api/admin-webhook.ts` | Admin bot updates: status buttons, `/start` shows the chat id |
| `api/my-orders.ts` | Order statuses for the customer |
| `api/setup.ts` | `GET /api/setup?key=<ADMIN_WEBHOOK_SECRET>` connects the admin bot webhook |
| `api/_lib.ts`, `_store.ts`, `_redis.ts`, `_telegram.ts` | Shared helpers (not endpoints) |

### Setup

1. Create the admin bot in @BotFather (`/newbot`). No Mini App is needed for it.
2. Vercel → **Storage** → **Upstash for Redis** → create and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Vercel → **Settings → Environment Variables**: `CUSTOMER_BOT_TOKEN`, `ADMIN_BOT_TOKEN`, `ADMIN_WEBHOOK_SECRET` (any long random string). Redeploy.
4. Open `https://<your-domain>/api/setup?key=<ADMIN_WEBHOOK_SECRET>`. It connects the admin bot.
5. Send `/start` to the admin bot. It replies with your chat id. For a staff group, add the bot to the group and send `/id` there.
6. Add `ADMIN_CHAT_ID` with that id (several can be comma-separated) and redeploy.

## Deployment

The build is fully static. It uses hash routing and relative asset paths, so it works on any static host with no rewrite rules. Telegram requires **HTTPS**.

```powershell
npm run build
```

Then upload `dist/` to any of these:

- **Vercel / Netlify / Cloudflare Pages:** build command `npm run build`, output directory `dist`.
- **GitHub Pages:** publish the `dist` folder. Sub-paths work as-is.
- **Your own server:** serve `dist/` over HTTPS with nginx or Caddy.

## Configuring the Telegram bot (later)

1. In Telegram, open **@BotFather** → `/newbot` (or pick an existing bot).
2. `/mybots` → your bot → **Bot Settings → Configure Mini App → Enable Mini App**, and enter your HTTPS URL (for example `https://701truck.example.com/`).
3. Optional: **Bot Settings → Menu Button** → set the same URL with the text `Menyu` so customers can open the app from the chat.
4. Optional: `/newapp` creates a direct link such as `t.me/<bot>/<app>`.
5. To test changes before deploying, expose `npm run dev` through an HTTPS tunnel (for example `cloudflared tunnel --url http://localhost:5173`) and put the tunnel URL in BotFather temporarily.

The bot itself (commands, order notifications to staff) and a real order API are outside this frontend's scope.

## Local storage keys

| Key | Content |
| --- | --- |
| `701truck:cart` | Cart lines and order note |
| `701truck:profile` | Demo profile (name, phone) |
| `701truck:orders` | Order history on this device (last 50, real and demo) |
| `701truck:intro-seen` (session) | Whether the intro has played this session |
