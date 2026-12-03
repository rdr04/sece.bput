import { notFound } from 'next/navigation';
import { LegacyFrame } from '@/features/batches/components/LegacyFrame';
import { BatchPage } from '@/features/batches/components/BatchPage';
import { getPublishedBatch } from '@/features/batches/services/published';
import { admissionYears, parseProgramme, sessionYear } from '@/features/batches/services/model';
export const dynamic = 'force-dynamic';
export async function generateMetadata({params}:{params:Promise<{year:string}>}) { return { title: `Batch ${(await params).year} ? SECE Legacy` }; }
export default async function Page({params,searchParams}:{params:Promise<{year:string}>;searchParams:Promise<{programme?:string}>}) {
  const {year} = await params; if (!admissionYears.some(y => String(y) === year)) notFound();
  const batch = await getPublishedBatch(Number(year),parseProgramme((await searchParams).programme));
  return <LegacyFrame key={`${year}-${batch.programme}`}><BatchPage batch={batch} session={sessionYear()}/></LegacyFrame>;
}
