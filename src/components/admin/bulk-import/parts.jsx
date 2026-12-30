// Shared pieces for the bulk import screens: stepper, chips, counter tiles, issue and change lists.
import React from 'react';
import { ArrowRight, Check, CircleHelp, Info, TriangleAlert, X } from 'lucide-react';
import { StatusPill } from '../ui/kit';
import { SHEET_LABELS } from '@/utils/bulkImport';
import { cn } from '@/utils/cn';
import useLayout from './useLayout';

const STEPS = ['Upload', 'Review', 'Import', 'Done'];

export function Stepper({ step }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 mb-5 text-xs font-extrabold" aria-label="Import steps">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? 'step' : undefined} className="flex items-center gap-2">
          <span
            className={cn(
              'w-6 h-6 rounded-full border flex items-center justify-center tabular-nums',
              i === step && 'bg-velvet-purple text-white border-velvet-purple',
              i < step && 'bg-velvet-golden text-velvet-plum border-velvet-plum',
              i > step && 'bg-white text-velvet-muted border-velvet-line'
            )}
          >
            {i < step ? <Check className="w-3.5 h-3.5" aria-label="Completed" /> : i + 1}
          </span>
          <span className={i === step ? 'text-velvet-plum' : 'text-velvet-muted max-sm:sr-only'}>{label}</span>
          {i < STEPS.length - 1 && <span aria-hidden="true" className="w-6 h-px bg-velvet-lavender-deep" />}
        </li>
      ))}
    </ol>
  );
}

/* Every chip carries a word, so colour is never the only signal (guide §9) */
const CHIPS = {
  ready: ['Ready', 'bg-green-100 text-green-900 border-green-700'],
  warning: ['Warning', 'bg-amber-100 text-amber-900 border-amber-700'],
  confirm: ['Needs confirmation', 'bg-orange-100 text-orange-900 border-orange-700'],
  error: ['Error', 'bg-red-100 text-red-900 border-red-700'],
  exists: ['Exists', 'bg-gray-100 text-gray-800 border-gray-500'],
  skipped: ['Skipped', 'bg-gray-100 text-gray-800 border-gray-500'],
  created: ['Created', 'bg-green-100 text-green-900 border-green-700'],
  updated: ['Updated', 'bg-blue-100 text-blue-900 border-blue-700'],
  unchanged: ['Unchanged', 'bg-gray-100 text-gray-800 border-gray-500'],
  failed: ['Failed', 'bg-red-100 text-red-900 border-red-700'],
  'not-imported': ['Not imported', 'bg-gray-100 text-gray-800 border-gray-500'],
};

export function Chip({ value, label }) {
  const [text, cls] = CHIPS[value] || [value, CHIPS.exists[1]];
  return (
    <span className={cn('inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap', cls)}>
      {label || text}
    </span>
  );
}

/* In results, "skipped" is amber (guide §7.6) */
export const OutcomeChip = ({ value }) =>
  value === 'skipped' ? <Chip value="warning" label="Skipped" /> : <Chip value={value} />;

const JOB = {
  checked: ['warn', 'Checked'],
  importing: ['neutral', 'Importing'],
  done: ['good', 'Done'],
  failed: ['bad', 'Failed'],
  discarded: ['neutral', 'Discarded'],
};

export function JobStatus({ status }) {
  const [tone, text] = JOB[status] || ['neutral', status];
  return <StatusPill tone={tone}>{text}</StatusPill>;
}

export function Tile({ label, value, active, onClick, info }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      className={cn(
        'text-left bg-white border rounded-console-lg p-3.5 shadow-console',
        active ? 'border-velvet-purple ring-2 ring-velvet-purple/30' : 'border-velvet-line',
        onClick && 'hover:border-velvet-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/40'
      )}
    >
      <span className="block text-xs font-bold text-velvet-muted">{label}</span>
      <span className="block font-display font-semibold text-2xl text-velvet-plum tabular-nums">{value ?? 0}</span>
      {info}
    </Tag>
  );
}

export const RowRef = ({ item }) => (
  <span className="whitespace-nowrap text-velvet-muted font-semibold">
    {SHEET_LABELS[item.sheet] || item.sheet} · row {item.row}
  </span>
);

const LEVELS = {
  error: [X, 'Error', 'text-red-700'],
  confirm: [CircleHelp, 'Needs confirmation', 'text-orange-700'],
  warning: [TriangleAlert, 'Warning', 'text-amber-700'],
  info: [Info, 'Note', 'text-gray-500'],
};

export function Issue({ issue, children, onPick, pickDisabled }) {
  const [Icon, word, cls] = LEVELS[issue.level] || LEVELS.info;
  return (
    <li className="flex items-start gap-2">
      <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', cls)} aria-label={word} />
      <div className="min-w-0">
        {issue.field && (
          <span className="mr-1.5 rounded border border-velvet-line bg-velvet-lavender px-1.5 text-[11px] font-bold">{issue.field}</span>
        )}
        <span>{issue.message}</span>
        {issue.suggestions?.length > 0 && (
          <span className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="text-velvet-muted">Did you mean</span>
            {issue.suggestions.map((s) =>
              onPick ? (
                <button
                  key={s}
                  type="button"
                  disabled={pickDisabled}
                  onClick={() => onPick(s)}
                  className="rounded-full border border-velvet-purple px-2 text-xs font-bold text-velvet-purple hover:bg-velvet-lavender disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/30"
                >
                  {s}
                </button>
              ) : (
                <span key={s} className="rounded-full border border-velvet-purple px-2 text-xs font-bold text-velvet-purple">
                  {s}
                </span>
              )
            )}
          </span>
        )}
        {children}
      </div>
    </li>
  );
}

export function Changes({ changes, updateStock }) {
  const { desktop } = useLayout();
  if (!changes?.length) return null;
  if (!desktop) {
    return (
      <ul className="list-none p-0 m-0 space-y-2 text-[12.5px]">
        {changes.map((c, i) => {
          const off = c.stock && updateStock === false;
          return (
            <li key={`${c.field}-${i}`} className={cn('rounded-console border border-velvet-line p-2 break-words', off && 'text-velvet-muted opacity-70')}>
              <strong className="block">{c.label || c.field}</strong>
              {String(c.before ?? '—')} <ArrowRight className="inline w-3 h-3 mx-1" aria-label="changes to" /> {String(c.after ?? '—')}
              {off && <span className="block text-[11px] font-semibold">Not applied (stock update is off)</span>}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <table className="text-[12.5px] border border-velvet-line">
      <thead className="bg-velvet-lavender text-left">
        <tr>
          {['Field', 'Before', 'After'].map((h) => (
            <th key={h} scope="col" className="px-3 py-1.5">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {changes.map((c, i) => {
          const off = c.stock && updateStock === false;
          return (
            <tr key={`${c.field}-${i}`} className={cn('border-t border-velvet-line', off && 'text-velvet-muted opacity-70')}>
              <td className="px-3 py-1.5 font-bold">
                {c.label || c.field}
                {off && <span className="block text-[11px] font-semibold">Not applied (stock update is off)</span>}
              </td>
              <td className="px-3 py-1.5">{String(c.before ?? '—')}</td>
              <td className="px-3 py-1.5">
                <ArrowRight className="inline w-3 h-3 mr-1.5" aria-hidden="true" />
                {String(c.after ?? '—')}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
