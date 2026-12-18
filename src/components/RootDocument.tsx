import type {ReactNode} from 'react';
import {Runtime} from './Runtime';
import { websiteFontVariables } from '@/features/website/fonts';

export async function RootDocument({children,surface,fonts=[]}:{children:ReactNode;surface:'website'|'software'|'student'|'cards';fonts?:string[]}){
  const isWorkspacePreview = surface === 'student' || surface === 'software';
  const previewUnavailable = isWorkspacePreview && process.env.NODE_ENV !== 'development';
  const WorkspaceExperience = process.env.NODE_ENV === 'development' && isWorkspacePreview ? (await import('@/features/experience/WorkspaceExperience')).WorkspaceExperience : null;
  return <html lang="en" className={surface === 'website' ? websiteFontVariables : undefined} suppressHydrationWarning><head>
    <meta name="color-scheme" content="light"/>
    <link rel="stylesheet" href={`/styles/${surface}.css`}/>
    <link rel="stylesheet" href="/styles/navigation-theme.css"/>
    <link rel="stylesheet" href="/styles/experience.css"/>
    {fonts.filter(href => surface !== 'website' || href !== '/fonts/sece/fonts.css').map(href=><link key={href} rel="stylesheet" href={href}/>)}
    {surface === 'website' && <>
      <link rel="stylesheet" href="/styles/opening.css" />
      <script dangerouslySetInnerHTML={{__html: `document.documentElement.dataset.seceOpening=(location.pathname!=='/'||matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash)?'skip':'pending';window.__seceOpeningFallback=setTimeout(()=>{if(document.documentElement.dataset.seceOpening==='pending')document.documentElement.dataset.seceOpening='done'},3500)`}} />
    </>}
  </head><body data-surface={surface}>
    {previewUnavailable ? (
      <main role="status" style={{maxWidth:640,margin:'12vh auto',padding:24,fontFamily:'sans-serif'}}>
        <h1>Workspace preview unavailable</h1>
        <p>Student and council workspaces are development previews. Production access requires configured server-side authentication and authorization.</p>
      </main>
    ) : (
      <>
        {WorkspaceExperience && <WorkspaceExperience surface={surface}/>}
        {children}
        <Runtime surface={surface}/>
      </>
    )}
  </body></html>;
}

