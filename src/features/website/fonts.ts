import localFont from 'next/font/local';

// Only the entrance's bold face is preloaded. Other weights are fetched on use.
export const soraBold = localFont({ src: '../../../public/fonts/sece/font-10.woff2', weight: '700', display: 'swap', variable: '--font-sece-sora-bold' });
export const sora = localFont({ src: [
  { path: '../../../public/fonts/sece/font-07.woff2', weight: '400' },
  { path: '../../../public/fonts/sece/font-08.woff2', weight: '500' },
  { path: '../../../public/fonts/sece/font-09.woff2', weight: '600' },
  { path: '../../../public/fonts/sece/font-10.woff2', weight: '700' },
], display: 'swap', preload: false, variable: '--font-sece-sora' });
export const bricolage = localFont({ src: [
  { path: '../../../public/fonts/sece/font-01.woff2', weight: '400' },
  { path: '../../../public/fonts/sece/font-02.woff2', weight: '500' },
  { path: '../../../public/fonts/sece/font-03.woff2', weight: '600' },
  { path: '../../../public/fonts/sece/font-04.woff2', weight: '700' },
  { path: '../../../public/fonts/sece/font-05.woff2', weight: '800' },
], display: 'swap', preload: false, variable: '--font-sece-bricolage' });
export const instrument = localFont({ src: '../../../public/fonts/sece/font-06.woff2', weight: '400', style: 'italic', display: 'swap', preload: false, variable: '--font-sece-instrument' });
export const websiteFontVariables = `${soraBold.variable} ${sora.variable} ${bricolage.variable} ${instrument.variable}`;
