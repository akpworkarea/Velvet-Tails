// Job page: renders from job.status alone, so refresh / shared links work. Polls while importing (guide §3, §7.5).
import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { errMsg } from '@/services/api';
import { getImportJob } from '@/services/importApi';
import usePageTitle from '@/hooks/usePageTitle';
import { PageHeader, Card, Btn, Alert, Spinner } from '../ui/kit';
import { Stepper } from './parts';
import CountInfo from './CountInfo';
import BackLink from './BackLink';
import { pickBySheet } from '@/utils/bulkImport';
import ReviewScreen from './ReviewScreen';
import DoneScreen from './DoneScreen';

export const POLL_MS = 2000;

const loadError = (e) => {
  const status = e.response?.status;
  if (status === 404 || status === 400) return 'This import no longer exists. Imports are kept for about 30 days.';
  if (status === 403) return 'Only administrators can use bulk import.';
  return errMsg(e);
};

function Progress({ job, failures }) {
  const p = job.progress || {};
  return (
    <>
      <BackLink />
      <PageHeader title="Importing…">Mode {job.mode}</PageHeader>
      <Stepper step={2} />
      <Card className="p-6 space-y-4">
        {/* no value = indeterminate bar */}
        <progress className="w-full h-3 accent-velvet-purple" aria-label="Import progress" {...(p.total ? { value: p.done || 0, max: p.total } : {})} />
        <p className="font-bold" role="status">{p.total ? `${p.done || 0} of ${p.total}` : 'Starting…'}</p>
        <dl className="grid gap-2 text-[13px] md:flex md:flex-wrap md:gap-x-6">
          {['created', 'updated', 'unchanged', 'skipped', 'failed'].map((k) => (
            <div key={k} className="flex gap-1.5">
              <dt className="capitalize text-velvet-muted">{k}</dt>
              <dd className="font-extrabold tabular-nums">{p[k] || 0}</dd>
              {p[k] > 0 && <CountInfo label={`${k} by type`} counts={pickBySheet(p.bySheet, k)} />}
            </div>
          ))}
        </dl>
        {failures >= 3 && <Alert tone="warning">Reconnecting…</Alert>}
        <p className="text-[13px] text-velvet-muted">
          You can leave this page. The import keeps running on the server. Come back from “Recent imports” to see the result.
        </p>
      </Card>
    </>
  );
}

function Job({ jobId }) {
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [failures, setFailures] = useState(0);

  const load = useCallback(async () => {
    try {
      const next = await getImportJob(jobId, { full: true });
      setJob(next);
      setError('');
    } catch (e) {
      setError(loadError(e));
    }
  }, [jobId]);

  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);

  const importing = job?.status === 'importing';

  useEffect(() => {
    if (!importing) return undefined;
    let timer;
    let stopped = false;
    const poll = async () => {
      try {
        const next = await getImportJob(jobId);
        if (stopped) return;
        setFailures(0);
        setJob(next);
        if (next.status !== 'importing') return;
      } catch (e) {
        if (stopped) return;
        if ([403, 404].includes(e.response?.status)) {
          setJob(null);
          setError(loadError(e));
          return;
        }
        setFailures((n) => n + 1); // network blip: keep polling
      }
      timer = setTimeout(poll, POLL_MS);
    };
    timer = setTimeout(poll, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [importing, jobId]);

  if (!job) {
    if (!error) return <Spinner />;
    return (
      <div className="space-y-3">
        <BackLink />
        <Alert>{error}</Alert>
        <Btn variant="outline" onClick={load}>Try again</Btn>
      </div>
    );
  }

  if (job.status === 'checked') return <ReviewScreen job={job} onJob={setJob} reload={load} />;
  if (job.status === 'importing') return <Progress job={job} failures={failures} />;
  if (job.status === 'done' || job.status === 'failed') return <DoneScreen job={job} />;
  return (
    <div className="space-y-3">
      <BackLink />
      <Alert tone="warning">This draft was discarded.</Alert>
    </div>
  );
}

export default function BulkImportJobPage() {
  usePageTitle('Bulk import · Admin');
  const { jobId } = useParams();
  return <Job key={jobId} jobId={jobId} />;
}
