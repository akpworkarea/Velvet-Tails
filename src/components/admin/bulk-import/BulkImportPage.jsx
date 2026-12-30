// Screen 1: template download, file + mode selection, "Check file", recent imports (guide §7.1, §7.7).
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileSpreadsheet, X } from 'lucide-react';
import { errMsg, blobErrMsg } from '@/services/api';
import { checkImport, downloadTemplate, listImportJobs } from '@/services/importApi';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { PageHeader, Card, Btn, Alert, Toggle, ConfirmDialog, Spinner } from '../ui/kit';
import { toast } from '@/utils/toast';
import { CSV_FIELDS, MODES, SHEET_LABELS, buildCheckForm, fileError, formatWhen, pickBySheet } from '@/utils/bulkImport';
import { cn } from '@/utils/cn';
import { Stepper, JobStatus } from './parts';
import CountInfo from './CountInfo';
import Records from './Records';

function Picker({ label, hint, accept, file, onPick, onRemove, drop = false }) {
  const [over, setOver] = useState(false);
  return (
    <div className="relative min-w-0">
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
        drop ? 'p-4 md:p-6' : 'p-3',
        'h-full min-h-[64px]',
        file && '!border-solid pr-14',
        over ? 'border-velvet-purple bg-velvet-lavender' : 'border-velvet-lavender-deep bg-velvet-lavender/40 hover:border-velvet-purple'
      )}
    >
      <FileSpreadsheet className="w-5 h-5 text-velvet-purple shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-extrabold text-velvet-plum break-words">{file ? file.name : label}</span>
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
    {file && (
      // outside the label, so removing never opens the file chooser
      <button
        type="button"
        aria-label={`Remove ${file.name}`}
        title="Remove this file"
        onClick={onRemove}
        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex w-11 h-11 items-center justify-center rounded-full text-velvet-plum hover:bg-velvet-lavender-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/40"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>
    )}
    </div>
  );
}

const counts = (j) => {
  if (j.status === 'done' || j.status === 'failed') {
    const p = j.progress || {};
    const text = `${p.created || 0} created, ${p.updated || 0} updated, ${p.failed || 0} failed`;
    // imports made before this change have no per-type numbers
    return p.bySheet ? <CountInfo label="Created by type" counts={pickBySheet(p.bySheet, 'created')}>{text}</CountInfo> : text;
  }
  if (j.status === 'checked') {
    const t = j.summary?.total || {};
    const text = `Not imported yet: ${t.toCreate || 0} to create, ${t.toUpdate || 0} to update`;
    return <CountInfo label="To create by type" counts={pickBySheet(j.summary?.bySheet, 'toCreate')}>{text}</CountInfo>;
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
          <p className="text-[13px] text-velvet-muted mt-1 max-w-3xl">
                       One Excel file with a guide, lists of what’s already in your shop, and blank tabs for your new items.
          </p>
          <div className="grid gap-3 mt-4 md:flex md:items-end">
            <div className="relative">
              <span className="absolute -top-2.5 right-3 z-10 rounded-full bg-velvet-golden px-2 text-[11px] font-extrabold text-velvet-plum">Recommended</span>
              <Btn className="w-full md:w-auto" onClick={() => template('xlsx')}>
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Excel template
              </Btn>
            </div>
            <Btn variant="outline" className="w-full md:w-auto" onClick={() => template('csv')}>
              <Download className="w-4 h-4" aria-hidden="true" />
              Download CSV templates
            </Btn>
          </div>
        </section>

        <fieldset disabled={busy} className="grid grid-cols-1 min-w-0 gap-6 [&>section]:min-w-0 md:grid-cols-2 md:items-start xl:grid-cols-1">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display font-semibold text-lg text-velvet-plum">2. Choose your files</h2>
              <div role="group" aria-label="File type" className="inline-flex rounded-full border border-velvet-line bg-white p-1">
                {[['xlsx', 'Excel'], ['csv', 'CSV']].map(([value, name]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={source === value}
                    onClick={() => source !== value && switchSource(value)}
                    className={cn('min-h-[40px] min-w-[72px] rounded-full px-4 text-[13px] font-extrabold', source === value ? 'bg-velvet-purple text-white' : 'text-velvet-muted hover:text-velvet-plum')}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            {source === 'xlsx' ? (
              <Picker drop label="Drop your Excel file here or click to choose" hint=".xlsx, up to 15 MB" accept=".xlsx" file={workbook} onPick={(f) => accept(f, 'workbook', setWorkbook)} onRemove={() => setWorkbook(null)} />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-3">
                {CSV_FIELDS.map((k) => (
                  <Picker key={k} label={`${SHEET_LABELS[k]} CSV`} hint="Optional, up to 10 MB" accept=".csv" file={csv[k]} onPick={(f) => accept(f, 'csv', (x) => setCsv((c) => ({ ...c, [k]: x })))} onRemove={() => setCsv((c) => ({ ...c, [k]: null }))} />
                ))}
              </div>
            )}
            <Picker label="Photos (optional): choose images.zip" hint="Use this if your sheet lists filenames. Not needed for https:// links. Up to 150 MB." accept=".zip" file={images} onPick={(f) => accept(f, 'images', setImages)} onRemove={() => setImages(null)} />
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

        <div className="flex flex-col md:flex-row md:justify-end">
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
      {history.loading && !history.data ? (
        <Spinner />
      ) : (
        <Records
          columns={columns}
          rows={history.data || []}
          rowKey="_id"
          caption="Recent imports"
          empty={history.error ? null : <p className="text-[13px] text-velvet-muted">No imports yet.</p>}
          renderCard={(j) => (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <strong>{formatWhen(j.createdAt)}</strong>
                <JobStatus status={j.status} />
              </div>
              <p className="text-velvet-muted">Mode {j.mode}, {j.format}</p>
              <div>{counts(j)}</div>
              <Link className="inline-flex min-h-[44px] items-center font-bold text-velvet-purple underline" to={`/admin/products/bulk-import/${j._id}`}>
                Open
              </Link>
            </div>
          )}
        />
      )}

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
