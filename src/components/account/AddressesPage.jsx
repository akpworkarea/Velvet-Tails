// Saved addresses (/account/addresses); preserves API calls, address limit, and AddressForm sharing with Checkout.
import React, { useEffect, useState } from 'react';
import { Plus, MapPin } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import AddressForm from './AddressForm';
import AddressCard from './AddressCard';
import StickerCard from '@/components/store/ui/StickerCard';
import Button from '@/components/store/ui/Button';
import InlineAlert from '@/components/store/ui/InlineAlert';
import EmptyCard from '@/components/store/ui/EmptyCard';
import Skeleton from '@/components/store/ui/Skeleton';
import { toast } from '@/utils/toast';

export default function AddressesPage() {
  usePageTitle('My addresses');
  const [list, setList] = useState(null);
  const [max, setMax] = useState(10);
  const [editing, setEditing] = useState(null); // null | 'new' | address
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/account/addresses')
      .then(({ data }) => {
        setList(data.addresses);
        setMax(data.max || 10);
      })
      .catch((e) => {
        setList([]);
        setError(errMsg(e));
      });
  }, []);

  const save = async (payload) => {
    const { data } =
      editing === 'new'
        ? await api.post('/account/addresses', payload)
        : await api.put(`/account/addresses/${editing._id}`, payload);
    setList(data.addresses);
    setEditing(null);
    toast.success('Address saved');
  };

  const act = async (fn) => {
    try {
      const { data } = await fn();
      setList(data.addresses);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display font-semibold text-[26px] md:text-[30px] leading-tight text-velvet-plum">
          Address book
        </h2>
        {!editing && list.length < max && (
          <Button
            type="button"
            size="sm"
            onClick={() => setEditing('new')}
            className="min-h-[44px] shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add address</span>
          </Button>
        )}
      </div>

      {error && (
        <InlineAlert tone="error" role="alert">
          {error}
        </InlineAlert>
      )}

      {editing && (
        <StickerCard fill="white" shadow="md" className="p-5 md:p-7 space-y-5">
          <h3 className="font-display font-semibold text-[22px] text-velvet-plum">
            {editing === 'new' ? 'New address' : 'Edit address'}
          </h3>
          <AddressForm
            initial={editing === 'new' ? null : editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </StickerCard>
      )}

      {list.length === 0 && !editing ? (
        <EmptyCard
          icon={MapPin}
          title="No saved addresses yet"
          text="No saved addresses yet. Add one for faster checkout."
        />
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {list.map((a) => (
            <AddressCard
              key={a._id}
              address={a}
              onEdit={setEditing}
              onSetDefault={(id) => act(() => api.post(`/account/addresses/${id}/default`))}
              onDelete={(id) =>
                window.confirm('Delete this address?') &&
                act(() => api.delete(`/account/addresses/${id}`))
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}
