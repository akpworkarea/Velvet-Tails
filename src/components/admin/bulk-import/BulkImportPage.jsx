// Screen 1: template download, file + mode selection, "Check file", recent imports (guide §7.1, §7.7).
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileSpreadsheet } from 'lucide-react';
import { errMsg, blobErrMsg } from '@/services/api';
import { checkImport, downloadTemplate, listImportJobs } from '@/services/importApi';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { PageHeader, Card, Btn, Alert, Toggle, ConfirmDialog, DataTable, Spinner } from '../ui/kit';
import { toast } from '@/utils/toast';
import { CSV_FIELDS, MODES, SHEET_LABELS, buildCheckForm, fileError, formatWhen } from '@/utils/bulkImport';
import { cn } from '@/utils/cn';
import { Stepper, JobStatus } from './parts';

function Picker({ label, hint, accept, file, onPick, drop = false }) {
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files[0]) onPick(e.dataTransfer.files[0]);
      }}
      className={cn(
        'flex items-center gap-3 rounded-console-md border-2 border-dashed cursor-pointer focus-within:ring-2 focus-within:ring-velvet-purple/30',
        drop ? 'p-6' : 'p-3',
        over ? 'border-velvet-purple bg-velvet-lavender' : 'border-velvet-lavender-deep bg-velvet-lavender/40 hover:border-velvet-purple'
      )}
    >
      <FileSpreadsheet className="w-5 h-5 text-velvet-purple shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-extrabold text-velvet-plum truncate">{file ? file.name : label}</span>
        {hint && <span className="block text-xs text-velvet-muted">{hint}</span>}
      </span>
      <input
        type="file"
        accept={accept}
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          if (e.target.files[0]) onPick(e.target.files[0]);
          e.target.value = ''; // lets the same (corrected) file be picked again
        }}
      />
    </label>
  );
}

const counts = (j) => {
  if (j.status === 'done' || j.status === 'failed') {
    const p = j.progress || {};
    return `${p.created || 0} created, ${p.updated || 0} updated, ${p.failed || 0} failed`;
  }
  if (j.status === 'checked') {
    const t = j.summary?.total || {};
    return `Not imported yet: ${t.toCreate || 0} to create, ${t.toUpdate || 0} to update`;
  }
  return j.status === 'importing' ? `${j.progress?.done || 0} of ${j.progress?.total || 0}` : '';
};

