// Screen 4: counters, results table with update audit trail, report download (guide §7.6).
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download } from 'lucide-react';
import { blobErrMsg } from '@/services/api';
import { downloadReport } from '@/services/importApi';
import { PageHeader, Card, Btn, Alert, Pager, DataTable } from '../ui/kit';
import Tabs from '../ui/Tabs';
import { toast } from '@/utils/toast';
import { Stepper, OutcomeChip, Tile, RowRef, Changes } from './parts';

const PER_PAGE = 50;
const FILTERS = ['all', 'created', 'updated', 'skipped', 'failed'];
const COUNTERS = ['created', 'updated', 'unchanged', 'skipped', 'failed'];
const title = (s) => s[0].toUpperCase() + s.slice(1);

export default function DoneScreen({ job }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const results = job.results || [];
  const list = filter === 'all' ? results : results.filter((r) => r.outcome === filter);
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const failed = job.status === 'failed';

  const report = async () => {
    try {
      await downloadReport(job.id);
    } catch (e) {
      toast.error(await blobErrMsg(e));
    }
  };

  const columns = [
    { key: 'row', header: 'Tab / row', cell: (r) => <RowRef item={r} /> },
    { key: 'label', header: 'Item', cell: (r) => <strong>{r.label}</strong> },
    { key: 'outcome', header: 'Result', cell: (r) => <OutcomeChip value={r.outcome} /> },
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

  return (
    <>
      <PageHeader title={failed ? 'Import failed' : 'Import finished'}>
        {(job.fileNames || []).join(' + ')} · Mode {job.mode}
      </PageHeader>
      <Stepper step={3} />
      {failed && (
        <Alert className="mb-4">
          {`${job.error || 'The import stopped.'}\nRows already created are saved. Check the file again to import the rest; created rows will show as “already exists”.`}
        </Alert>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        {COUNTERS.map((k) => <Tile key={k} label={title(k)} value={job.progress?.[k]} />)}
      </div>
      <Tabs
        variant="pills"
        items={FILTERS.map((f) => ({ value: f, label: title(f) }))}
        value={filter}
        onChange={(f) => {
          setFilter(f);
          setPage(1);
        }}
      />
      <DataTable
        columns={columns}
        rows={list.slice((page - 1) * PER_PAGE, page * PER_PAGE)}
        rowKey="id"
        caption="Import results"
        renderRowAfter={(r) => (open === r.id ? <Changes changes={r.changes} /> : null)}
        empty={<Card className="p-6 text-center text-[13px] text-velvet-muted">No results to show.</Card>}
      />
      <Pager page={page} totalPages={totalPages} onPage={setPage} />
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-5">
        <Btn variant="outline" onClick={report}>
          <Download className="w-4 h-4" aria-hidden="true" />
          Download report
        </Btn>
        <Link to="/admin/products" className="font-bold text-velvet-purple underline">View products</Link>
        <Btn onClick={() => navigate('/admin/products/bulk-import')}>Start another import</Btn>
      </div>
    </>
  );
}
