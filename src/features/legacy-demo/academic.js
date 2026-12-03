/* Shared, fictional, same-origin prototype store. NOT authentication or a production database. */
(() => {
const KEY='sece-final-ui-demo-v2';
const initial=[{id:'DEMO001',name:'Sample Dual Student',status:'Eligible',admission:2024,programme:'DUAL',originalProgramme:'DUAL',public:false},{id:'DEMO002',name:'Sample BTech Student',status:'Activated',admission:2025,programme:'BTECH',originalProgramme:'BTECH',public:true},{id:'DEMO003',name:'Sample Suspended Student',status:'Suspended',admission:2026,programme:'BTECH',originalProgramme:'BTECH',public:false},{id:'DEMO004',name:'Sample Graduating Student',status:'Activated',admission:2023,programme:'BTECH',originalProgramme:'BTECH',public:true},{id:'DEMO2026B01',name:'Sample BTech One',status:'Eligible',admission:2026,programme:'BTECH',originalProgramme:'BTECH',public:false},{id:'DEMO2026B02',name:'Sample BTech Two',status:'Eligible',admission:2026,programme:'BTECH',originalProgramme:'BTECH',public:false}];
const clone=o=>JSON.parse(JSON.stringify(o));
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
function write(s){localStorage.setItem(KEY,JSON.stringify(s));}
function normalize(s){s.members??=[];for(const member of s.members){member.id=String(member.id||'').trim().toUpperCase()}for(const member of initial){if(!s.members.some(x=>x.id===member.id))s.members.push(clone(member))}s.imports??=[];s.audit??=[];s.transfers??=[];s.progression??=[];return s}
function load(){const s=normalize(read());write(s);return s}
function find(id){const normalized=String(id||'').trim().toUpperCase();return load().members.find(x=>x.id===normalized)||null}
function session(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'numeric'}).formatToParts(now).map(x=>[x.type,x.value]));return +p.year-(+p.month<7?1:0)}
const duration=p=>p==='DUAL'?5:4;
const degree=p=>p==='DUAL'?'Dual Degree':'B.Tech';
function year(m,y=session()){return y-m.admission+1}
function classification(m,y=session()){if(m.graduatedAt && y>=+m.graduatedAt.slice(0,4))return 'Alumni';let n=year(m,y);return n<1?'Awaiting admission':n>duration(m.programme)?'Graduation pending':'Year '+n}
function batch(m){return `${m.admission}–${m.admission+duration(m.programme)}`}
function audit(s,actor,action,item,note=''){s.audit.unshift({time:new Date().toISOString(),actor,action,item,note});}
function mayRequest(m,s){return !!m&&m.status==='Activated'&&m.programme==='DUAL'&&!m.graduatedAt&&year(m)===3&&!s.transfers.some(t=>t.student===m.id&&t.status==='Pending')}
function request(id,reason,reference){let s=load(),m=s.members.find(x=>x.id===id);if(!mayRequest(m,s))throw Error('Only active third-year Dual Degree students without a pending request are eligible.');if(!reason.trim()||!reference.trim())throw Error('Enter a reason and fictional approval reference.');s.transfers.unshift({id:crypto.randomUUID?.()||String(Date.now()),student:id,from:'DUAL',to:'BTECH',reason:reason.trim().slice(0,500),reference:reference.trim().slice(0,100),status:'Pending',createdAt:new Date().toISOString()});audit(s,'Student (demo)','Transfer requested',id,'Dual Degree → B.Tech');write(s);}
window.SECEAcademic={KEY,initial,load,read,write,normalize,find,session,duration,degree,year,classification,batch,audit,mayRequest,request};
})();
