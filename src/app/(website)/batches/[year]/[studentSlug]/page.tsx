import { notFound } from 'next/navigation';
import { LegacyFrame } from '@/features/batches/components/LegacyFrame';
import { StudentPortfolio } from '@/features/batches/components/StudentPortfolio';
import { getPublishedPortfolio } from '@/features/batches/services/published';
import { admissionYears } from '@/features/batches/services/model';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{year:string;studentSlug:string}> }) {
  const {year,studentSlug} = await params; const student = await getPublishedPortfolio(Number(year),studentSlug);
  return { title: student ? `${student.displayName} ? SECE Legacy` : 'Portfolio unavailable ? SECE', robots: student ? undefined : {index:false,follow:false} };
}
export default async function Page({ params }: { params: Promise<{year:string;studentSlug:string}> }) {
  const {year,studentSlug} = await params;
  if (!admissionYears.some(y => String(y) === year) || !/^[a-z][a-z0-9-]{1,79}$/.test(studentSlug)) notFound();
  const student = await getPublishedPortfolio(Number(year),studentSlug); if (!student) notFound();
  return <LegacyFrame key={student.slug}><StudentPortfolio student={student}/></LegacyFrame>;
}
