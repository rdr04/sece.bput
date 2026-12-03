import type { Programme, PublicPortfolio, ImportPreview } from '../types/index.ts';
export const admissionYears = [2022, 2023, 2024, 2025, 2026] as const;
export const programmeName = (p: Programme) => p === 'DUAL' ? 'Dual Degree (ECE)' : 'B.Tech (ECE)';
export const programmeDuration = (p: Programme) => p === 'DUAL' ? 5 : 4;
export const parseProgramme = (p?: string): Programme => p === 'DUAL' ? 'DUAL' : 'BTECH';
export function sessionYear(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric' }).formatToParts(now);
  return Number(parts.find(p => p.type === 'year')!.value) - (Number(parts.find(p => p.type === 'month')!.value) < 7 ? 1 : 0);
}
export function academicStage(year: number, programme: Programme, session: number) {
  const stage = session - year + 1, duration = programmeDuration(programme);
  return { stage: Math.max(0, Math.min(stage, duration)), completed: stage > duration,
    label: stage < 1 ? 'Awaiting admission' : stage > duration ? 'Graduated cohort · expected' : `Year ${stage} of ${duration}` };
}
export function filterStudents(students: PublicPortfolio[], query: string, skill: string) {
  const q = query.trim().toLocaleLowerCase();
  return students.filter(s => (skill === 'All' || s.skills.includes(skill)) && [s.displayName, s.tagline, ...s.skills].join(' ').toLocaleLowerCase().includes(q));
}
/** RFC-style quoted fields, BOM, CRLF and text identifiers. No file is uploaded. */
export function validateCsv(csv: string, existing = new Set<string>()): ImportPreview {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false, closed = false;
  const errors: string[] = [];
  if (csv.length > 1_000_000) return { rows: [], errors: ['CSV exceeds the 1 MB limit.'], existing: 0 };
  const text = csv.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else { quoted = false; closed = true; } } else field += c; }
    else if (c === '"' && !field && !closed) quoted = true;
    else if (c === ',' || c === '\n') { row.push(field); field = ''; closed = false; if (c === '\n') { if (row.some(Boolean)) rows.push(row); row = []; } }
    else { if (closed || c === '"') errors.push('Malformed CSV quoting.'); field += c; }
  }
  if (quoted) errors.push('Unclosed quoted field.');
  row.push(field); if (row.some(Boolean)) rows.push(row);
  const header = rows.shift()?.map(v => v.trim());
  if (header?.join(',') !== 'registration_number,full_name') errors.push('Expected header: registration_number,full_name');
  if (!rows.length) errors.push('CSV contains no students.');
  if (rows.length > 5000) errors.push('Import at most 5,000 students at a time.');
  const seen = new Set<string>(); let preserved = 0;
  const parsed = rows.map((r, i) => {
    const registration_number = r[0]?.trim() || '', full_name = r[1]?.trim() || '';
    const key = registration_number.toUpperCase();
    if (r.length !== 2 || !registration_number || !full_name) errors.push(`Row ${i + 2}: both columns are required.`);
    if (registration_number.length > 100 || full_name.length > 200 || /[\u0000-\u001f]/.test(registration_number + full_name)) errors.push(`Row ${i + 2}: invalid length or control characters.`);
    if (/^[=+@]/.test(registration_number) || /^[=+@]/.test(full_name)) errors.push(`Row ${i + 2}: spreadsheet formula values are not allowed.`);
    if (seen.has(key)) errors.push(`Row ${i + 2}: duplicate registration number.`);
    seen.add(key); if (existing.has(key)) preserved++;
    return { registration_number, full_name };
  });
  return { rows: parsed, errors: [...new Set(errors)], existing: preserved };
}
export function safePublicUrl(value: string) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined; } catch { return undefined; }
}
