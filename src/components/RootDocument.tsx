import type {ReactNode} from 'react';
import {Runtime} from './Runtime';

export async function RootDocument({children,surface,fonts=[]}:{children:ReactNode;surface:'website'|'software'|'student'|'cards';fonts?:string[]}){
  const isWorkspacePreview = surface === 'student' || surface === 'software';
  const previewUnavailable = isWorkspacePreview && process.env.NODE_ENV !== 'development';
  const WorkspaceExperience = process.env.NODE_ENV === 'development' && isWorkspacePreview ? (await import('@/features/experience/WorkspaceExperience')).WorkspaceExperience : null;
  return <html lang="en"><head>
    <meta name="color-scheme" content="light"/>
    <link rel="stylesheet" href={`/styles/${surface}.css`}/>
    <link rel="stylesheet" href="/styles/navigation-theme.css"/>
    <link rel="stylesheet" href="/styles/experience.css"/>
    {fonts.map(href=><link key={href} rel="stylesheet" href={href}/>)}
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

