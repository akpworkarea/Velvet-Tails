// Write or edit customer review sticker form with accessible 44px star radiogroup; props: { slug, existing, onDone, onCancel }.
import React, { useState } from 'react';
import { Star } from 'lucide-react';
import api, { errMsg } from '@/services/api';
import StickerCard from '../../ui/StickerCard';
import Button from '../../ui/Button';
import InlineAlert from '../../ui/InlineAlert';
import { cn } from '@/utils/cn';
import { recipes } from '@/theme/recipes';

export default function ReviewForm({ slug, existing, onDone, onCancel }) {
  const [f, setF] = useState({
    rating: existing?.rating || 0,
    title: existing?.title || '',
    body: existing?.body || '',
    petName: existing?.petName || '',
    petBreed: existing?.petBreed || '',
  });
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.rating) return setState({ busy: false, error: 'Please choose a star rating.' });
    if (f.body.trim().length < 10)
      return setState({ busy: false, error: 'Please write at least 10 characters.' });
    setState({ busy: true, error: '' });
    try {
      const payload = {
        rating: f.rating,
        body: f.body.trim(),
        title: f.title.trim(),
        petName: f.petName.trim(),
        petBreed: f.petBreed.trim(),
      };
      const { data } = existing
        ? await api.put(`/reviews/${existing.id}`, payload)
        : await api.post(`/products/${slug}/reviews`, payload);
      onDone(
        data.message ||
          (data.status === 'pending'
            ? 'Thank you! Your review will appear once it has been approved.'
            : 'Thank you for your review!')
      );
    } catch (err) {
      setState({ busy: false, error: errMsg(err) });
    }
  };

  const pillInput = cn(
    'w-full h-12 px-4 text-base rounded-full bg-white border-3 border-velvet-plum text-velvet-ink placeholder:text-velvet-muted',
    recipes.focusRing
  );

  return (
    <StickerCard as="form" onSubmit={submit} fill="white" shadow="md" className="p-5 sm:p-6 space-y-4">
      <h4 className="font-display font-bold text-xl text-velvet-plum">
        {existing ? 'Edit your review' : 'Write a review'}
      </h4>

      <div role="radiogroup" aria-label="Rating" className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={f.rating === i}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            onClick={() => setF((p) => ({ ...p, rating: i }))}
            className={cn(
              'w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-velvet-lavender transition-colors',
              recipes.focusRing
            )}
          >
            <Star
              className={cn(
                'w-7 h-7',
                i <= f.rating
                  ? 'text-velvet-gold-ink fill-velvet-golden'
                  : 'text-velvet-lavender-deep fill-velvet-lavender-deep'
              )}
            />
          </button>
        ))}
      </div>

      <input
        className={pillInput}
        placeholder="Headline (optional)"
        maxLength={100}
        value={f.title}
        onChange={set('title')}
      />

      <textarea
        className={cn(
          'w-full p-4 text-base rounded-3xl bg-white border-3 border-velvet-plum text-velvet-ink placeholder:text-velvet-muted',
          recipes.focusRing
        )}
        rows={4}
        placeholder="Tell other pet parents what you think (min 10 characters)"
        maxLength={2000}
        value={f.body}
        onChange={set('body')}
        required
      />

      <div className="grid sm:grid-cols-2 gap-3">
        <input
          className={pillInput}
          placeholder="Pet’s name (optional)"
          maxLength={40}
          value={f.petName}
          onChange={set('petName')}
        />
        <input
          className={pillInput}
          placeholder="Breed (optional)"
          maxLength={60}
          value={f.petBreed}
          onChange={set('petBreed')}
        />
      </div>

      <InlineAlert tone="error">{state.error}</InlineAlert>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" size="md" disabled={state.busy}>
          {state.busy ? 'Saving…' : existing ? 'Save changes' : 'Submit review'}
        </Button>
        <Button type="button" variant="outline" size="md" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </StickerCard>
  );
}
