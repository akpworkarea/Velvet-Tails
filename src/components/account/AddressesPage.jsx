import React, { useEffect, useState } from 'react';
import { Plus, MapPin, Pencil, Trash2, Star } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import usePageTitle from '@/hooks/usePageTitle';
import AddressForm from './AddressForm';
import Skeleton from '@/components/store/ui/Skeleton';
import { toast } from '@/utils/toast';

export default function AddressesPage() {
  usePageTitle('My addresses');
  const [list, setList] = useState(null);
  const [max, setMax] = useState(10);
  const [editing, setEditing] = useState(null); // null | 'new' | address
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/account/addresses').then(({ data }) => { setList(data.addresses); setMax(data.max || 10); }).catch((e) => { setList([]); setError(errMsg(e)); });
  }, []);

  const save = async (payload) => {
    const { data } = editing === 'new' ? await api.post('/account/addresses', payload) : await api.put(`/account/addresses/${editing._id}`, payload);
    setList(data.addresses); setEditing(null);
    toast.success('Address saved');
  };
  const act = async (fn) => { try { const { data } = await fn(); setList(data.addresses); } catch (e) { toast.error(errMsg(e)); } };

  if (!list) return <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display font-bold text-xl">Address book</h2>
        {!editing && list.length < max && <button type="button" onClick={() => setEditing('new')} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-velvet-purple text-white text-xs font-bold uppercase tracking-wider"><Plus className="w-4 h-4" />Add address</button>}
      </div>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

      {editing && (
        <div className="bg-white border border-velvet-line rounded-3xl shadow-card p-6 sm:p-8">
          <h3 className="font-display font-semibold mb-4">{editing === 'new' ? 'New address' : 'Edit address'}</h3>
          <AddressForm initial={editing === 'new' ? null : editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </div>
      )}

      {list.length === 0 && !editing ? (
        <div className="text-center py-14 bg-white rounded-3xl border border-velvet-line shadow-card space-y-2">
          <MapPin className="w-8 h-8 mx-auto text-velvet-purple" /><p className="text-sm text-velvet-muted">No saved addresses yet. Add one for faster checkout.</p>
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {list.map((a) => (
            <li key={a._id} className="bg-white border border-velvet-line rounded-2xl shadow-card p-5 text-xs space-y-1.5">
              <div className="flex items-center justify-between"><span className="font-bold uppercase tracking-wider text-[10px] text-velvet-golden-dark">{a.label}</span>{a.isDefault && <span className="px-2 py-0.5 rounded-full bg-velvet-lavender text-velvet-purple text-[10px] font-bold">Default</span>}</div>
              <p className="font-semibold text-velvet-ink text-sm">{a.name}</p>
              <p className="text-velvet-muted">{a.street}, {a.city}, {a.state} {a.pincode}</p>
              <p className="text-velvet-muted">{a.phone}</p>
              <div className="flex flex-wrap gap-3 pt-3 border-t border-velvet-line mt-3">
                <button type="button" onClick={() => setEditing(a)} className="inline-flex items-center gap-1 text-velvet-purple font-semibold hover:underline"><Pencil className="w-3 h-3" />Edit</button>
                {!a.isDefault && <button type="button" onClick={() => act(() => api.post(`/account/addresses/${a._id}/default`))} className="inline-flex items-center gap-1 text-velvet-ink hover:text-velvet-purple"><Star className="w-3 h-3" />Make default</button>}
                <button type="button" onClick={() => window.confirm('Delete this address?') && act(() => api.delete(`/account/addresses/${a._id}`))} className="inline-flex items-center gap-1 text-red-600 hover:underline ml-auto"><Trash2 className="w-3 h-3" />Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
