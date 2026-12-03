import type {ReactNode} from 'react';
import {RootDocument} from '@/components/RootDocument';
import fonts from '@/features/cards/fonts.json';
export const metadata={title:'Council Card Artwork · SECE',robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){return <RootDocument surface="cards" fonts={fonts}>{children}</RootDocument>}