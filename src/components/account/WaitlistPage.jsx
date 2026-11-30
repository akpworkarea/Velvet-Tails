// Back-in-stock alerts (/account/waitlist); preserves removal, inStockNow product link, and unavailable fallback.
import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import { toast } from '@/utils/toast';
import Skeleton from '@/components/store/ui/Skeleton';
import EmptyCard from '@/components/store/ui/EmptyCard';
import WaitlistRow from './WaitlistRow';

export default function WaitlistPage() {
  usePageTitle('Back in stock');
  const [list, setList] = useState(null);

  useEffect(() => {
    api
      .get('/waitlist')
      .then(({ data }) => setList(data.items))
      .catch((e) => {
        setList([]);
        toast.error(errMsg(e));
      });
  }, []);

  const remove = async (id) => {
    try {
      await api.delete(`/waitlist/${id}`);
      setList((l) => l.filter((i) => i.id !== id));
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (!list) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 rounded-card" />
        <Skeleton className="h-28 rounded-card" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-semibold text-[26px] md:text-[30px] leading-tight text-velvet-plum">
          Back-in-stock alerts
        </h2>
        <p className="text-sm text-velvet-muted mt-0.5">
          We’ll email you the moment these are available again.
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyCard
          icon={Bell}
          title="No alerts yet"
          text="No alerts yet. Use “Notify me” on a sold-out product."
        />
      ) : (
        <ul className="space-y-3">
          {list.map((i) => (
            <WaitlistRow key={i.id} item={i} onRemove={remove} />
          ))}
        </ul>
      )}
    </div>
  );
}
