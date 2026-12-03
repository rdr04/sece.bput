import { ContentState } from '@/components/content-state/ContentPlaceholder';
export default function Loading() { return <section aria-label="Loading page" style={{minHeight:'100svh',padding:'clamp(24px,5vw,72px)'}}><ContentState kind="text" count={1} loading /><ContentState kind="card" count={1} loading /></section>; }
