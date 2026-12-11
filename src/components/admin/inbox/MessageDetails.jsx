// Expanded contact message details panel with full body, metadata, internal note field, and responsive action row; props: { id, message, note, onNoteChange, onSaveNote, onResolve, onReopen, onDelete }.
import React from 'react';
import { Mail, Trash2 } from 'lucide-react';
import Btn from '../ui/Btn';
import Field from '../ui/Field';
import { inputCls } from '../ui/helpers';

export default function MessageDetails({
  id,
  message,
  note,
  onNoteChange,
  onSaveNote,
  onResolve,
  onReopen,
  onDelete,
}) {
  return (
    <div id={id} className="p-4 space-y-3 border-t border-velvet-line bg-velvet-lavender/20">
      <p className="text-sm text-velvet-ink whitespace-pre-line leading-relaxed">
        {message.message}
      </p>

      <p className="text-xs text-velvet-muted">
        Ref {message.reference} · {message.email}
        {message.phone ? ` · ${message.phone}` : ''}
      </p>

      <Field label="Internal note">
        <textarea
          className={inputCls}
          rows={2}
          maxLength={2000}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Internal note"
          aria-label="Internal note"
        />
      </Field>

      <div className="flex flex-wrap sm:items-center gap-2 pt-1">
        <a
          href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.reference}`)}`}
          className="w-full sm:w-auto min-h-console-touch md:min-h-console-control px-4 py-2 rounded-console bg-velvet-purple hover:bg-velvet-purple-dark border border-velvet-purple text-white text-[13.5px] font-extrabold leading-none inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          Reply by email
        </a>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 sm:flex-initial">
          <Btn
            variant="outline"
            onClick={onSaveNote}
            className="flex-1 sm:flex-initial"
          >
            Save note
          </Btn>

          {message.status !== 'resolved' ? (
            <Btn
              variant="outline"
              onClick={onResolve}
              className="flex-1 sm:flex-initial"
            >
              Mark resolved
            </Btn>
          ) : (
            <Btn
              variant="outline"
              onClick={onReopen}
              className="flex-1 sm:flex-initial"
            >
              Reopen
            </Btn>
          )}

          <Btn
            variant="dangerOutline"
            onClick={onDelete}
            aria-label="Delete message"
            className="!w-11 !h-11 md:!w-10 md:!h-10 !min-w-[44px] md:!min-w-[40px] !min-h-[44px] md:!min-h-[40px] !px-0 shrink-0"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </Btn>
        </div>
      </div>
    </div>
  );
}
