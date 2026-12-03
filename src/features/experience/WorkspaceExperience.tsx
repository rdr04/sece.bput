'use client';
import {useCallback,useEffect,useReducer,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {Activity,Award,ArrowLeft,ArrowRight,BookOpen,BriefcaseBusiness,CalendarDays,ChartBar,Check,CircleHelp,Code2,FileText,FlaskConical,FolderKanban,GraduationCap,Home,Layers,ListTodo,MessageCircle,Settings,Shield,SlidersHorizontal,UserRound,Users,type LucideIcon} from 'lucide-react';
import studentRoutes from '@/features/student/routes.json';
import softwareRoutes from '@/features/software/routes.json';
import {initial,interests,reducer,steps} from './model';
import {WorkspaceNavigation,type WorkspaceNotification,type WorkspacePanel} from './WorkspaceNavigation';
import {LegacyWorkspace} from '@/features/batches/components/LegacyWorkspace';
import {LegacyWorkspacePreferences} from '@/features/workspaces/LegacyWorkspacePreferences';

declare global {interface Window {SECEMotion?:{to:(el:HTMLElement|null,values:Record<string,number>,preset?:string,done?:()=>void)=>void};__seceWorkspaceNotifications?:()=>WorkspaceNotification[];}}
const guestKey='sece-onboarding-v1';
function read(key:string){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function write(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function workspaceIcon(path:string,label:string):LucideIcon{
  const value=`${path} ${label}`.toLowerCase();
  if(value.includes('setting')||value.includes('preference'))return Settings;
  if(value.includes('profile')||value.includes('identity'))return UserRound;
  if(value.includes('community')||value.includes('member'))return Users;
  if(value.includes('event')||value.includes('calendar'))return CalendarDays;
  if(value.includes('research'))return FlaskConical;
  if(value.includes('learning'))return BookOpen;
  if(value.includes('achievement'))return Award;
  if(value.includes('opportunit'))return BriefcaseBusiness;
  if(value.includes('message')||value.includes('communication'))return MessageCircle;
  if(value.includes('support'))return CircleHelp;
  if(value.includes('security')||value.includes('audit'))return Shield;
  if(value.includes('finance'))return ChartBar;
  if(value.includes('form')||value.includes('task'))return ListTodo;
  if(value.includes('developer')||value.includes('integration'))return Code2;
  if(value.includes('publish'))return Layers;
  if(value.includes('cms')||value.includes('content'))return FileText;
  if(value.includes('project')||value.includes('draft'))return FolderKanban;
  if(value.includes('academic')||value.includes('hod'))return GraduationCap;
  if(value.includes('notification')||value.includes('activity'))return Activity;
  if(value.includes('home')||value.includes('overview'))return Home;
  if(value.includes('ready'))return SlidersHorizontal;
  return FolderKanban;
}

export function WorkspaceExperience({surface}:{surface:string}){
  const pathname=usePathname(),router=useRouter();
  const [progress,dispatch]=useReducer(reducer,initial);
  const [ready,setReady]=useState(false),[onboarding,setOnboarding]=useState(false);
  const [panel,setPanel]=useState<WorkspacePanel>(null);
  const [query,setQuery]=useState(''),[selected,setSelected]=useState(0),[recent,setRecent]=useState<string[]>([]),[saved,setSaved]=useState(true);
  const [recordResults,setRecordResults]=useState<{label:string;path:string;kind:string}[]>([]);
  const [notifications,setNotifications]=useState<WorkspaceNotification[]>([]);
  const dialog=useRef<HTMLDialogElement>(null),stepRef=useRef<HTMLElement>(null),bar=useRef<HTMLSpanElement>(null);
  const keyRef=useRef(guestKey),focusRef=useRef<HTMLElement|null>(null);
  const dashboard=pathname.startsWith('/student')||pathname.startsWith('/council/software-head');
  const council=surface==='software';
  const changePanel=useCallback((next:WorkspacePanel)=>{
    if(next==='search'&&council){
      // Only records already rendered in this council workspace are searchable.
      const rows=Array.from(document.querySelectorAll<HTMLTableRowElement>('#screen tbody tr'));
      setRecordResults(rows.filter(row=>!row.hidden).slice(0,200).map(row=>({label:(row.textContent||'').trim().slice(0,100),path:pathname,kind:'Current table record'})));
    }
    if(next==='notifications')setNotifications(council?window.__seceWorkspaceNotifications?.()||[]:[]);
    setPanel(next);
  },[council,pathname]);
  useEffect(()=>{
    // Account-scoped local preferences for the existing fictional session only.
    let key=council?'sece-onboarding-v1:council-preview':guestKey;
    try{const session=JSON.parse(sessionStorage.getItem('sece-student-session')||'null');if(session?.id)key=`sece-onboarding-v1:${session.id}`}catch{}
    keyRef.current=key;
    const guest=read(guestKey);
    const stored=read(key)||(guest?.role===(council?'council':'student')?guest:null);
    if(!stored&&council)dispatch({type:'role',role:'council'});
    if(stored)dispatch({type:'restore',value:stored});
    setRecent((read('sece-recent-pages')||[]).filter((p:unknown)=>typeof p==='string'&&(p in studentRoutes||p in softwareRoutes)).slice(0,5));
    setReady(true);
    if((pathname==='/welcome'&&!stored?.completed)||(dashboard&&stored?.step==='complete'&&!stored.completed))setOnboarding(true);
  },[pathname,council,dashboard]);
  useEffect(()=>{if(ready)setSaved(write(keyRef.current,progress))},[progress,ready]);
  useEffect(()=>{
    if(!dashboard)return;
    const next=[pathname,...(read('sece-recent-pages')||[]).filter((p:string)=>p!==pathname)].slice(0,5);
    write('sece-recent-pages',next);setRecent(next);
  },[pathname,dashboard]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&dashboard){e.preventDefault();setQuery('');setSelected(0);changePanel('search')}};
    const click=(e:MouseEvent)=>{const target=(e.target as Element).closest('[data-view="Search"],#globalSearch');if(target&&dashboard){e.preventDefault();e.stopPropagation();setQuery('');setSelected(0);changePanel('search')}};
    window.addEventListener('keydown',key);document.addEventListener('click',click,true);
    return()=>{window.removeEventListener('keydown',key);document.removeEventListener('click',click,true)};
  },[dashboard,changePanel]);
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    if(onboarding&&!el.open){focusRef.current=document.activeElement as HTMLElement;el.showModal()}
    if(!onboarding&&el.open){el.close();focusRef.current?.focus()}
  },[onboarding]);
  useEffect(()=>{
    if(!onboarding)return;
    const el=stepRef.current;
    if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.style.translate=`${progress.direction*20}px 0`;el.style.opacity='.7';window.SECEMotion?.to(el,{x:0,opacity:1},'spatial')}
    el?.querySelector('h2')?.focus({preventScroll:true});
    if(bar.current){const value=(steps.indexOf(progress.step)+1)/steps.length;window.SECEMotion?.to(bar.current,{scaleX:value},'smooth');if(!window.SECEMotion)bar.current.style.scale=`${value} 1`}
  },[progress.step,progress.direction,onboarding]);
  const studentRouteLabels:Record<string,string>={'/student/profile/edit':'Edit profile','/student/academic':'Academic information','/student/academic/programme-transfer':'Programme transfer'};
  const routes=council?Object.entries(softwareRoutes).map(([path,v])=>({path,label:v.section+(v.sub?' / '+v.sub:''),kind:'Workspace page'})):Object.entries(studentRoutes).filter(([p])=>p.startsWith('/student')).map(([path,label])=>({path,label:studentRouteLabels[path]||label,kind:'Workspace page'}));
  const results=[...routes,...recordResults].filter(r=>`${r.label} ${r.path}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>query?0:recent.indexOf(b.path)-recent.indexOf(a.path)).slice(0,40);
  const workspaceItems=routes.map(({path,label})=>({path,label,icon:workspaceIcon(path,label)}));
  function legacy(selector:string){document.querySelector<HTMLButtonElement>(selector)?.click()}
  function navigate(path:string){setPanel(null);if(path.startsWith('/council')!==council)window.location.assign(path);else router.push(path)}
  function finish(){write(keyRef.current,{...progress,step:'complete',completed:true});dispatch({type:'finish'});setOnboarding(false);if(!dashboard)navigate(progress.role==='council'?'/council/software-head':'/login')}
  const choices=interests[progress.role];
  const recommended=choices.filter(i=>progress.goals.includes(i[0]));
  function openOnboarding(){setOnboarding(true)}
  const preferenceMode=pathname==='/student/settings'||pathname==='/council/software-head/personal-settings'?'settings':pathname==='/student/personalize'||pathname==='/council/software-head/personalize'?'personalize':null;
  function signIn(path:string){write(keyRef.current,{...progress,step:'complete'});setOnboarding(false);navigate(path)}
  function chooseResult(result:{path:string;label:string;kind:string}){if(result.kind==='Current table record'){setPanel(null);const row=Array.from(document.querySelectorAll<HTMLTableRowElement>('#screen tbody tr')).find(r=>(r.textContent||'').trim().slice(0,100)===result.label);row?.scrollIntoView({block:'center',behavior:'instant'});if(row){row.tabIndex=-1;requestAnimationFrame(()=>row.focus({preventScroll:true}))}}else navigate(result.path)}
  return <div className="sece-experience">
    {dashboard&&<WorkspaceNavigation council={council} pathname={pathname} items={workspaceItems} panel={panel} onPanelChange={changePanel} searchQuery={query} onSearchQueryChange={value=>{setQuery(value);setSelected(0)}} searchResults={results} onSelectSearchResult={chooseResult} selectedResult={selected} onSelectedResultChange={setSelected} notifications={notifications} accountName={council?'Software Head':'Student'} onNewDraft={council?()=>legacy('.topbar .btn.primary'):undefined} onSignOut={!council?()=>legacy('#sign-out'):undefined} onPersonalize={()=>navigate(council?'/council/software-head/personalize':'/student/personalize')} onViewMainPage={()=>router.push('/')}/>}
    {dashboard&&pathname==='/student/portfolio'&&<LegacyWorkspace mode="portfolio"/>}
    {dashboard&&pathname==='/council/software-head/members/csv-import'&&<LegacyWorkspace mode="import"/>}
    {dashboard&&pathname==='/council/software-head/members/import-history'&&<LegacyWorkspace mode="history"/>}
    {dashboard&&pathname==='/student/portfolio'&&<LegacyWorkspace mode="portfolio"/>}
    {dashboard&&pathname==='/council/software-head/members/csv-import'&&<LegacyWorkspace mode="import"/>}
    {dashboard&&pathname==='/council/software-head/members/import-history'&&<LegacyWorkspace mode="history"/>}
    {dashboard&&preferenceMode&&<LegacyWorkspacePreferences surface={council?'software':'student'} mode={preferenceMode}/>}
    {pathname==='/welcome'&&!onboarding&&<div className="sece-shortcuts"><button className="sece-button" onClick={openOnboarding}>{progress.completed?'Edit your preferences':'Continue your introduction'}</button></div>}
    <dialog ref={dialog} className="sece-dialog sece-onboarding" aria-labelledby="onboarding-title" onCancel={()=>setOnboarding(false)}>
      <div className="sece-onboarding-inner"><div className="sece-onboarding-top"><button className="sece-button" aria-label="Previous step" disabled={progress.step==='welcome'} onClick={()=>dispatch({type:'back'})}><ArrowLeft/></button><span className="sece-brand"><img src="/images/a4c6cb95f2a6f5cb6817.webp" alt="SECE"/>SECE.</span><button className="sece-button" onClick={()=>setOnboarding(false)}>Exit</button></div>
      <div className="sece-progress" role="progressbar" aria-label="Introduction progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={steps.indexOf(progress.step)+1}><span ref={bar}/></div>
      <section ref={stepRef} className="sece-step">
      {progress.step==='welcome'&&<><p>Society of Electronics &amp; Communication Engineering</p><h2 id="onboarding-title" tabIndex={-1}>Your next chapter starts here.</h2><p>Find your community, explore opportunities, and make SECE your own.</p><div className="sece-preview"><GraduationCap/><p>A short introduction, tailored to what you want to do. No account needed to explore.</p></div></>}
      {progress.step==='role'&&<><h2 id="onboarding-title" tabIndex={-1}>Let’s start with you.</h2><p>Which workspace would you like to explore? This sets recommendations, not access permissions.</p><div className="sece-options">{(['student','council'] as const).map(role=><button key={role} className="sece-option" aria-pressed={progress.role===role} onClick={()=>dispatch({type:'role',role})}>{role==='student'?<GraduationCap/>:<Shield/>}<span><strong>{role==='student'?'Student':'Council member'}</strong><small>{role==='student'?'Projects, communities, learning and events.':'Publishing, members and society operations preview.'}</small></span>{progress.role===role&&<Check/>}</button>)}</div></>}
      {progress.step==='goals'&&<><h2 id="onboarding-title" tabIndex={-1}>What brings you here?</h2><p>Choose what matters to you. We’ll keep these shortcuts close at hand. This step is optional.</p><div className="sece-options">{choices.map(([label,description])=><button key={label} className="sece-option" aria-pressed={progress.goals.includes(label)} onClick={()=>dispatch({type:'goal',goal:label})}><span><strong>{label}</strong><small>{description}</small></span>{progress.goals.includes(label)&&<Check/>}</button>)}</div></>}
      {progress.step==='preview'&&<><h2 id="onboarding-title" tabIndex={-1}>Try making it yours.</h2><p>Pin a useful destination to your workspace. This changes your local shortcuts immediately.</p><div className="sece-options">{choices.slice(0,3).map(([label,description])=><button className="sece-option" key={label} aria-pressed={progress.goals.includes(label)} onClick={()=>{dispatch({type:'goal',goal:label});dispatch({type:'try'})}}><span><strong>{label}</strong><small>{description}</small></span>{progress.goals.includes(label)&&<Check/>}</button>)}</div><p role="status">{progress.tried?'Your shortcuts are ready to use.':'Choose a shortcut to try the interaction, or skip.'}</p></>}
      {progress.step==='success'&&<><Check aria-hidden="true"/><h2 id="onboarding-title" tabIndex={-1}>You’re off to a great start.</h2><p>{progress.goals.length?`Your ${progress.goals.join(', ')} shortcuts will appear above your dashboard.`:'You can explore the full workspace and choose shortcuts later.'}</p><p>You can change your choices anytime from workspace preferences.</p></>}
      {progress.step==='account'&&<><h2 id="onboarding-title" tabIndex={-1}>Keep your progress.</h2><p>Your choices are saved on this device. {progress.role==='student'?'Use the existing sign-in or activation flow to attach them to your local demo student session.':'The council workspace is a design preview; choosing this role does not verify council membership.'}</p><div className="sece-preview"><p>This website currently uses demo authentication. No real account, identity verification, or cloud preference synchronization is available.</p></div>{progress.role==='student'&&!dashboard&&<div className="sece-options"><button className="sece-button primary" onClick={()=>signIn('/activate')}>Activate a demo student account</button><button className="sece-button" onClick={()=>signIn('/login')}>Sign in to an existing demo account</button></div>}</>}
      {progress.step==='complete'&&<><Check aria-hidden="true"/><h2 id="onboarding-title" tabIndex={-1}>Your space. Your way.</h2><p>Your introduction is complete. Here’s where you can start:</p><div className="sece-preview"><ul>{(recommended.length?recommended:choices.slice(0,2)).map(([label,description])=><li key={label}><strong>{label}</strong> — {description}</li>)}</ul></div></>}
      </section><footer className="sece-onboarding-actions">{progress.step==='welcome'?<a className="sece-action" href="/login">Sign in</a>:<button className="sece-button" onClick={()=>{if(progress.step==='complete')dispatch({type:'restart'});else if(progress.step==='goals'||progress.step==='preview')dispatch({type:'next'});else setOnboarding(false)}}>{progress.step==='complete'?'Start again':progress.step==='goals'||progress.step==='preview'?'Skip this step':'Continue later'}</button>}{progress.step==='complete'?<button className="sece-button primary" onClick={finish}>{dashboard?'Explore your dashboard':progress.role==='student'?'Continue to sign in':'Explore council preview'}<ArrowRight/></button>:<button className="sece-button primary" onClick={()=>dispatch({type:'next'})}>{progress.step==='welcome'?'Get started':'Continue'}<ArrowRight/></button>}</footer><p className="sece-feedback" role="status">{saved?'Only non-sensitive preferences are saved on this device.':'Storage is unavailable. You can continue, but progress may not survive refresh.'}</p></div>
    </dialog>
  </div>;
}
