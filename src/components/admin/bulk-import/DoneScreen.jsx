// Screen 4: counters, results table with update audit trail, report download (guide §7.6).
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download } from 'lucide-react';
import { blobErrMsg } from '@/services/api';
import { downloadReport } from '@/services/importApi';
import { PageHeader, Card, Btn, Alert, Pager } from '../ui/kit';
import Tabs from '../ui/Tabs';
import { toast } from '@/utils/toast';
import { Stepper, OutcomeChip, Tile, RowRef, Changes } from './parts';
import CountInfo from './CountInfo';
import BackLink from './BackLink';
import useLayout from './useLayout';
import Records from './Records';
import ActionBar from './ActionBar';
import { countBySheet, pickBySheet } from '@/utils/bulkImport';
import { cn } from '@/utils/cn';

const PER_PAGE = 50;
const COUNTERS = ['created', 'updated', 'unchanged', 'skipped', 'failed', 'not-imported'];
const title = (s) => (s === 'not-imported' ? 'Not imported' : s[0].toUpperCase() + s.slice(1));

export default function DoneScreen({ job }) {
  const navigate = useNavigate();
  const { mobile, desktop } = useLayout();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const results = job.results || [];
  const list = filter === 'all' ? results : results.filter((r) => r.outcome === filter);
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const failed = job.status === 'failed';
  // counted from the same list that is shown below, so a counter and its filter always agree
  const stats = COUNTERS.map((key) => {
    const rows = results.filter((r) => r.outcome === key);
    const saved = key === 'not-imported' ? 'notImported' : key;
    return {
      key,
      value: results.length ? rows.length : job.progress?.[saved] || 0,
      counts: results.length ? countBySheet(rows) : pickBySheet(job.progress?.bySheet, saved),
    };
  }).filter((s) => s.key !== 'not-imported' || s.value > 0);

  const report = async () => {
    try {
      await downloadReport(job.id);
    } catch (e) {
      toast.error(await blobErrMsg(e));
    }
  };

  const columns = [
    { key: 'row', header: 'Tab / row', width: 160, cell: (r) => <RowRef item={r} /> },
    { key: 'label', header: 'Item', width: '35%', cell: (r) => <strong>{r.label}</strong> },
    { key: 'outcome', header: 'Result', width: 140, cell: (r) => <OutcomeChip value={r.outcome} /> },
    {
      key: 'details',
      header: 'Details',
      cell: (r) => (
        <div>
          {r.message}
          {r.changes?.length > 0 && (
            <button type="button" aria-expanded={open === r.id} className="block text-xs font-bold text-velvet-purple underline" onClick={() => setOpen(open === r.id ? null : r.id)}>
              {open === r.id ? 'Hide' : 'Show'} {r.changes.length} change{r.changes.length > 1 ? 's' : ''}
            </button>
          )}
        </div>
      ),
    },
  ];

  const card = (r) => (
    <div className="space-y-1">
      <strong className="block">{r.label}</strong>
      <span className="flex flex-wrap items-center gap-1.5">
        <OutcomeChip value={r.outcome} />
        <RowRef item={r} />
      </span>
      {columns[3].cell(r)}
    </div>
  );

  return (
    <>
      <BackLink />
      <PageHeader title={failed ? 'Import failed' : 'Import finished'}>
        {(job.fileNames || []).join(' + ')} · Mode {job.mode}
      </PageHeader>
      <Stepper step={3} />
      {failed && (
        <Alert className="mb-4">
          {`${job.error || 'The import stopped.'}\nRows already created are saved. Check the file again to import the rest; created rows will show as “already exists”.`}
        </Alert>
      )}
      <div className={cn('grid gap-2 mb-4', desktop ? 'grid-cols-5' : 'grid-cols-3')}>
        {stats.map((s) => (
          <Tile
            key={s.key}
            label={title(s.key)}
            value={s.value}
            info={<CountInfo label={`${title(s.key)} by type`} counts={s.counts} />}
          />
        ))}
      </div>
      <Tabs
        variant="pills"
        items={['all', ...stats.map((s) => s.key)].map((f) => ({ value: f, label: title(f) }))}
        value={filter}
        onChange={(f) => {
          setFilter(f);
          setPage(1);
        }}
      />
      <Records
        renderCard={card}
        columns={columns}
        rows={list.slice((page - 1) * PER_PAGE, page * PER_PAGE)}
        rowKey="id"
        caption="Import results"
        renderRowAfter={(r) => (open === r.id ? <Changes changes={r.changes} /> : null)}
        empty={<Card className="p-6 text-center text-[13px] text-velvet-muted">No results to show.</Card>}
      />
      <Pager page={page} totalPages={totalPages} onPage={setPage} />
      <ActionBar>
        <Btn variant="outline" aria-label="Download report" onClick={report}>
          <Download className="w-4 h-4" aria-hidden="true" />
          {mobile ? 'Report' : 'Download report'}
        </Btn>
        <Link to="/admin/products" className="font-bold text-velvet-purple underline">View products</Link>
        <Btn onClick={() => navigate('/admin/products/bulk-import')}>Start another import</Btn>
      </ActionBar>
    </>
  );
}
