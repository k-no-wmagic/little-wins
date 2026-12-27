// Which tasks suit a given moment
export const JOBS={sitting:'Mostly sitting',standing:'Mostly standing',physical:'Physical work',driving:'Driving',home:'At home'};
const anywhere=['Breathing','Eyes','Jaw','Relaxation','Grounding','Anxiety','My tasks'];
const sets={
  sitting:['Feel good','Move a little','Clear your space','Neck','Shoulders','Wrists','Fingers','Hands','Posture','Spine','Hips','Knees','Legs','Ankles','Reset','Micro-mobility'],
  standing:['Move a little','Neck','Shoulders','Legs','Ankles','Feet','Posture','Reset'],
  physical:['Shoulders','Spine','Reset','Micro-mobility']
};
const floor=/hands and knees|child.s pose|forward fold|bottle or ball|deep squat/i;
const inside=(m,start,end)=>start<=end?m>=start&&m<end:m>=start||m<end;
const minutes=text=>{const [h,m]=text.split(':').map(Number);return h*60+m};

// 'sleep', 'work' or 'free'
export function period(r,at){
  const m=at.getHours()*60+at.getMinutes(),start=minutes(r.workStart),end=minutes(r.workEnd);
  if(inside(m,start,end)){
    const shift=new Date(at);
    if(start>end&&m<end)shift.setDate(shift.getDate()-1); // night shift began yesterday
    if(r.days.includes(shift.getDay())&&r.dayOff!==shift.toDateString())return 'work';
  }
  return inside(m,minutes(r.sleep),minutes(r.wake))?'sleep':'free';
}

export function tasksFor(r,tasks,at){
  if(!r?.saved)return tasks;
  const when=period(r,at);
  if(when==='sleep')return [];
  if(when==='free'||!r.jobs.length||r.jobs.includes('home'))return tasks;
  if(r.jobs.includes('driving'))return tasks
    .filter(t=>['Breathing','Shoulders','Neck','Wrists','Jaw'].includes(t.category)&&!/eyes|look|close|backbend/i.test(t.title))
    .map(t=>({...t,title:'When parked: '+t.title}));
  const ok=new Set([...anywhere,...r.jobs.flatMap(j=>sets[j]||[])]);
  return tasks.filter(t=>ok.has(t.category)&&!floor.test(t.title));
}
