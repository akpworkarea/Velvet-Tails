// Screen 2: summary, filters, rows with nested options, approvals, on-screen fixes, import and discard (guide §7.2–7.4, 7.8).
import React, { Fragment, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, Download, X } from 'lucide-react';
import { errMsg, blobErrMsg } from '@/services/api';
import { commitImport, discardImport, downloadCorrected, downloadReport, getCatalog, getSchema } from '@/services/importApi';
import useFetch from '@/hooks/useFetch';
import { PageHeader, Card, Btn, Alert, Pager, ConfirmDialog, Toggle } from '../ui/kit';
import Tabs from '../ui/Tabs';
import { inputCls } from '../ui/helpers';
import { toast } from '@/utils/toast';
import { MODES, SHEET_LABELS, approvalIds, breakdownText, countBySheet, formatWhen, getHeld, getWillRun, groupItems, isRunnable, pickBySheet, sortIssues } from '@/utils/bulkImport';
import CountInfo from './CountInfo';
import BackLink from './BackLink';
import LeftOut from './LeftOut';
import useLayout from './useLayout';
import Records from './Records';
import SidePanel from './SidePanel';
import ActionBar from './ActionBar';
import { cn } from '@/utils/cn';
import { Stepper, Chip, Tile, RowRef } from './parts';
import ItemDetail from './ItemDetail';
import HistoryPanel from './HistoryPanel';
import useDraft from './useDraft';

const PER_PAGE = 50;
const STATUSES = [
  ['', 'All', 'rows'],
  ['error', 'Errors', 'error'],
  ['confirm', 'Needs confirmation', 'confirm'],
  ['warning', 'Warnings', 'warning'],
  ['ready', 'Ready', 'ready'],
  ['exists', 'Already exist', 'exists'],
];
const ACTIONS = { create: 'Create', update: 'Update', exists: 'No change', skip: 'Skip' };

const HeldTag = ({ held }) => (
  <span className="inline-block max-w-full break-words rounded-md border border-velvet-line bg-velvet-lavender px-2 py-0.5 text-[11px] font-bold text-velvet-muted">
    {!held ? 'Left out' : `${held.waiting ? 'Waiting for approval of' : 'Left out with'} ${held.root.label}`}
  </span>
);

