import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { bootstrapSession, forceLogout } from '@/features/authSlice.js';
import { catAccessories } from '@/content/collections/catAccessories.js';

import StorefrontLayout from '@/components/store/layout/StorefrontLayout.jsx';
import LoadingSpinner from '@/components/common/LoadingSpinner.jsx';

// Guards
const ProtectedRoute = lazy(() => import('@/components/auth/ProtectedRoute.jsx'));
const AdminRoute = lazy(() => import('@/components/auth/AdminRoute.jsx'));

// Storefront
const HomePage = lazy(() => import('@/components/store/home/HomePage.jsx'));
const ShopPage = lazy(() => import('@/components/store/catalog/ShopPage.jsx'));
const CollectionPage = lazy(() => import('@/components/store/collection/CollectionPage.jsx'));
const ApiCollectionPage = lazy(() => import('@/components/store/collection/ApiCollectionPage.jsx'));
const CategoryPage = lazy(() => import('@/components/store/collection/CategoryPage.jsx'));
const PetLandingPage = lazy(() => import('@/components/store/landing/PetLandingPage.jsx'));
const OurStoryPage = lazy(() => import('@/components/store/story/OurStoryPage.jsx'));
const SearchPage = lazy(() => import('@/components/store/search/SearchPage.jsx'));
const ProductDetails = lazy(() => import('@/components/store/pdp/ProductDetailsPage.jsx'));
const Cart = lazy(() => import('@/components/store/cart/CartPage.jsx'));
const Checkout = lazy(() => import('@/components/checkout/Checkout.jsx'));
const OrderHistory = lazy(() => import('@/components/orders/OrderHistory.jsx'));
const OrderDetails = lazy(() => import('@/components/orders/OrderDetails.jsx'));
const PaymentPage = lazy(() => import('@/components/payment/PaymentPage.jsx'));
const PaymentSuccess = lazy(() => import('@/components/payment/PaymentSuccess.jsx'));
const PaymentFailure = lazy(() => import('@/components/payment/PaymentFailure.jsx'));

