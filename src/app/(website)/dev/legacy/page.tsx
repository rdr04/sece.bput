import { notFound } from 'next/navigation';
import Link from 'next/link';
import { LegacyFrame } from '@/features/batches/components/LegacyFrame';
import { StudentPortfolio } from '@/features/batches/components/StudentPortfolio';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'SECE Legacy ? Unapproved profile previews', robots: { index: false, follow: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ profile?: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { requestedPreviews } = await import('@/features/batches/services/requested-previews.dev');
  const { profile } = await searchParams;
  const student = requestedPreviews.find(s => s.slug === profile) || requestedPreviews[0];
  return <LegacyFrame><p className="empty">Unapproved preview. Profile labels supplied by requester; portraits and portfolio content await approval.</p><nav aria-label="Preview profiles">{requestedPreviews.map(s => <Link className="chip" key={s.slug} href={`?profile=${s.slug}`}>{s.displayName}</Link>)}</nav><StudentPortfolio key={student.slug} student={student} /></LegacyFrame>;
}
