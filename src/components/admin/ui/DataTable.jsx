// Responsive data table rendering a semantic table from md and optional cards below md; props: { columns, rows, rowKey, loading = false, empty = null, renderCard, caption, onRowClick, dense = false, rowClassName, renderRowAfter, className = '' }.
import React, { Fragment } from 'react';
import Card from './Card';
import TableSkeleton from './TableSkeleton';
import { cn } from '@/utils/cn';

const HIDE_BELOW = {
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
};

const ALIGN = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export default function DataTable({
  columns = [],
  rows = [],
  rowKey,
  loading = false,
  empty = null,
  renderCard,
  caption,
  onRowClick,
  dense = false,
  rowClassName,
  renderRowAfter,
  className = '',
}) {
  if (loading && !rows.length) {
    return (
      <TableSkeleton
        rows={6}
        cols={columns.length || 4}
        dense={dense}
        mobileCards={Boolean(renderCard)}
        className={className}
      />
    );
  }

  if (!loading && !rows.length) {
    return empty;
  }

  const getKey = (row, idx) =>
    typeof rowKey === 'function' ? rowKey(row, idx) : row?.[rowKey] ?? idx;

  const rowHeightCls = dense ? 'min-h-[44px]' : 'min-h-[56px]';
  const cellPadCls = dense ? 'px-4 py-2.5' : 'px-4 py-3.5';

  return (
    <div aria-busy={loading ? 'true' : undefined} className={className}>
      {/* Desktop / Tablet semantic table */}
      <Card className={cn('overflow-hidden', renderCard && 'hidden md:block')}>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] border-collapse">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead>
              <tr className="bg-velvet-lavender border-b border-velvet-line text-[11px] font-extrabold uppercase tracking-wider text-velvet-muted">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      'px-4 py-3 font-extrabold whitespace-nowrap',
                      ALIGN[col.align] || ALIGN.left,
                      HIDE_BELOW[col.hideBelow],
                      col.className
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-velvet-line">
              {rows.map((row, idx) => {
                const key = getKey(row, idx);
                const extra = renderRowAfter ? renderRowAfter(row, idx) : null;
                const rCls = rowClassName ? rowClassName(row, idx) : '';

                return (
                  <Fragment key={key}>
                    <tr
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(
                        rowHeightCls,
                        'hover:bg-velvet-lavender/40 transition-colors duration-fast',
                        onRowClick && 'cursor-pointer',
                        rCls
                      )}
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={cn(
                            cellPadCls,
                            'align-middle',
                            ALIGN[col.align] || ALIGN.left,
                            HIDE_BELOW[col.hideBelow],
                            col.className
                          )}
                        >
                          {col.cell ? col.cell(row, idx) : row?.[col.key]}
                        </td>
                      ))}
                    </tr>
                    {extra && (
                      <tr className={cn(rCls)}>
                        <td colSpan={columns.length} className="px-4 pb-3 pt-0">
                          {extra}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile card list (below md) */}
      {renderCard && (
        <ul className="md:hidden space-y-3 list-none p-0 m-0">
          {rows.map((row, idx) => {
            const key = getKey(row, idx);
            const rCls = rowClassName ? rowClassName(row, idx) : '';
            return (
              <li key={key}>
                <Card
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn('p-4', onRowClick && 'cursor-pointer', rCls)}
                >
                  {renderCard(row, idx)}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
