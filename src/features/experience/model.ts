export type Role = 'student' | 'council';
export type Step = 'welcome' | 'role' | 'goals' | 'preview' | 'success' | 'account' | 'complete';
export const steps: Step[] = ['welcome','role','goals','preview','success','account','complete'];
export const interests = {
  student: [['Projects','Build with a team','/student/projects'],['Communities','Find people with shared interests','/student/communities'],['Events','Explore workshops and programmes','/student/events'],['Research','Discover research and mentorship','/student/research'],['Learning','Find learning resources','/student/learning']],
  council: [['Members','Manage the member directory','/council/software-head/members/directory'],['Publishing','Review content before publication','/council/software-head/publishing'],['Events','Organise society events','/council/software-head/events/event-management'],['Tasks','Keep track of council work','/council/software-head/tasks']],
} as const;
export type Progress = {version:1; step:Step; role:Role; goals:string[]; tried:boolean; completed:boolean; direction:1|-1};
export const initial:Progress = {version:1,step:'welcome',role:'student',goals:[],tried:false,completed:false,direction:1};
export type Action = {type:'next'|'back'|'restart'|'try'|'finish'} | {type:'role';role:Role} | {type:'goal';goal:string} | {type:'restore';value:unknown};
export function restore(value:unknown):Progress {
  if(!value || typeof value!=='object') return initial;
  const p=value as Partial<Progress>;
  const role=p.role==='council'?'council':'student';
  return {...initial,role,step:steps.includes(p.step as Step)?p.step!:initial.step,goals:Array.isArray(p.goals)?p.goals.filter(g=>interests[role].some(i=>i[0]===g)):[],tried:p.tried===true,completed:p.completed===true};
}
export function reducer(state:Progress, action:Action):Progress {
  switch(action.type){
    case 'restore': return restore(action.value);
    case 'restart': return {...initial};
    case 'role': return {...state,role:action.role,goals:[],tried:false};
    case 'goal': return {...state,goals:state.goals.includes(action.goal)?state.goals.filter(g=>g!==action.goal):[...state.goals,action.goal]};
    case 'try': return {...state,tried:true};
    case 'finish': return {...state,step:'complete',completed:true};
    case 'next': return {...state,step:steps[Math.min(steps.length-1,steps.indexOf(state.step)+1)],direction:1};
    case 'back': return {...state,step:steps[Math.max(0,steps.indexOf(state.step)-1)],direction:-1};
  }
}
