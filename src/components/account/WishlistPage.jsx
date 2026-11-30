// Signed-in wishlist (/account/wishlist); preserves fetchWishlistItems, ProductSkeleton count 4, and empty link.
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { fetchWishlistItems } from '@/features/wishlistSlice';
import usePageTitle from '@/hooks/usePageTitle';
import ProductCard from '@/components/store/catalog/ProductCard';
import ProductSkeleton from '@/components/store/catalog/ProductSkeleton';
import InlineAlert from '@/components/store/ui/InlineAlert';
import EmptyCard from '@/components/store/ui/EmptyCard';
import Button from '@/components/store/ui/Button';

export default function WishlistPage() {
  usePageTitle('My wishlist');
  const dispatch = useDispatch();
  const { items, itemsLoaded, loading, error } = useSelector((s) => s.wishlist);
  useEffect(() => {
    dispatch(fetchWishlistItems());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-semibold text-[26px] md:text-[30px] leading-tight text-velvet-plum">
          Wishlist
        </h2>
        <p className="text-sm text-velvet-muted mt-0.5">
          {items.length} saved piece{items.length === 1 ? '' : 's'}
        </p>
      </div>

      {error && (
        <InlineAlert tone="error" role="alert">
          {error}
        </InlineAlert>
      )}

      {!itemsLoaded && loading ? (
        <ProductSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyCard
          icon={Heart}
          title="Your wishlist is empty"
          text="Tap the heart on any product to save it here."
          action={
            <Link to="/shop" className="inline-block">
              <Button>Browse the collection</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-[18px] md:gap-6">
          {items.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
