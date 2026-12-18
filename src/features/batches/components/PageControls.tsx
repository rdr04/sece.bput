'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { programmeName } from '../services/model';
import type { Programme } from '../types';
import { Share2 } from 'lucide-react';
export function ProgrammePicker({ programme }: { programme: Programme }) {
  const router = useRouter(), params = useSearchParams();
  return <div className="toolbar"><label>Programme <select value={programme} onChange={e => { const q = new URLSearchParams(params); q.set('programme', e.target.value); q.delete('q'); q.delete('skill'); router.replace(`?${q}`, { scroll: false }); }}>{(['BTECH','DUAL'] as Programme[]).map(p => <option key={p} value={p}>{programmeName(p)}</option>)}</select></label></div>;
}
export function ShareButton() {
  const [message,setMessage] = useState('');
  return <div className="backrow-actions"><button className="circle" aria-label="Share page" onClick={async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); setMessage('Link copied'); } } catch { setMessage('Use the address bar to copy this page link.'); } }}><Share2 aria-hidden="true" size={18} strokeWidth={1.8} /></button><span role="status">{message}</span></div>;
}
export function DirectoryBack({ year, programme }: { year: number; programme: Programme }) {
  const router = useRouter();
  return <button className="back" onClick={() => { try { const saved = JSON.parse(sessionStorage.getItem('sece-legacy-directory') || 'null'); if (saved?.target === location.pathname && history.length > 1) { sessionStorage.setItem('sece-legacy-restore', 'true'); router.back(); return; } } catch {} router.push(`/batches/${year}?programme=${programme}`); }}>← Back to Batch {year}</button>;
}
