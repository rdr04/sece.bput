'use client';
import { useRef, type ReactNode } from 'react';
import { useLegacyMotion } from '../hooks/useLegacyMotion';
import '../styles/legacy.css';
export function LegacyFrame({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null); useLegacyMotion(root);
  return <div className="sece-legacy" ref={root}><div className="wrap legacy-content">{children}</div></div>;
}
