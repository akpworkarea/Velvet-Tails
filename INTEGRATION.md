# Velvet Tails – API integration notes

Built against `VELVET_TAILS_FRONTEND_GUIDE.md`. Set `VITE_API_URL` (see `.env.example`), `npm run dev`.

## What changed, by guide phase
| Phase | Where |
|---|---|
| 0 Foundation | `services/api.js` (in-memory token, single-flight refresh, 429 plain-text handling, blob/PDF helper), `features/authSlice.js` (boot sequence, session flag), `utils/guestStore.js`, `utils/toast.js` |
| 1 Auth | `auth/` – Login (+forgot link), Register, **VerifyEmail (token in query, auto-login)**, **ForgotPassword**, **ResetPassword** |
| 2 Shell | `store/layout/` – MegaMenu / MobileDrawer / Header from `/catalog/menu` + collections + `menu_promo`; AnnouncementBar from banners; SearchOverlay with `/search/suggest` + popular |
| 3 Home | `store/home/HomePage.jsx` ← `/content/home` |
| 4 Listing | `hooks/useProductListing.js`, `utils/catalogParams.js`, `catalog/CatalogListing.jsx` (server-driven filters/facets/sort/pagination, URL = API params). Used by Shop, Animal, Category, Collection, Search |
| 4b Pages | `landing/PetLandingPage` (any animal), `collection/CategoryPage` (`/:pet/:category`), `collection/ApiCollectionPage` (`/collections/:slug`), `collection/CollectionPage` (editorial Cat Accessories, now live data) |
| 5 PDP | `store/pdp/*` – variants, engraving, waitlist, shipping countdown, reviews (list/eligibility/write/edit) |
| 6 Cart | `features/cartSlice.js` – server cart when logged in, localStorage guest cart, merge on login; `store/cart/*` |
| 7 Wishlist | `features/wishlistSlice.js` (optimistic, guest ids, merge) |
| 8 Checkout | `checkout/Checkout.jsx` – address book, `/orders/quote`, `/orders {fromCart,addressId}` → PayU; payment success/failure fixed |
| 9 Account | `account/*` – profile, change password, addresses, wishlist, my reviews, back-in-stock alerts; orders moved under `/account/orders` |
| 9b Support | `support/*` – Contact (honeypot), Track order, Waitlist unsubscribe |
| 10 Admin | `admin/AdminShell` (sidebar + live badge counters) + Dashboard, Products (+ variants manager, image upload), Inventory (bulk), Animals & categories, Collections, Banners, Settings, Reviews, Contact, Waitlist |

## Money
Responses are paise everywhere → `formatPrice()`. Admin **requests** are rupees → `paiseToRupees()` / `rupeesToNumber()` at the form boundary.

## Removed (dead / replaced)
Old `ProductsTable`, `ProductForm`, `components/products/*`, `components/cart/Cart`, legacy `layout/Navbar|Footer`, `store/layout/AdminLayout`, `utils/catalog`, `hooks/useCatalog`, `features/productsSlice`, `config/catalog.config`.

## Verify
`npm run lint` · `npm run build` · `npm run test:smoke` (renders the real app in jsdom against a mock API shaped like the guide: 13 storefront routes, guest cart, logged-in cart/checkout/account, admin guard, all admin pages incl. ship/refund error paths, mega-menu hover).

## Follow-up fixes
- **Shop mega menu** closed while the pointer travelled to it: the close timer started when leaving "Shop" and the panel never cancelled it. Button and panel now share one timer (250 ms grace), the button opens on keyboard focus (`aria-expanded`), Esc closes. Covered by `smoke/megamenu.smoke.test.jsx` (fails on the old behaviour).
- **Legacy admin pages** (Orders, Order details, Refunds, Returns, Discounts, Discount form, Tax) moved from Tailwind grey/blue to the Velvet tokens, brand headings and bordered cards. Status colours (red/green/amber) were kept on purpose.
- **Bugs found while auditing them**
  - Status pills used dynamic classes (`bg-${color}-100`) that Tailwind never generates → "confirmed", "processing", "refunded" and fallback pills were unstyled. Now static (`admin/ui/orderStyles.js`).
  - The order status dropdown offered every status; it now offers only the transitions the API allows (confirmed → processing/cancelled, shipped → delivered). `pending`/`processing` show an explanation (PayU / use Ship).
  - Ship, status and refund/return failures were only `console.error`'d, and the server's `details` (Shiprocket / PayU reason) was dropped. They now show as toasts with the reason (`errDetail` in `services/api.js`); browser `alert()`s replaced.
  - Money in these pages now uses `formatPrice`; admin invoice download uses the shared PDF helper.

## Known gaps / not verified against a live backend
- Smoke tests use fixtures written from the guide, not your real server. Expect to adjust if a real response differs.
- No admin product-list endpoint exists in the API: inactive products are hidden from the Products table (an "open by ID" box is provided). This needs a backend change to fully fix.
- Orders list/detail still use the existing `ordersSlice` endpoints; the guide has no `GET /orders/:id`, so detail uses `/orders/:id/track`.
