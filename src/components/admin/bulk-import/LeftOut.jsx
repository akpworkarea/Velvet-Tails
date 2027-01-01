// One line that never grows, however much is left out. The list behind "View" scrolls and can be searched.
import React, { useState } from 'react';
import { Card } from '../ui/kit';
import { inputCls } from '../ui/helpers';
import SidePanel from './SidePanel';

const KINDS = { animal: 'Animal', category: 'Category', subcategory: 'Subcategory', product: 'Product', variant: 'Variant' };
const plural = (n) => `${n} row${n === 1 ? '' : 's'}`;
const link = 'inline-flex min-h-[44px] md:min-h-[32px] items-center font-extrabold text-velvet-purple underline';

function EntryList({ entries, onShow, onPutBack }) {
  const [search, setSearch] = useState('');
  const found = entries.filter((e) => e.row.label.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      {entries.length > 10 && (
        <input className={`${inputCls} mb-2`} aria-label="Search this list" placeholder="Search this list" value={search} onChange={(e) => setSearch(e.target.value)} />
      )}
      <ul className="list-none m-0 p-0 divide-y divide-velvet-line">
        {found.map(({ row, count }) => (
          <li key={row.id} className="flex flex-col md:flex-row md:items-center gap-x-4 py-1.5">
            <strong className="min-w-0 flex-1 break-words">{row.label}</strong>
            <span className="flex gap-2 md:contents">
              <span className="text-velvet-muted md:w-28">{KINDS[row.kind]}</span>
              <span className="text-velvet-muted tabular-nums md:w-16">{plural(count)}</span>
            </span>
            <span className="flex gap-4">
              <button type="button" className={link} aria-label={`Show ${row.label}`} onClick={() => onShow(row.id)}>Show</button>
              {onPutBack && <button type="button" className={link} aria-label={`Put back ${row.label}`} onClick={() => onPutBack(row.id)}>Put back</button>}
            </span>
          </li>
        ))}
        {!found.length && <li className="py-3 text-velvet-muted">Nothing matches.</li>}
      </ul>
    </>
  );
}

/** entries: [{ row, count }]. onPutBack / onPutAllBack are left out for rows that only wait for approval. */
export default function LeftOut({ title, text, entries, desktop, onShow, onPutBack, onPutAllBack }) {
  const [open, setOpen] = useState(false);
  if (!entries.length) return null;

  const list = (
    <EntryList
      entries={entries}
      onPutBack={onPutBack}
      onShow={(id) => {
        setOpen(false);
        onShow(id);
      }}
    />
  );
  const putAll = onPutAllBack && <button type="button" className={link} onClick={onPutAllBack}>Put all back</button>;

  return (
    <Card className="mb-3 px-4 py-1.5 text-[13px]">
      <div className="flex flex-wrap items-center gap-x-4">
        <p className="min-w-0 flex-1 basis-48 py-1.5 font-bold">{text}</p>
        <button type="button" className={link} aria-expanded={open} aria-label={`View: ${title}`} onClick={() => setOpen(!open)}>
          {open && desktop ? 'Hide' : 'View'}
        </button>
        {putAll}
      </div>
      {open && desktop && <div className="max-h-60 overflow-y-auto border-t border-velvet-line">{list}</div>}
      {open && !desktop && (
        <SidePanel title={`${title} (${entries.length})`} onClose={() => setOpen(false)}>
          {putAll}
          {list}
        </SidePanel>
      )}
    </Card>
  );
}