// Auth
const Login = lazy(() => import('@/components/auth/Login.jsx'));
const Register = lazy(() => import('@/components/auth/Register.jsx'));
const VerifyEmail = lazy(() => import('@/components/auth/VerifyEmail.jsx'));
const ForgotPassword = lazy(() => import('@/components/auth/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('@/components/auth/ResetPassword.jsx'));

// Account
const AccountLayout = lazy(() => import('@/components/account/AccountLayout.jsx'));
const ProfilePage = lazy(() => import('@/components/account/ProfilePage.jsx'));
const AddressesPage = lazy(() => import('@/components/account/AddressesPage.jsx'));
const WishlistPage = lazy(() => import('@/components/account/WishlistPage.jsx'));
const MyReviewsPage = lazy(() => import('@/components/account/MyReviewsPage.jsx'));
const WaitlistPage = lazy(() => import('@/components/account/WaitlistPage.jsx'));

// Support
const ContactPage = lazy(() => import('@/components/support/ContactPage.jsx'));
const TrackOrderPage = lazy(() => import('@/components/support/TrackOrderPage.jsx'));
const WaitlistUnsubscribe = lazy(() => import('@/components/support/WaitlistUnsubscribe.jsx'));
const NewsletterAction = lazy(() => import('@/components/support/NewsletterAction.jsx'));

// Policies
const RefundPolicy = lazy(() => import('@/components/policies/RefundPolicy.jsx'));
const PolicyPages = lazy(() => import('@/components/policies/PolicyPages.jsx').then((m) => ({ default: m.PrivacyPolicy })));
const TermsConditions = lazy(() => import('@/components/policies/TermsConditions.jsx'));

// Admin
const AdminShell = lazy(() => import('@/components/admin/AdminShell.jsx'));
const AdminDashboard = lazy(() => import('@/components/admin/AdminDashboard.jsx'));
const AdminProducts = lazy(() => import('@/components/admin/AdminProducts.jsx'));
const AdminProductForm = lazy(() => import('@/components/admin/AdminProductForm.jsx'));
const AdminProductView = lazy(() => import('@/components/admin/AdminProductView.jsx'));
const AdminInventory = lazy(() => import('@/components/admin/AdminInventory.jsx'));
const AdminCatalog = lazy(() => import('@/components/admin/AdminCatalog.jsx'));
const AdminCollections = lazy(() => import('@/components/admin/AdminCollections.jsx'));
const AdminBanners = lazy(() => import('@/components/admin/AdminBanners.jsx'));
const AdminSettings = lazy(() => import('@/components/admin/AdminSettings.jsx'));
const AdminReviews = lazy(() => import('@/components/admin/AdminReviews.jsx'));
const AdminContact = lazy(() => import('@/components/admin/AdminContact.jsx'));
const AdminWaitlist = lazy(() => import('@/components/admin/AdminWaitlist.jsx'));
const AdminNewsletter = lazy(() => import('@/components/admin/AdminNewsletter.jsx'));
const BulkImportPage = lazy(() => import('@/components/admin/bulk-import/BulkImportPage.jsx'));
const BulkImportJobPage = lazy(() => import('@/components/admin/bulk-import/BulkImportJobPage.jsx'));
const DiscountsTable = lazy(() => import('@/components/admin/DiscountsTable.jsx'));
const DiscountForm = lazy(() => import('@/components/admin/DiscountForm.jsx'));
const TaxConfig = lazy(() => import('@/components/admin/TaxConfig.jsx'));
const AdminOrdersTable = lazy(() => import('@/components/admin/AdminOrdersTable.jsx'));
const AdminOrderDetails = lazy(() => import('@/components/admin/AdminOrderDetails.jsx'));
const AdminRefunds = lazy(() => import('@/components/admin/AdminRefunds.jsx'));
const AdminReturns = lazy(() => import('@/components/admin/AdminReturns.jsx'));

/** old /orders/:id links → /account/orders/:id */
const OrderRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/account/orders/${id}`} replace />;
};

/** scroll to top on navigation (but let #hash links do their own thing) */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function App() {
  const dispatch = useDispatch();

  // Boot: refresh cookie → /auth/me → cart + wishlist ids (guide §10.1)
  useEffect(() => {
    dispatch(bootstrapSession());
    // a refresh that fails mid-session (expired / revoked) logs everyone out cleanly
    const onLogout = () => dispatch(forceLogout());
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [dispatch]);

  return (
    <Router>
      <ScrollManager />
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* ============ STOREFRONT ============ */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/our-story" element={<OurStoryPage />} />
            <Route path="/collections/:slug" element={<ApiCollectionPage />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/products" element={<Navigate to="/shop" replace />} />

            {/* Legacy links */}
            <Route path="/new" element={<Navigate to="/shop?badge=new" replace />} />
            <Route path="/bestsellers" element={<Navigate to="/shop?badge=bestseller" replace />} />
            <Route path="/wishlist" element={<Navigate to="/account/wishlist" replace />} />
            <Route path="/orders" element={<Navigate to="/account/orders" replace />} />
            <Route path="/orders/:id" element={<OrderRedirect />} />
            <Route path="/cats/accessories" element={<Navigate to="/cats/cat-accessories" replace />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Support */}
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/waitlist/unsubscribe" element={<WaitlistUnsubscribe />} />
            <Route path="/newsletter/confirm" element={<NewsletterAction action="confirm" />} />
            <Route path="/newsletter/unsubscribe" element={<NewsletterAction action="unsubscribe" />} />

            {/* Policies */}
            <Route path="/return-policy" element={<RefundPolicy />} />
            <Route path="/privacy-policy" element={<PolicyPages />} />
            <Route path="/terms" element={<TermsConditions />} />

            {/* Cart, checkout, payment */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/failure" element={<PaymentFailure />} />
            <Route path="/payment/:orderId" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />

            {/* Account */}
            <Route path="/account" element={<ProtectedRoute><AccountLayout /></ProtectedRoute>}>
              <Route index element={<ProfilePage />} />
              <Route path="orders" element={<OrderHistory />} />
              <Route path="orders/:id" element={<OrderDetails />} />
              <Route path="addresses" element={<AddressesPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="reviews" element={<MyReviewsPage />} />
              <Route path="waitlist" element={<WaitlistPage />} />
            </Route>

            {/* Catalog tree – config-driven editorial page first, then the generic ones */}
            <Route path="/cats/cat-accessories" element={<CollectionPage config={catAccessories} />} />
            <Route path="/:petSlug" element={<PetLandingPage />} />
            <Route path="/:petSlug/:categorySlug" element={<CategoryPage />} />
          </Route>

          {/* ============ ADMIN ============ */}
          <Route path="/admin" element={<AdminRoute><AdminShell /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrdersTable />} />
            <Route path="orders/:id" element={<AdminOrderDetails />} />
            <Route path="refunds" element={<AdminRefunds />} />
            <Route path="returns" element={<AdminReturns />} />
            <Route path="discounts" element={<DiscountsTable />} />
            <Route path="discounts/new" element={<DiscountForm />} />
            <Route path="discounts/:id/edit" element={<DiscountForm />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/bulk-import" element={<BulkImportPage />} />
            <Route path="products/bulk-import/:jobId" element={<BulkImportJobPage />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductView />} />
            <Route path="products/:id/edit" element={<AdminProductForm />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="catalog" element={<AdminCatalog />} />
            <Route path="collections" element={<AdminCollections />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="contact" element={<AdminContact />} />
            <Route path="waitlist" element={<AdminWaitlist />} />
            <Route path="newsletter" element={<AdminNewsletter />} />
            <Route path="tax" element={<TaxConfig />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
