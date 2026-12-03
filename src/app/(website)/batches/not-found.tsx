import Link from 'next/link';
import { LegacyFrame } from '@/features/batches/components/LegacyFrame';
export default function NotFound() { return <LegacyFrame><section className="section"><div className="eyebrow">SECE / LEGACY</div><h1>Story <em>unavailable.</em></h1><p>This page is not available for public viewing.</p><Link href="/batches" className="pill dark">Explore the generations ?</Link></section></LegacyFrame>; }
