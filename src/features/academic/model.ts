export type Programme='BTECH'|'DUAL';
export interface Member { id:string; name:string; status:'Eligible'|'Activated'|'Suspended'; admission:number; programme:Programme; originalProgramme:Programme; public:boolean; graduatedAt?:string; }
export interface Transfer {id:string;student:string;status:'Pending'|'Approved'|'Rejected';}
export interface DemoRegistry {members:Member[];transfers:Transfer[];}
export const STORE_KEY='sece-final-ui-demo-v2';
export function academicSession(now=new Date()):number {
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'numeric'}).formatToParts(now);
 const year=Number(parts.find(p=>p.type==='year')!.value),month=Number(parts.find(p=>p.type==='month')!.value);
 return year-(month<7?1:0);
}
export const duration=(p:Programme)=>p==='DUAL'?5:4;
export const degree=(p:Programme)=>p==='DUAL'?'Dual Degree':'B.Tech';
export const academicYear=(m:Member,session=academicSession())=>session-m.admission+1;
export function classification(m:Member,session=academicSession()){
 if(m.graduatedAt&&session>=Number(m.graduatedAt.slice(0,4)))return 'Alumni';
 const year=academicYear(m,session);
 return year<1?'Awaiting admission':year>duration(m.programme)?'Graduation pending':`Year ${year}`;
}
export const batch=(m:Member)=>`${m.admission}–${m.admission+duration(m.programme)}`;
export function mayRequest(m:Member,transfers:Transfer[],session=academicSession()){
 return m.status==='Activated'&&m.programme==='DUAL'&&!m.graduatedAt&&academicYear(m,session)===3&&!transfers.some(t=>t.student===m.id&&t.status==='Pending');
}
