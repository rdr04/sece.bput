import styles from './content-state.module.css';
export type PlaceholderKind = 'image' | 'portrait' | 'card' | 'text' | 'faculty' | 'student' | 'project' | 'event' | 'blog' | 'achievement' | 'gallery' | 'social' | 'research' | 'table' | 'workspace';
/** Static placeholders are empty content, never records and never perpetual loading. */
export function ContentPlaceholder({ kind = 'card', loading = false }: { kind?: PlaceholderKind; loading?: boolean }) {
  const portrait = ['portrait', 'faculty', 'student'].includes(kind);
  const text = ['text', 'table', 'achievement', 'research'].includes(kind);
  return <div className={styles.placeholder} data-loading={loading || undefined} data-kind={kind} aria-hidden="true">
    {!text && <div className={`${styles.surface} ${portrait ? styles.portrait : styles.image}`} />}
    <div className={styles.copy}><div className={`${styles.surface} ${styles.line}`} /><div className={`${styles.surface} ${styles.line}`} /><div className={`${styles.surface} ${styles.short}`} /></div>
  </div>;
}
export function ContentState({ kind = 'card', className, count = 3, loading = false, message }: { kind?: PlaceholderKind; className?: string; count?: number; loading?: boolean; message?: string }) {
  return <div aria-busy={loading}><div className={className}>{Array.from({ length: count }, (_, i) => <ContentPlaceholder key={i} kind={kind} loading={loading} />)}</div><p className={styles.notice} role="status">{message || (loading ? 'Loading content?' : 'Awaiting published content.')}</p></div>;
}
