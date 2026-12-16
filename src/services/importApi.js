// src/services/importApi.js – admin bulk product import (see BULK_IMPORT_FRONTEND_GUIDE.md §5)
import api, { refreshAccessToken, setAccessToken } from './api.js';

const BASE = '/admin/import';

export const listImportJobs = async () => (await api.get(`${BASE}/jobs`)).data.jobs || [];

export const getImportJob = async (id, { full = false } = {}) =>
  (await api.get(`${BASE}/jobs/${id}`, { params: full ? { full: 1 } : undefined })).data.job;

/** Returns { status, job }: 201 = checked (modes A/B), 202 = already importing (mode C) */
export const checkImport = async (formData, { onProgress, signal } = {}) => {
  // Get a fresh token first, so a large upload is not rejected half way and sent twice
  try {
    setAccessToken(await refreshAccessToken());
  } catch {
    /* the normal 401 handling takes over */
  }
  const res = await api.post(`${BASE}/check`, formData, { onUploadProgress: onProgress, signal, timeout: 0 });
  return { status: res.status, job: res.data.job };
};

export const commitImport = async (id, body) => (await api.post(`${BASE}/jobs/${id}/commit`, body)).data.job;

export const discardImport = (id) => api.delete(`${BASE}/jobs/${id}`);

/* Downloads need the Authorization header, so fetch as a blob and save it */
const saveBlob = async (path, params, fallbackName) => {
  const res = await api.get(path, { params, responseType: 'blob' });
  const header = res.headers?.['content-disposition'] || '';
  const name = /filename="?([^";]+)"?/i.exec(header)?.[1] || fallbackName;
  const url = URL.createObjectURL(res.data);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const downloadTemplate = (format) =>
  saveBlob(`${BASE}/template`, { format }, format === 'csv' ? 'bulk-import-csv-templates.zip' : 'bulk-import-template.xlsx');

export const downloadReport = (id) => saveBlob(`${BASE}/jobs/${id}/report.csv`, undefined, `import-report-${id}.csv`);

/* ---- On-screen fixing (guide 5.8 to 5.16). Every call returns the "edit response" ---- */
export const editRows = async (id, edits, baseVersion) =>
  (await api.patch(`${BASE}/jobs/${id}/rows`, { edits, baseVersion })).data;

export const addRow = async (id, sheet, cells, baseVersion) =>
  (await api.post(`${BASE}/jobs/${id}/rows`, { sheet, cells, baseVersion })).data;

export const deleteRow = async (id, sheet, row, baseVersion) =>
  (await api.delete(`${BASE}/jobs/${id}/rows/${sheet}/${row}`, { params: { baseVersion } })).data;

export const updateSettings = async (id, patch, baseVersion) =>
  (await api.patch(`${BASE}/jobs/${id}/settings`, { ...patch, baseVersion })).data;

export const getEdits = async (id) => (await api.get(`${BASE}/jobs/${id}/edits`)).data;

export const downloadCorrected = (id, format) =>
  saveBlob(`${BASE}/jobs/${id}/corrected-file`, undefined, format === 'csv' ? 'corrected-csv-files.zip' : 'corrected-bulk-import.xlsx');

// The schema never changes, so keep it for the whole session
let schemaPromise = null;
export const getSchema = () => {
  if (!schemaPromise) {
    schemaPromise = api.get(`${BASE}/schema`).then((r) => r.data).catch((e) => {
      schemaPromise = null;
      throw e;
    });
  }
  return schemaPromise;
};

export const getCatalog = async () => (await api.get(`${BASE}/catalog`)).data;
