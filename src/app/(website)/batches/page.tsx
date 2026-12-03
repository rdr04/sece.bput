import { Suspense } from 'react';
import { LegacyFrame } from '@/features/batches/components/LegacyFrame';
import { LegacyHero } from '@/features/batches/components/LegacyHero';
import { BatchSelector } from '@/features/batches/components/BatchSelector';
import { getPublishedBatch } from '@/features/batches/services/published';
import { admissionYears, sessionYear } from '@/features/batches/services/model';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'SECE Legacy ? Every engineer has a story', description: 'The SECE digital yearbook. Explore our generations of Electronics & Communication Engineering.' };
export default async function Page() {
  const batches = await Promise.all(admissionYears.flatMap(year => [getPublishedBatch(year,'BTECH'),getPublishedBatch(year,'DUAL')]));
  return <LegacyFrame><LegacyHero/><Suspense><BatchSelector batches={batches} session={sessionYear()}/></Suspense></LegacyFrame>;
}