export default function BulkImportPage() {
  usePageTitle('Bulk import · Admin');
  const navigate = useNavigate();
  const [source, setSource] = useState('xlsx');
  const [workbook, setWorkbook] = useState(null);
  const [csv, setCsv] = useState({});
  const [images, setImages] = useState(null);
  const [mode, setMode] = useState('A');
  const [updateStock, setUpdateStock] = useState(false);
  const [percent, setPercent] = useState(null); // null = idle
  const [error, setError] = useState(null); // { text, retry?, jobId? }
  const [confirmC, setConfirmC] = useState(false);
  const abort = useRef(null);
  const history = useFetch(() => listImportJobs(), 'import-jobs');

  useEffect(() => () => abort.current?.abort(), []);

  const busy = percent !== null;
  const hasData = source === 'xlsx' ? !!workbook : CSV_FIELDS.some((k) => csv[k]);

  const accept = (file, kind, set) => {
    const problem = fileError(file, kind);
    setError(problem ? { text: problem } : null);
    if (!problem) set(file);
  };

  const switchSource = (next) => {
    setSource(next);
    setWorkbook(null);
    setCsv({});
    setError(null);
  };

  const template = async (format) => {
    try {
      await downloadTemplate(format);
    } catch (e) {
      toast.error(await blobErrMsg(e));
    }
  };

  const run = async () => {
    setError(null);
    setPercent(0);
    abort.current = new AbortController();
    const { signal } = abort.current;
    try {
      const { job } = await checkImport(buildCheckForm({ source, workbook, csv, images, mode, updateStock }), {
        signal,
        onProgress: (e) => e.total && setPercent(Math.round((e.loaded / e.total) * 100)),
      });
      navigate(`/admin/products/bulk-import/${job.id}`);
    } catch (e) {
      if (signal.aborted) return;
      const status = e.response?.status;
      let text = errMsg(e);
      if (status === 403) text = 'Only administrators can use bulk import.';
      if (status === 413) text = 'A file is too large (limit 150MB). Choose a smaller photo ZIP.';
      setError({ text, retry: status === 409, jobId: e.response?.data?.job?.id });
      setPercent(null);
    }
  };

  const submit = () => (mode === 'C' ? setConfirmC(true) : run());

  const columns = [
    { key: 'when', header: 'Uploaded', cell: (j) => <span className="whitespace-nowrap">{formatWhen(j.createdAt)}</span> },
    { key: 'mode', header: 'Mode', cell: (j) => `Mode ${j.mode}` },
    { key: 'format', header: 'Format', cell: (j) => j.format },
    { key: 'status', header: 'Status', cell: (j) => <JobStatus status={j.status} /> },
    { key: 'result', header: 'Result', cell: counts },
    {
      key: 'open',
      header: 'Open',
      align: 'right',
      cell: (j) => (
        <Link className="font-bold text-velvet-purple hover:underline" to={`/admin/products/bulk-import/${j._id}`}>
          Open
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Bulk import">Add many products at once. You review everything before it is saved.</PageHeader>
      <Stepper step={0} />

      {history.data?.length === 0 && (
        <p className="mb-4 text-[13px] text-velvet-muted">
          Upload a filled template, review what was found, import it, then see the results.{' '}
          <button type="button" className="font-bold text-velvet-purple underline" onClick={() => template('xlsx')}>
            Download the template
          </button>
        </p>
      )}

      <Card className="p-5 space-y-6">
        <section>
          <h2 className="font-display font-semibold text-lg text-velvet-plum">1. Get the template</h2>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <Btn onClick={() => template('xlsx')}>
              <Download className="w-4 h-4" aria-hidden="true" />
              Download Excel template
            </Btn>
            <span className="text-xs font-bold text-velvet-muted">Recommended</span>
            <Btn variant="ghost" onClick={() => template('csv')}>Download CSV templates</Btn>
          </div>
          <p className="text-xs text-velvet-muted mt-2">Fill in the tabs you need. Read the “Guide” tab inside the file first. “Existing products” and “Existing variants” list what is already in the shop, with the product codes to copy.</p>
        </section>

        <fieldset disabled={busy} className="space-y-6 min-w-0">
          <section className="space-y-3">
            <h2 className="font-display font-semibold text-lg text-velvet-plum">2. Choose your files</h2>
            {source === 'xlsx' ? (
              <Picker drop label="Drop your Excel file here or click to choose" hint=".xlsx, up to 15 MB" accept=".xlsx" file={workbook} onPick={(f) => accept(f, 'workbook', setWorkbook)} />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {CSV_FIELDS.map((k) => (
                  <Picker key={k} label={`${SHEET_LABELS[k]} CSV`} hint="Optional, up to 10 MB" accept=".csv" file={csv[k]} onPick={(f) => accept(f, 'csv', (x) => setCsv((c) => ({ ...c, [k]: x })))} />
                ))}
              </div>
            )}
            <Btn variant="ghost" size="sm" onClick={() => switchSource(source === 'xlsx' ? 'csv' : 'xlsx')}>
              {source === 'xlsx' ? 'I use CSV files' : 'I use an Excel file'}
            </Btn>
            <Picker label="Photos (optional): choose images.zip" hint="Use this if your sheet lists filenames. Not needed for https:// links. Up to 150 MB." accept=".zip" file={images} onPick={(f) => accept(f, 'images', setImages)} />
            {images && <Btn variant="ghost" size="sm" onClick={() => setImages(null)}>Remove photos</Btn>}
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-semibold text-lg text-velvet-plum">3. Choose what should happen</h2>
            {MODES.map((m) => (
              <label
                key={m.value}
                className={cn('flex items-start gap-3 p-3 rounded-console-md border cursor-pointer', mode === m.value ? 'border-velvet-purple bg-velvet-lavender' : 'border-velvet-line')}
              >
                <input type="radio" name="mode" className="mt-1 accent-velvet-purple" checked={mode === m.value} onChange={() => setMode(m.value)} />
                <span>
                  <span className="block text-[13.5px] font-extrabold text-velvet-plum">
                    {m.title}
                    {m.recommended && <span className="ml-2 rounded-full bg-velvet-golden px-2 text-[11px]">Recommended</span>}
                    {m.risky && <span className="ml-2 rounded-full border border-velvet-plum px-2 text-[11px]">! No review</span>}
                  </span>
                  <span className="block text-xs text-velvet-muted">{m.note}</span>
                </span>
              </label>
            ))}
            {mode !== 'A' && <Toggle checked={updateStock} onChange={setUpdateStock} label="Also update stock of existing products" />}
          </section>
        </fieldset>

        {error && (
          <Alert>
            {error.text}
            {error.retry && (
              <button type="button" className="ml-2 underline font-extrabold" onClick={submit}>Try again</button>
            )}
            {error.jobId && (
              <Link className="ml-2 underline font-extrabold" to={`/admin/products/bulk-import/${error.jobId}`}>Open the checked file</Link>
            )}
          </Alert>
        )}

        {busy &&
          (percent < 100 ? (
            <div role="status">
              <p className="text-xs font-bold mb-1">Uploading… {percent}%</p>
              <progress className="w-full h-2 accent-velvet-purple" value={percent} max="100" aria-label="Upload progress" />
            </div>
          ) : (
            <div role="status" className="text-center">
              <Spinner className="!py-2" />
              <p className="text-[13px] font-bold">Checking the file…</p>
            </div>
          ))}

        <div className="flex justify-end">
          <Btn busy={busy} disabled={!hasData} onClick={submit}>Check file</Btn>
        </div>
      </Card>

      <h2 className="font-display font-semibold text-xl text-velvet-plum mt-8 mb-3">Recent imports</h2>
      {history.error && (
        <Alert className="mb-3">
          {history.error}{' '}
          <button type="button" className="underline" onClick={history.reload}>Retry</button>
        </Alert>
      )}
      <DataTable
        columns={columns}
        rows={history.data || []}
        rowKey="_id"
        loading={history.loading && !history.data}
        caption="Recent imports"
        empty={history.error ? null : <p className="text-[13px] text-velvet-muted">No imports yet.</p>}
      />

      <ConfirmDialog
        isOpen={confirmC}
        onClose={() => setConfirmC(false)}
        onConfirm={run}
        type="warning"
        title="Import without review?"
        message="Updates will be applied immediately with no review. Rows with errors and rows needing a decision are skipped. Continue?"
        confirmText="Continue"
      />
    </>
  );
}
