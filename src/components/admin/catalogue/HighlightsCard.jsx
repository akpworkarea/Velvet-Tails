// Repeatable product highlights card for AdminProductForm; props: { highlights, onAdd, onChangeItem, onRemoveItem }.
import React from 'react';
import { Plus } from 'lucide-react';
import Btn from '../ui/Btn';
import FormSection from '../ui/FormSection';
import RepeatRow from '../ui/RepeatRow';
import { inputCls } from '../ui/helpers';

export default function HighlightsCard({ highlights, onAdd, onChangeItem, onRemoveItem }) {
  return (
    <FormSection
      title="Highlights"
      meta="(max 8)"
      right={
        highlights.length < 8 && (
          <Btn variant="outline" size="sm" onClick={onAdd}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add
          </Btn>
        )
      }
      bodyClassName="space-y-2.5"
    >
      {highlights.length === 0 ? (
        <p className="text-xs text-velvet-muted">
          No highlights yet. Add up to 8 short product highlights.
        </p>
      ) : (
        highlights.map((h, i) => (
          <RepeatRow
            key={i}
            onRemove={() => onRemoveItem(i)}
            removeLabel="Remove highlight"
          >
            <input
              className={inputCls}
              maxLength={80}
              placeholder="Free engraving"
              aria-label={`Highlight ${i + 1}`}
              value={h.label}
              onChange={(e) => onChangeItem(i, e.target.value)}
            />
          </RepeatRow>
        ))
      )}
    </FormSection>
  );
}
