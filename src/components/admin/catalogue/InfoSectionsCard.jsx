// Repeatable accordion info sections card for AdminProductForm; props: { sections, onAdd, onChangeField, onRemoveSection }.
import React from 'react';
import { Plus } from 'lucide-react';
import Btn from '../ui/Btn';
import FormSection from '../ui/FormSection';
import RepeatRow from '../ui/RepeatRow';
import { inputCls } from '../ui/helpers';

export default function InfoSectionsCard({
  sections,
  onAdd,
  onChangeField,
  onRemoveSection,
}) {
  return (
    <FormSection
      title="Info sections"
      meta="(accordions, max 10)"
      right={
        sections.length < 10 && (
          <Btn variant="outline" size="sm" onClick={onAdd}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add
          </Btn>
        )
      }
      bodyClassName="space-y-3"
    >
      {sections.length === 0 ? (
        <p className="text-xs text-velvet-muted">
          No info accordions yet. Add care, sizing or materials sections.
        </p>
      ) : (
        sections.map((s, i) => (
          <div
            key={i}
            className="space-y-2.5 p-3.5 rounded-console-md border border-velvet-line bg-velvet-lavender/20"
          >
            <RepeatRow
              onRemove={() => onRemoveSection(i)}
              removeLabel="Remove section"
            >
              <input
                className={inputCls}
                placeholder="Title (e.g. Materials)"
                aria-label={`Section ${i + 1} title`}
                value={s.title}
                onChange={(e) => onChangeField(i, 'title', e.target.value)}
              />
            </RepeatRow>
            <textarea
              className={inputCls}
              rows={3}
              maxLength={4000}
              placeholder="Body"
              aria-label={`Section ${i + 1} body`}
              value={s.body}
              onChange={(e) => onChangeField(i, 'body', e.target.value)}
            />
          </div>
        ))
      )}
    </FormSection>
  );
}