export default function ReviewScreen({ job, onJob, reload }) {
  const navigate = useNavigate();
  const [sheet, setSheet] = useState('all');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(() => new Set());
  const [approved, setApproved] = useState(() => new Set());
  const [excluded, setExcluded] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null); // { text, status }
  const [dialog, setDialog] = useState(''); // 'import' | 'discard'
  const [removing, setRemoving] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [now] = useState(() => Date.now());
  const [leaving, setLeaving] = useState(null); // { item, rows } waiting for "Leave out" to be confirmed
  const [under, setUnder] = useState(''); // show only one left-out row and what goes with it
  const [selected, setSelected] = useState(null); // mobile and tablet: the row whose details are shown
  const { mobile, desktop, split } = useLayout();

  const ed = useDraft(job, { reload, expire: (text) => setFailure({ text, status: 410 }) });
  const { draft } = ed;
  const items = useMemo(() => draft.items, [draft.items]);
  const { groups, orphans } = useMemo(() => groupItems(items), [items]);
  const willRun = getWillRun(items, approved, excluded, draft.mode);
  const held = getHeld(items, approved, excluded, draft.mode);
  // left out = chosen by the admin, or inside something the admin chose
  const isHeldOut = (id) => held.has(id) && !held.get(id).waiting;
  const isOut = (id) => excluded.has(id) || isHeldOut(id);
  const outRows = items.filter((i) => isOut(i.id));
  const outEntries = items
    .filter((i) => excluded.has(i.id) && !isHeldOut(i.id))
    .map((row) => ({ row, count: 1 + [...held.values()].filter((h) => h.root.id === row.id).length }));
  // rows under a new animal or category that still needs approval
  const waitingEntries = [...held.values()]
    .filter((h) => h.waiting && h.root.kind !== 'product')
    .reduce((map, h) => {
      const n = map.get(h.root.id) || { row: h.root, count: 0 };
      n.count += 1;
      return map.set(h.root.id, n);
    }, new Map());
  const waitingList = [...waitingEntries.values()];
  const underEntry = [...outEntries, ...waitingList].find((e) => e.row.id === under);
  const shownUnder = underEntry ? under : '';
  const statusFilter = status === 'leftout' && !outRows.length ? '' : status;
  // a left-out row is counted on its own card, not as Ready, Warning, and so on
  const countFor = (key) =>
    key === 'leftout' ? outRows.length : key === 'rows' ? total.rows : Math.max(0, (total[key] || 0) - outRows.filter((i) => i.status === key).length);

  const fileIssues = job.fileIssues || [];
  const blocking = fileIssues.filter((i) => i.level === 'error');
  const expired = (job.hasZip && !job.imagesAvailable) || failure?.status === 410;
  const hoursLeft = job.filesExpireAt ? (new Date(job.filesExpireAt) - now) / 36e5 : null;
  const canEdit = !!job.canEdit && !expired;
  const canImport = draft.canImport && !expired;
  const total = draft.summary?.total || {};

  const schema = useFetch(() => getSchema(), 'import-schema', { enabled: !!job.canEdit });
  const catalog = useFetch(() => getCatalog(), `import-catalog:${job.id}`, { enabled: !!job.canEdit });

  const matches = (i) =>
    (!shownUnder || i.id === shownUnder || held.get(i.id)?.root.id === shownUnder) &&
    (sheet === 'all' || i.sheet === sheet) &&
    (!statusFilter || (statusFilter === 'leftout' ? isOut(i.id) : i.status === statusFilter && !isOut(i.id))) &&
    (!search || `${i.label} ${i.row}`.toLowerCase().includes(search.toLowerCase()));

  const all = [...groups, ...(orphans.length ? [{ id: 'orphans', item: null, variants: orphans }] : [])];
  const visible = all.filter((g) => (g.item && matches(g.item)) || g.variants.some(matches));
  const totalPages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const rows = visible.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const filterBy = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const toggle = (setter, ids, on) =>
    setter((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  const approveWhere = (test) =>
    toggle(
      setApproved,
      groups.filter((g) => !held.has(g.item.id) && g.item.status !== 'error' && [g.item, ...g.variants].some((i) => i.needsApproval && test(i))).flatMap(approvalIds),
      true
    );

  const goTo = (sheetKey, row) => {
    const id = `${sheetKey}:${row}`;
    const index = groups.filter((g) => g.item.sheet === sheetKey).findIndex((g) => g.id === id);
    setSheet(sheetKey);
    setStatus('');
    setSearch('');
    if (index >= 0) setPage(Math.floor(index / PER_PAGE) + 1);
    toggle(setOpen, [id], true);
    setSelected(id);
    setTimeout(() => document.getElementById(`item-${id}`)?.scrollIntoView({ block: 'center' }), 60);
  };

  // included in "Will create / update" but not on the button until ticked
  const waiting = draft.mode === 'C' ? 0 : items.filter((i) => i.needsApproval && ['create', 'update'].includes(i.action) && i.status !== 'error' && !approved.has(i.id) && !excluded.has(i.id) && !(held.has(i.id) && !held.get(i.id).waiting)).length;

  const creates = willRun.filter((i) => i.action === 'create').length;
  const updates = willRun.length - creates;
  const candidates = items.filter((i) => i.status === 'error' || (['create', 'update'].includes(i.action) && !['exists', 'skipped'].includes(i.status)));
  const leftOut = candidates.length - willRun.length;
  const allExist = items.length > 0 && items.every((i) => i.status === 'exists');
  const canApprove = (test) => items.some((i) => i.needsApproval && i.status !== 'error' && test(i));
  const isUpdate = (i) => i.action === 'update';
  const needsConfirm = (i) => i.issues?.some((x) => x.level === 'confirm');
  const bySheet = draft.summary?.bySheet;

  const doImport = async () => {
    setBusy(true);
    setFailure(null);
    try {
      onJob(await commitImport(job.id, { approve: [...approved], exclude: [...excluded] }));
    } catch (e) {
      const code = e.response?.status;
      setFailure({ text: errMsg(e), status: code });
      setBusy(false);
      // already started elsewhere, or the file is now blocked: show the latest state
      if (code === 409 || code === 400) reload();
      window.scrollTo(0, 0);
    }
  };

  const discard = async () => {
    try {
      await discardImport(job.id);
      toast.success('Draft discarded');
      navigate('/admin/products/bulk-import');
    } catch (e) {
      toast.error(errMsg(e));
      reload();
    }
  };

  const download = (fn) => async () => {
    try {
      await fn();
    } catch (e) {
      toast.error(await blobErrMsg(e));
    }
  };

  const approveBox = (g) => {
    const ids = approvalIds(g);
    if (!ids.length || g.item.status === 'error') return <span aria-hidden="true">–</span>;
    return (
      <input
        type="checkbox"
        className="w-5 h-5 accent-velvet-purple"
        aria-label={`Approve ${g.item.label}`}
        checked={ids.every((id) => approved.has(id))}
        disabled={excluded.has(g.item.id) || held.has(g.item.id)}
        onChange={(e) => toggle(setApproved, ids, e.target.checked)}
      />
    );
  };

  // putting back is immediate; leaving out asks first when other rows go with it
  const askLeaveOut = (i) => {
    if (excluded.has(i.id)) return toggle(setExcluded, [i.id], false);
    const after = getHeld(items, approved, new Set([...excluded, i.id]), draft.mode);
    const gone = items.filter((x) => x.id !== i.id && !excluded.has(x.id) && after.get(x.id)?.root.id === i.id);
    if (!gone.length) return toggle(setExcluded, [i.id], true);
    return setLeaving({ item: i, rows: [i, ...gone] });
  };

  const showRows = (id) => {
    setUnder(id);
    setSheet('all');
    setStatus('');
    setSearch('');
    setPage(1);
  };

  const leaveOut = (i) => (
    <button
      type="button"
      className="text-xs font-bold text-velvet-purple underline whitespace-nowrap"
      onClick={() => askLeaveOut(i)}
    >
      {excluded.has(i.id) ? 'Put back' : 'Leave out'}
    </button>
  );

  const summaryText = (g) => {
    const i = g.item;
    const bits = [];
    const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
    const issues = sortIssues(i.issues);
    const bad = g.variants.filter((v) => v.status === 'error').length;
    const own = issues.filter((x) => x.level === 'error' && x.field !== 'variants');
    const warnings = issues.filter((x) => x.level === 'warning').length;
    if (bad) bits.push(count(bad, 'variant needs fixing', 'variants need fixing'));
    if (own.length === 1) bits.push(own[0].message);
    else if (own.length) bits.push(count(own.length, 'problem'));
    issues.filter((x) => x.level === 'confirm').forEach((x) => bits.push(x.message));
    if (warnings) bits.push(bits.length ? count(warnings, 'warning') : issues.find((x) => x.level === 'warning').message);
    if (!bits.length && issues.length) bits.push(issues[0].message);
    if (i.changes?.length) bits.push(`${i.changes.length} change${i.changes.length > 1 ? 's' : ''}`);
    if (g.variants.length && !bad) bits.push(count(g.variants.length, 'variant'));
    return bits.join(' · ');
  };

  const ctx = {
    canEdit,
    updateStock: draft.updateStock,
    schema: schema.data,
    catalog: catalog.data,
    items,
    onGoto: goTo,
    onRemove: setRemoving,
  };

  const variantCard = (g, v) => (
    <div key={v.id} className={cn('rounded-console border border-velvet-line p-3 space-y-2', (excluded.has(v.id) || held.has(v.id)) && 'opacity-60', ed.flash.has(v.id) && 'bg-velvet-golden/30')}>
      <div className="flex flex-wrap items-center gap-2">
        <RowRef item={v} />
        <span className="font-bold">{v.label}</span>
        {held.has(v.id) || excluded.has(v.id) ? <HeldTag held={held.get(v.id)} /> : <Chip value={v.status} />}
        {g.item && !held.has(v.id) && !['error', 'exists', 'skipped'].includes(v.status) && leaveOut(v)}
      </div>
      <ItemDetail item={v} ctx={ctx} ed={ed} />
    </div>
  );

  const detail = (g) => {
    // when a variant is what holds the product back, its box comes first
    const onlyVariants = g.item && g.item.issues?.some((x) => x.field === 'variants') && !g.item.issues.some((x) => x.level === 'error' && x.field !== 'variants');
    const first = onlyVariants ? g.variants.filter((v) => v.status === 'error') : [];
    return (
      <div className="space-y-3 border-l-4 border-velvet-lavender-deep pl-3">
        {first.map((v) => variantCard(g, v))}
        {g.item && <ItemDetail item={g.item} ctx={ctx} ed={ed} />}
        {g.variants.filter((v) => !first.includes(v)).map((v) => variantCard(g, v))}
      </div>
    );
  };

  const expandedRow = (g) => {
    // open automatically when the filter matched only an option inside the group
    const auto = (statusFilter || search || sheet === 'variants') && g.variants.some(matches) && !(g.item && matches(g.item));
    return !g.item || open.has(g.id) || auto ? detail(g) : null;
  };

  const rowTone = (g) =>
    cn(
      g.item?.status === 'error' && 'bg-red-50',
      (excluded.has(g.id) || held.has(g.id)) && 'opacity-60',
      (ed.flash.has(g.id) || g.variants.some((v) => ed.flash.has(v.id))) && '!bg-velvet-golden/30'
    );
  const nameOf = (g) => (g.item ? g.item.label : 'Variants without a product');
  const chosen = all.find((g) => g.id === selected);
  const inPane = split ? chosen || rows[0] : null;

  // phone and tablet: one card per product, its details open in a panel or the side pane
  const card = (g) => (
    <Card className={cn('p-3 text-[13px] break-words', rowTone(g), inPane?.id === g.id && 'ring-2 ring-velvet-purple')}>
      <button type="button" id={`item-${g.id}`} aria-current={inPane?.id === g.id || undefined} onClick={() => setSelected(g.id)} className="flex w-full min-h-[44px] items-start gap-2 text-left">
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block font-bold text-velvet-ink">{nameOf(g)}</span>
          {g.item && (
            <span className="flex flex-wrap items-center gap-1.5">
              {held.has(g.id) || excluded.has(g.id) ? <HeldTag held={held.get(g.id)} /> : <Chip value={g.item.status} />}
              <span className="text-velvet-muted">{ACTIONS[g.item.action] || g.item.action}</span>
              <RowRef item={g.item} />
            </span>
          )}
          {(!g.item || summaryText(g)) && <span className="block text-velvet-muted">{g.item ? summaryText(g) : `${g.variants.length} rows`}</span>}
        </span>
        <ChevronRight className="w-5 h-5 shrink-0 text-velvet-muted" aria-hidden="true" />
      </button>
      {g.item && !held.has(g.id) && (approvalIds(g).length > 0 || isRunnable(g.item)) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-velvet-line mt-2 pt-2">
          {approvalIds(g).length > 0 && g.item.status !== 'error' ? (
            <label className="flex min-h-[44px] items-center gap-2 font-bold">{approveBox(g)} Approve</label>
          ) : (
            <span />
          )}
          {isRunnable(g.item) && <span className="inline-flex min-h-[44px] items-center">{leaveOut(g.item)}</span>}
        </div>
      )}
    </Card>
  );

  const list = (
    <ul className="list-none p-0 m-0 space-y-3">
      {rows.map((g) => <li key={g.id}>{card(g)}</li>)}
    </ul>
  );
  const none = <Card className="p-6 text-center text-[13px] text-velvet-muted">No rows match these filters.</Card>;

  const columns = [
    { key: 'approve', header: 'Approve', width: 88, cell: (g) => (g.item ? approveBox(g) : null) },
    { key: 'row', header: 'Tab / row', width: 176, cell: (g) => (g.item ? <RowRef item={g.item} /> : null) },
    {
      key: 'item',
      header: 'Item',
      width: '26%',
      cell: (g) =>
        g.item ? (
          <button
            type="button"
            id={`item-${g.id}`}
            aria-expanded={open.has(g.id)}
            onClick={() => toggle(setOpen, [g.id], !open.has(g.id))}
            className="flex items-start gap-1.5 text-left font-bold text-velvet-ink"
          >
            {open.has(g.id) ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
            <span className="min-w-0">{g.item.label}</span>
            {g.item.addedOnScreen && <span className="rounded-full border border-velvet-purple px-2 text-[11px] text-velvet-purple">Added here</span>}
            {ed.rowPending(g.id) && <span aria-label="Saving" className="w-3.5 h-3.5 rounded-full border-2 border-velvet-purple border-t-transparent motion-safe:animate-spin" />}
          </button>
        ) : (
          <strong>Variants without a product</strong>
        ),
    },
    { key: 'action', header: 'Action', width: 96, cell: (g) => (g.item ? ACTIONS[g.item.action] || g.item.action : null) },
    { key: 'status', header: 'Status', width: 150, cell: (g) => (!g.item ? null : held.has(g.id) || excluded.has(g.id) ? <HeldTag held={held.get(g.id)} /> : <Chip value={g.item.status} />) },
    { key: 'details', header: 'Details', cell: (g) => <span className="block text-velvet-muted">{g.item ? summaryText(g) : `${g.variants.length} rows`}</span> },
    { key: 'leave', header: '', width: 90, cell: (g) => (g.item && !held.has(g.id) && isRunnable(g.item) ? leaveOut(g.item) : null) },
  ];

  const statuses = [
    ...STATUSES,
    ...(total.skipped ? [['skipped', 'Skipped', 'skipped']] : []),
    ...(outRows.length ? [['leftout', 'Left out', 'leftout']] : []),
  ];
  const tabs = [
    { value: 'all', label: 'All', count: total.rows || 0 },
    ...Object.entries(SHEET_LABELS).map(([value, label]) => ({ value, label, count: draft.summary?.bySheet?.[value]?.rows || 0 })),
  ];
  const settingsBusy = ed.isPending('settings');

  return (
    <>
      <BackLink />
      <PageHeader title="Review your file" actions={<Btn variant="dangerOutline" onClick={() => setDialog('discard')}>Discard</Btn>}>
        {(job.fileNames || []).join(' + ')} · Mode {draft.mode}
      </PageHeader>
      <Stepper step={1} />

      <div className="space-y-3 mb-4">
        {failure && failure.status !== 410 && (
          <Alert>
            {failure.text}
            {failure.status === 409 && (
              <button type="button" className="ml-2 underline font-extrabold" onClick={() => setDialog('import')}>Try again</button>
            )}
          </Alert>
        )}
        {blocking.length > 0 && <Alert>{`This file cannot be imported:\n${blocking.map((i) => `• ${i.message}`).join('\n')}`}</Alert>}
        {fileIssues.filter((i) => i.level !== 'error').map((i, n) => <Alert key={n} tone="warning">{i.message}</Alert>)}
        {expired && <Alert>{failure?.status === 410 ? failure.text : 'The photos expired. Upload again.'}</Alert>}
        {!expired && job.hasZip && hoursLeft !== null && hoursLeft < 2 && (
          <Alert tone="warning">The photos are kept only until {formatWhen(job.filesExpireAt)}. Import soon.</Alert>
        )}
        {(expired || !draft.canImport) && (
          <Link to="/admin/products/bulk-import" className="inline-block font-bold text-velvet-purple underline">
            {expired ? 'Upload again' : 'Upload a corrected file'}
          </Link>
        )}
      </div>

      {canEdit && (
        <Card className="p-3 mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex w-full min-w-0 items-center gap-2 text-xs font-extrabold md:w-auto">
            Mode
            <select
              className={cn(inputCls, 'min-w-0 flex-1 md:!w-auto md:flex-none')}
              value={draft.mode}
              disabled={settingsBusy}
              onChange={(e) => ed.settings({ mode: e.target.value })}
            >
              {MODES.map((m) => <option key={m.value} value={m.value}>{`${m.value} · ${m.title}`}</option>)}
            </select>
          </label>
          {draft.mode !== 'A' && (
            <Toggle checked={draft.updateStock} disabled={settingsBusy} onChange={(v) => ed.settings({ updateStock: v })} label="Also update stock" />
          )}
          <span className="text-xs font-bold text-velvet-muted tabular-nums" role="status">
            {draft.editCount} fix{draft.editCount === 1 ? '' : 'es'} made
          </span>
          <Btn variant="ghost" size="sm" disabled={!ed.canUndo || ed.busy} onClick={ed.undoLast}>Undo last fix</Btn>
          <Btn variant="ghost" size="sm" aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)}>What I changed</Btn>
          <Btn variant="outline" size="sm" onClick={download(() => downloadCorrected(job.id, job.format))}>
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download corrected file
          </Btn>
          {draft.mode === 'C' && (
            <p className="basis-full text-xs text-velvet-muted">
              Mode C is not automatic here: you still press Import, and rows that need a decision are skipped.
            </p>
          )}
        </Card>
      )}
      {canEdit && showHistory && <HistoryPanel jobId={job.id} version={draft.version} />}

      {mobile ? (
        // one swipeable row instead of a tall stack of cards
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by status">
          {statuses.map(([value, label, key]) => (
            <button
              key={key}
              type="button"
              aria-pressed={statusFilter === value}
              onClick={() => filterBy(setStatus)(value)}
              className={cn('min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-bold', statusFilter === value ? 'border-velvet-purple bg-velvet-purple text-white' : 'border-velvet-line bg-white text-velvet-plum')}
            >
              {label} <span className="tabular-nums">{countFor(key) ?? 0}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={cn('grid gap-3', !desktop && 'grid-cols-3')} style={desktop ? { gridTemplateColumns: `repeat(${statuses.length}, minmax(0, 1fr))` } : undefined}>
          {statuses.map(([value, label, key]) => (
            <Tile key={key} label={label} value={countFor(key)} active={statusFilter === value} onClick={() => filterBy(setStatus)(value)} />
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-4 text-[13px] text-velvet-muted my-3">
        <CountInfo label="All rows by type" counts={pickBySheet(bySheet, 'rows')}>All rows {total.rows || 0}</CountInfo>
        <CountInfo label="Will create by type" counts={pickBySheet(bySheet, 'toCreate')}>Will create {total.toCreate || 0}</CountInfo>
        <CountInfo label="Will update by type" counts={pickBySheet(bySheet, 'toUpdate')}>Will update {total.toUpdate || 0}</CountInfo>
        {waiting > 0 && <span className="font-bold text-orange-700">{waiting} waiting for your approval</span>}
        {job.hasZip && job.imagesAvailable && <span>Photos kept until {formatWhen(job.filesExpireAt)}</span>}
      </div>
      <LeftOut
        title="Left out"
        text={`${outRows.length} row${outRows.length === 1 ? '' : 's'} left out, from ${outEntries.length} choice${outEntries.length === 1 ? '' : 's'}.`}
        entries={outEntries}
        desktop={desktop}
        onShow={showRows}
        onPutBack={(id) => toggle(setExcluded, [id], false)}
        onPutAllBack={() => setDialog('putall')}
      />
      <LeftOut
        title="Waiting for approval"
        text={(() => {
          const n = waitingList.reduce((sum, e) => sum + e.count, 0);
          return `${n} row${n === 1 ? '' : 's'} waiting for approval.`;
        })()}
        entries={waitingList}
        desktop={desktop}
        onShow={showRows}
      />
      {shownUnder && (
        <button type="button" className="mb-3 inline-flex min-h-[36px] items-center gap-2 rounded-full border border-velvet-purple bg-white px-3 text-[13px] font-bold text-velvet-purple" onClick={() => setUnder('')}>
          Showing: {underEntry.row.label} <X className="w-4 h-4" aria-label="Show all rows" />
        </button>
      )}
      {allExist && (
        <Card className="p-4 mb-4 text-[13px]">
          <strong>Nothing new to import.</strong> All {items.length} rows are already in your shop.{' '}
          <Link to="/admin/products" className="font-bold text-velvet-purple underline">View products</Link>
        </Card>
      )}

      {mobile ? (
        <select className={cn(inputCls, 'mb-2')} aria-label="Show one tab of the file" value={sheet} onChange={(e) => filterBy(setSheet)(e.target.value)}>
          {tabs.map((t) => <option key={t.value} value={t.value}>{`${t.label} (${t.count})`}</option>)}
        </select>
      ) : (
        <Tabs items={tabs} value={sheet} onChange={filterBy(setSheet)} />
      )}

      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-3">
        <input className={cn(inputCls, 'md:max-w-xs')} placeholder="Search item or row number" aria-label="Search rows" value={search} onChange={(e) => filterBy(setSearch)(e.target.value)} />
        {canApprove(isUpdate) && <Btn variant="outline" size="sm" onClick={() => approveWhere(isUpdate)}>Approve all updates</Btn>}
        {canApprove(needsConfirm) && <Btn variant="outline" size="sm" onClick={() => approveWhere(needsConfirm)}>Approve all confirmations</Btn>}
        {approved.size > 0 && <Btn variant="ghost" size="sm" onClick={() => setApproved(new Set())}>Clear approvals</Btn>}
      </div>

      {desktop && (
        <Records columns={columns} rows={rows} rowKey="id" caption="Rows found in your file" renderRowAfter={expandedRow} rowClassName={rowTone} empty={none} />
      )}
      {!desktop && !rows.length && none}
      {!desktop && !split && list}
      {split && rows.length > 0 && (
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3">
          {list}
          <section aria-label="Details" className="sticky top-16 lg:top-3 max-h-[calc(100vh-9.5rem)] lg:max-h-[calc(100vh-6rem)] overflow-y-auto rounded-console-lg border border-velvet-line bg-white p-3 text-[13px]">
            {inPane && (
              <Fragment key={inPane.id}>
                <h2 className="mb-2 break-words font-display font-semibold text-lg text-velvet-plum">{nameOf(inPane)}</h2>
                {detail(inPane)}
              </Fragment>
            )}
          </section>
        </div>
      )}
      <Pager page={current} totalPages={totalPages} onPage={setPage} />
      <p className="text-xs text-velvet-muted mt-2">Anything that needs approval and is left unticked is not imported.</p>

      <ActionBar>
        <Btn variant="outline" aria-label="Download report" onClick={download(() => downloadReport(job.id))}>
          <Download className="w-4 h-4" aria-hidden="true" />
          {mobile ? 'Report' : 'Download report'}
        </Btn>
        <CountInfo label="Items to import by type" counts={countBySheet(willRun)}>
          <Btn busy={busy} disabled={!canImport || willRun.length === 0 || ed.busy} onClick={() => setDialog('import')}>
            Import {willRun.length} item{willRun.length === 1 ? '' : 's'}
          </Btn>
        </CountInfo>
      </ActionBar>

      {!desktop && !split && chosen && (
        <SidePanel title={nameOf(chosen)} onClose={() => setSelected(null)}>
          {detail(chosen)}
        </SidePanel>
      )}

      <ConfirmDialog
        isOpen={dialog === 'putall'}
        onClose={() => setDialog('')}
        onConfirm={() => setExcluded(new Set())}
        type="warning"
        title="Put everything back?"
        message={`${outRows.length} left-out row${outRows.length === 1 ? '' : 's'} will be included again.`}
        confirmText="Put all back"
      />
      <ConfirmDialog
        isOpen={!!leaving}
        onClose={() => setLeaving(null)}
        onConfirm={() => leaving && toggle(setExcluded, [leaving.item.id], true)}
        type="warning"
        title={`Leave out “${leaving?.item.label}”?`}
        message={
          leaving
            ? `This also leaves out what is inside it:\n\n${Object.entries(SHEET_LABELS)
                .map(([k, label]) => [label, countBySheet(leaving.rows)[k]])
                .filter(([, n]) => n)
                .map(([label, n]) => `${label}: ${n}`)
                .join('\n')}\nTotal: ${leaving.rows.length}`
            : ''
        }
        confirmText={`Leave out ${leaving?.rows.length} rows`}
      />
      <ConfirmDialog
        isOpen={dialog === 'import'}
        onClose={() => setDialog('')}
        onConfirm={doImport}
        type="primary"
        title="Start the import?"
        message={`Create ${creates}, update ${updates}. ${leftOut} row${leftOut === 1 ? '' : 's'} will be left out (errors / not approved).\n\n${breakdownText(countBySheet(willRun))}`}
        confirmText="Import"
      />
      <ConfirmDialog
        isOpen={dialog === 'discard'}
        onClose={() => setDialog('')}
        onConfirm={discard}
        title="Discard this draft?"
        message="Nothing has been saved. You would need to upload the file again."
        confirmText="Discard"
      />
      <ConfirmDialog
        isOpen={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && ed.remove(removing)}
        title="Remove this row?"
        message={`${removing?.label || 'This row'} is taken out of the draft. Your original file is not changed. Rows that depend on it get new problems. You can undo this.`}
        confirmText="Remove row"
      />
    </>
  );
}
