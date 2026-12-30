// One list, three shapes: cards (phone), two columns of cards (tablet), table with a fixed header (desktop).
import React, { Fragment } from 'react';
import { Card } from '../ui/kit';
import { cn } from '@/utils/cn';
import useLayout from './useLayout';

export default function Records({ columns, rows, rowKey, caption, renderCard, renderRowAfter, rowClassName, empty = null }) {
  const { desktop, tablet } = useLayout();
  if (!rows.length) return empty;

  if (!desktop) {
    return (
      <ul className={cn('list-none p-0 m-0 grid gap-3', tablet && 'grid-cols-2 items-start')}>
        {rows.map((row) => (
          <li key={row[rowKey]} className="min-w-0">
            <Card className={cn('p-4 text-[13px] break-words', rowClassName?.(row))}>
              {renderCard(row)}
              {renderRowAfter?.(row)}
            </Card>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="rounded-console-lg border border-velvet-line bg-white shadow-console">
      <table className="w-full table-fixed text-[13px] border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" style={{ width: c.width }} className="sticky top-0 z-10 bg-velvet-lavender px-3 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-velvet-line">
          {rows.map((row) => {
            const extra = renderRowAfter?.(row);
            const cls = rowClassName?.(row);
            return (
              <Fragment key={row[rowKey]}>
                <tr className={cn('hover:bg-velvet-lavender/40', cls)}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-3 py-3 align-middle break-words">{c.cell(row)}</td>
                  ))}
                </tr>
                {extra && (
                  <tr className={cls}>
                    <td colSpan={columns.length} className="px-3 pb-3">{extra}</td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
