// Expanded row: problems with their fix controls, before/after changes, edit-all-cells and remove (guide 7.8).
import React, { useState } from 'react';
import { Btn } from '../ui/kit';
import { inputCls } from '../ui/helpers';
import { CREATE, refOptions, sortIssues } from '@/utils/bulkImport';
import CellInput from './CellInput';
import { Issue, Changes } from './parts';

const REQUIRED_ORDER = { yes: 0, new: 1, no: 2 };
const PARENT_SHEET = { animal: 'animals', category: 'categories', subcategory: 'subcategories' };

function CreateIt({ item, issue, ctx, ed }) {
  const spec = CREATE[issue.field];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(item.cells?.[issue.field] || '');
  const [description, setDescription] = useState('');
  if (!spec) return null;
  const hasDescription = ctx.schema?.sheets?.[spec.sheet]?.columns?.some((c) => c.key === 'description');
  const parents = spec.parents.map((p) => item.cells?.[p]).filter(Boolean);

  if (!open) {
    return (
      <Btn variant="outline" size="sm" className="mt-1.5 max-w-full !h-auto !whitespace-normal break-words py-2 text-left" onClick={() => setOpen(true)}>
        + Create “{item.cells?.[issue.field] || ''}” as a new {issue.field}{parents.length ? ` of ${parents.join(' › ')}` : ''}
      </Btn>
    );
  }
  const confirm = async () => {
    const cells = { [spec.nameKey]: name.trim() };
    spec.parents.forEach((p) => item.cells?.[p] && (cells[p] = item.cells[p]));
    if (hasDescription && description.trim()) cells.description = description.trim();
    const res = await ed.add(spec.sheet, cells, { errKey: `${item.id}|${issue.field}` });
    if (res) setOpen(false);
  };
  return (
    <div className="mt-2 space-y-2 rounded-console border border-velvet-line bg-velvet-lavender/40 p-3">
      <label className="block text-xs font-bold">
        Name of the new {issue.field}
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {hasDescription && (
        <label className="block text-xs font-bold">
          Description (optional)
          <input className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      )}
      <div className="flex gap-2">
        <Btn size="sm" disabled={!name.trim()} busy={ed.isPending(`add|${spec.sheet}`)} onClick={confirm}>Create {issue.field}</Btn>
        <Btn size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Btn>
      </div>
    </div>
  );
}

function Fix({ item, issue, ctx, ed }) {
  const { columns, canEdit } = ctx;
  const column = columns?.find((c) => c.key === issue.field);
  // only a real column of this tab can be edited ("variants" and the like are message only)
  const editable = canEdit && !!issue.field && (columns ? !!column : item.cells && issue.field in item.cells);
  const key = `${item.id}|${issue.field}`;
  const parentRow = issue.code === 'PARENT_ERROR' ? /row\s+(\d+)/i.exec(issue.message)?.[1] : null;
  const value = item.cells?.[issue.field] ?? '';

  return (
    <Issue issue={issue} onPick={editable ? (s) => ed.edit(item, issue.field, s) : undefined} pickDisabled={ed.isPending(key)}>
      {editable && (
        <div className="mt-1.5 max-w-md">
          <CellInput
            key={`${key}:${value}`}
            column={column}
            label={`Your value for ${issue.field}`}
            value={value}
            showApply
            disabled={ed.isPending(key)}
            error={ed.errors[key]}
            options={column ? refOptions(column.kind, item.cells, ctx.catalog, ctx.items) : []}
            onCommit={(v) => ed.edit(item, issue.field, v)}
          />
        </div>
      )}
      {canEdit && issue.code === 'NOT_FOUND' && CREATE[issue.field] && <CreateIt item={item} issue={issue} ctx={ctx} ed={ed} />}
      {issue.code === 'PARENT_ERROR' && parentRow && PARENT_SHEET[issue.field] && (
        <button type="button" className="mt-1 block text-xs font-bold text-velvet-purple underline" onClick={() => ctx.onGoto(PARENT_SHEET[issue.field], Number(parentRow))}>
          Go to row {parentRow}
        </button>
      )}
      {canEdit && (issue.code === 'SIMILAR_NAME' || issue.code === 'POSSIBLE_DUPLICATE') && (
        <p className="mt-1 text-xs text-velvet-muted">Tick “Approve” on the row if this is correct, or fix it here.</p>
      )}
    </Issue>
  );
}

function AllCells({ item, ctx, ed }) {
  const [open, setOpen] = useState(false);
  const columns = [...(ctx.columns || [])].sort((a, b) => (REQUIRED_ORDER[a.required] ?? 3) - (REQUIRED_ORDER[b.required] ?? 3));
  if (!columns.length) return null;
  return (
    <div>
      <Btn variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide all cells' : 'Edit all cells'}
      </Btn>
      {open && (
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {columns.map((c) => {
            const key = `${item.id}|${c.key}`;
            const value = item.cells?.[c.key] ?? '';
            return (
              <div key={c.key}>
                <span className="block text-xs font-extrabold mb-1">
                  {c.key}
                  {c.required === 'yes' && <span className="font-semibold text-velvet-muted"> · required</span>}
                  {c.required === 'new' && <span className="font-semibold text-velvet-muted"> · required for new items</span>}
                </span>
                <CellInput
                  key={`${key}:${value}`}
                  column={c}
                  label={c.key}
                  value={value}
                  showRule
                  disabled={ed.isPending(key)}
                  error={ed.errors[key]}
                  options={refOptions(c.kind, item.cells, ctx.catalog, ctx.items)}
                  onCommit={(v) => ed.edit(item, c.key, v)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ItemDetail({ item, ctx, ed }) {
  const own = ctx.schema?.sheets?.[item.sheet]?.columns;
  const scoped = { ...ctx, columns: own };
  return (
    <div className="space-y-2">
      {item.issues?.length > 0 && (
        <ul className="space-y-2.5">
          {sortIssues(item.issues).map((x, n) => <Fix key={n} item={item} issue={x} ctx={scoped} ed={ed} />)}
        </ul>
      )}
      {item.status === 'error' && <p className="font-bold text-red-700">This row will not be imported.</p>}
      <Changes changes={item.changes} updateStock={ctx.updateStock} />
      {ctx.canEdit && item.cells && (
        <div className="flex flex-wrap items-start gap-2 pt-1">
          <AllCells item={item} ctx={scoped} ed={ed} />
          <Btn variant="dangerOutline" size="sm" busy={ed.rowPending(item.id)} onClick={() => ctx.onRemove(item)}>
            Remove row
          </Btn>
        </div>
      )}
    </div>
  );
}
