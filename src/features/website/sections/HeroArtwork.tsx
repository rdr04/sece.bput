'use client';

import Image from 'next/image';
import { useState } from 'react';

/** Keep the supplied local artwork usable even when an external photo fails before runtime mounts. */
export function HeroArtwork({ src, fallback }: { src: string; fallback: string }) {
  const [failed, setFailed] = useState(false);
  return <Image src={failed ? fallback : src} alt="" width={900} height={700}
    sizes="(max-width: 820px) 35vw, 20vw" loading="eager"
    onError={() => { if (!failed) setFailed(true); }} />;
}
