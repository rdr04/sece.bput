 'use client';
import { ContentState } from '@/components/content-state/ContentPlaceholder';
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <section style={{padding:'clamp(24px,5vw,72px)'}}><h1>Content could not load.</h1><ContentState count={1} message="Please try again. Navigation remains available." /><button type="button" onClick={reset}>Try again</button></section>; }
