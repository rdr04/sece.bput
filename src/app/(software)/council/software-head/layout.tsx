import type {ReactNode} from 'react';
import {RootDocument} from '@/components/RootDocument';
import {SoftwareShell} from '@/features/software/SoftwareShell';
import fonts from '@/features/software/fonts.json';
export const metadata={title:'Software Head · SECE UI Preview',robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){return <RootDocument surface="software" fonts={fonts}><SoftwareShell/>{children}</RootDocument>}