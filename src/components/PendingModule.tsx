import Link from 'next/link';
import styles from './PendingModule.module.css';
export function PendingModule({title,portal}:{title:string;portal:string}){
 return <main className={styles.page}><a className={styles.brand} href="/">SECE.</a><section className={styles.card}><p className={styles.eyebrow}>{portal} / UI migration</p><span className={styles.status}>Original interface not supplied</span><h1 className={styles.title}>{title}</h1><p className={styles.copy}>This module is listed in the architecture brief, but has no completed screen in the supplied SECE-Final-UI reference. It is pending UI development. No account, administrative action, or service is connected here.</p><nav className={styles.links}><Link href="/portals">All workspaces</Link><a href="/">Main website</a><a href="/council/software-head">Software Head preview</a><a href="/welcome">Student preview</a></nav></section></main>;
}
