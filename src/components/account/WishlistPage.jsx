import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { fetchWishlistItems } from '@/features/wishlistSlice';
import usePageTitle from '@/hooks/usePageTitle';
import ProductCard from '@/components/store/catalog/ProductCard';
import ProductSkeleton from '@/components/store/catalog/ProductSkeleton';

export default function WishlistPage() {
  usePageTitle('My wishlist');
  const dispatch = useDispatch();
  const { items, itemsLoaded, loading, error } = useSelector((s) => s.wishlist);
  useEffect(() => { dispatch(fetchWishlistItems()); }, [dispatch]);

  return (
    <div className="space-y-6">
      <div><h2 className="font-display font-bold text-xl">Wishlist</h2><p className="text-xs text-velvet-muted">{items.length} saved piece{items.length === 1 ? '' : 's'}</p></div>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      {!itemsLoaded && loading ? <ProductSkeleton count={4} /> : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-velvet-line shadow-card space-y-3">
          <Heart className="w-9 h-9 mx-auto text-velvet-purple" />
          <p className="text-sm text-velvet-muted">Tap the heart on any product to save it here.</p>
          <Link to="/shop" className="inline-block px-6 py-3 rounded-lg bg-velvet-purple text-white text-xs font-bold uppercase tracking-wider">Browse the collection</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </div>
  );
}
