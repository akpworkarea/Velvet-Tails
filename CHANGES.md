# Design pass — what changed

## New
- `/cats/accessories` — full Figma page, built from reusable sections in `src/components/store/sections/`
  and a generic `collection/CollectionPage.jsx`. All copy/links live in `src/content/collections/catAccessories.js`.
  To add e.g. a Dog Accessories page: copy that file, change `scope`/copy, add one `<Route>`.
- Photos: set `img` in the content file (files in `public/collections/...`). Until then a brand placeholder shows.

## Fixed (bugs found while auditing)
- ProductCard "Add to Cart" dispatched `{productId}` but the cart reducer needs `{product}` → corrupt cart. Fixed; old corrupt carts self-heal.
- Filters: sidebar did nothing (only the last key of a loop reached the URL, price slider was fixed to ₹19–₹249,
  size/material/colour/badge/life-stage were never read back, mobile sheet rendered empty). Rebuilt as
  `FilterPanel` (shared by sidebar + sheet) with atomic `setFilters`, data-derived options and live counts.
- 10 Tailwind classes that don't exist in Tailwind 3 (`aspect-4/3`, `shadow-xs`, `animate-slideUp`, …) are now defined in `tailwind.config.js`.
- Mobile horizontal overflow (newsletter form on Cart/Shop/PDP).
- Wishlist heart was hover-only (unusable on touch) → always visible, like the Figma. Dead "Quick View" button removed.
- `/wishlist` showed the full shop → now redirects to `/shop?wishlist=1`.
- PDP: removed invented 1.35× "original price", invented "4.9 · 45 reviews / 200+ sold", and decorative colour/size pickers
  that never reached the cart (now shows the product's real colour/size). Stock-limit message is now actually displayed.
- Home: removed dead promo chevrons/dots. Prices now use Indian grouping (₹12,800.00).

## Still open (not changed)
- PDP "Loved by Pet Parents" block and its 3 reviews are hard-coded; "Cash On Delivery" badge is unverified.
- Home/Dogs/Cats still contain stock Unsplash hot-links.

## Round 2 — Login, Checkout, Orders, Payment (audited at mobile / tablet / desktop)
No Figma exists for these, so they were checked against the brand system of the Figma pages.

### Flow bugs fixed
- **Email verification was never wired into the UI.** The backend/slice support it, but Register showed nothing after sign-up
  and Login gave unverified users no way forward. Now: "Check your inbox" screen after sign-up, and a **Resend verification email**
  button (30 s cooldown) on both Register and Login.
- Login now returns the user to the page they were headed to *including its query string*.
- **PaymentSuccess claimed success before verifying, and "assumed success" after 30 s** (showing "payment confirmed" even if never verified).
  Now it says "Confirming…", only shows success when the server says `paid`, shows an honest "still confirming — don't pay again" state
  after 30 s, routes `failed` to the failure page, and stops polling once paid (it used to poll for the full 30 s).
- PaymentPage logged the PayU `key`/`hash` payload to the browser console — removed.
- Orders list showed `#0000A001` while the details page showed `#VT-1002` for the same order — both now use `orderNumber`.
- OrderDetails could briefly flash the previously viewed order; native `alert()`s replaced by inline messages.
- Checkout: server errors now scroll into view (the submit button is far from the banner on phones).

### Mobile / responsive
- All inputs are 16 px on phones (iOS Safari zooms into smaller inputs), with real label/input linkage, `autocomplete`,
  `inputMode`, digits-only phone/pincode (a pasted "+91 98765 43210" works), and show/hide password.
- Checkout: progress stepper, **collapsible order summary at the top on phones/tablets** (total visible before filling the form),
  product thumbnails in the summary. The order payload is unchanged.
- Orders: status tabs with counts, item preview line, tracking **timeline** (Placed → Confirmed → Shipped → Delivered / Cancelled).

### Brand consistency
- Shared `AuthShell` (brand panel on desktop, single card on phones), `FormField`, `StatusScreen`, `OrderStatusBadge`, `OrderTimeline`.
- Payment pages and Verify Email were grey `min-h-screen` blocks with plain sans headings → now on-brand.

### Still open
- No "forgot password" flow exists in the API/slice, so none was added.
- Checkout's "Estimated Total" can't include the discount code (the server calculates it at payment).
- Cart is cleared when the order is created (before payment); retry works via `/payment/:orderId`, but the cart is not restored.
