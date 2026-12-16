// "What I changed": the change log of a draft (GET /jobs/:id/edits, guide 5.13).
import React from 'react';
import useFetch from '@/hooks/useFetch';
import { getEdits } from '@/services/importApi';
import { Card, Alert, Spinner } from '../ui/kit';
import { describeEdit, formatWhen } from '@/utils/bulkImport';

export default function HistoryPanel({ jobId, version }) {
  const { data, loading, error } = useFetch(() => getEdits(jobId), `${jobId}:${version}`);
  return (
    <Card className="p-4 mb-4">
      <h2 className="font-display font-semibold text-lg text-velvet-plum mb-2">What I changed</h2>
      {error && <Alert>{error}</Alert>}
      {loading && !data && <Spinner className="!py-4" />}
      {data && (data.edits.length === 0 ? (
        <p className="text-[13px] text-velvet-muted">No changes yet.</p>
      ) : (
        <ol className="space-y-1 text-[13px]">
          {data.edits.map((e, n) => (
            <li key={n}>
              <span className="text-velvet-muted tabular-nums">{formatWhen(e.at)} </span>
              {describeEdit(e)}
            </li>
          ))}
        </ol>
      ))}
    </Card>
  );
}
