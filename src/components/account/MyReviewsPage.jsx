// Customer reviews list (/account/reviews); preserves STATUS map keys, confirm on delete, and product #reviews Edit link.
import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import Skeleton from '@/components/store/ui/Skeleton';
import InlineAlert from '@/components/store/ui/InlineAlert';
import EmptyCard from '@/components/store/ui/EmptyCard';
import ReviewRow from './ReviewRow';

const STATUS = {
  approved: ['Published', 'bg-velvet-plum text-white border-solid border-velvet-plum', '✓'],
  pending: ['Awaiting approval', 'bg-white text-velvet-plum border-dashed border-velvet-plum', '…'],
  rejected: ['Not published', 'bg-white text-velvet-plum border-solid border-velvet-plum', '✕'],
};

export default function MyReviewsPage() {
  usePageTitle('My reviews');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/reviews/mine')
      .then(({ data }) => setList(data.reviews))
      .catch((e) => {
        setList([]);
        setError(errMsg(e));
      });
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setList((l) => l.filter((r) => r.id !== id));
      toast.success('Review deleted');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (!list) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 rounded-card" />
        <Skeleton className="h-36 rounded-card" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-display font-semibold text-[26px] md:text-[30px] leading-tight text-velvet-plum">
        My reviews
      </h2>

      {error && (
        <InlineAlert tone="error" role="alert">
          {error}
        </InlineAlert>
      )}

      {list.length === 0 ? (
        <EmptyCard
          icon={Star}
          title="No reviews yet"
          text="You haven’t reviewed anything yet. Reviews can be written from a product page once your order is delivered."
        />
      ) : (
        <ul className="space-y-4">
          {list.map((r) => (
            <ReviewRow
              key={r.id}
              review={r}
              statusInfo={STATUS[r.status] || STATUS.pending}
              onDelete={remove}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
