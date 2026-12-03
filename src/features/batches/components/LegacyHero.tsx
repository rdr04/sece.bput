import Image from 'next/image';
export function LegacyHero() {
  return <section className="ece-building-hero" aria-label="ECE Build"><h1 className="ece-hero-sr">ECE Build.</h1><Image className="ece-hero-art" src="/images/legacy/ece-building.webp" width={1672} height={941} alt="Architectural concept of the ECE building with oversized black ECE and blue italic BUILD typography" priority sizes="100vw" /></section>;
}
