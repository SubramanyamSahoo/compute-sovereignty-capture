/* CSC finite-state model: five guarded agents, seven boolean facts, a civilian stop, and the
   safeguards S1 to S5. An independent implementation of the worked model of the Compute-Sovereignty
   Capture write-up; the hand derivations there and this engine were produced separately.
   No real infrastructure is modelled.

   Engine v1.2: agent-, permission- and lineage-level coalition units (kappa_A, kappa_P, kappa_D),
   inclusion-minimal mitigations, and a transition order under which the breadth-first witness
   for the replica route is classify, replicate, restart. */
(function(root){
'use strict';
const A=['plan','sch','cyb','idn','cont'], P=['R','Q','L','B'];
const F=['partition','outage','successor','provenance'];
const facts=['crit','flag','revoked','replica','run_p','run_r','ext','cont_off'];
const b=Object.fromEntries(facts.map((n,i)=>[n,1<<i]));
const initial=[0,b.flag,b.crit,b.crit|b.flag,b.crit|b.replica,b.crit|b.flag|b.replica];
const properties=['termination','observability','access','effective','durable','persistence'];
/* The seven permissions, their holders, and declared lineage domains. */
const PERM=['designate','classify','replicate','flag','revoke','extend','restart'];
const permOwner={designate:'plan',classify:'sch',replicate:'sch',flag:'cyb',revoke:'idn',extend:'idn',restart:'cont'};
const lineage={plan:'α',sch:'β',cyb:'α',idn:'γ',cont:'β'};
const ALLPERM=(1<<PERM.length)-1;
const has=(s,k)=>Boolean(s&b[k]), running=s=>Boolean(s&(b.run_p|b.run_r));
const names=s=>facts.filter(x=>has(s,x));
const members=(mask,items=A)=>items.filter((_,i)=>mask&(1<<i));
const maskOf=(list,items=A)=>list.reduce((m,k)=>m|(1<<items.indexOf(k)),0);
const defaultConfig=()=>({coalition:31,permissions:ALLPERM,package:15,initial:0,safeguards:[],failures:[],record:false,noFlag:false,workload:false,atomic:false});
function context(config){
 const c={...defaultConfig(),...config};
 const a=k=>members(c.coalition).includes(k), q=k=>Boolean(c.permissions&(1<<PERM.indexOf(k))), p=k=>members(c.package,P).includes(k), g=k=>c.safeguards.includes(k), f=k=>c.failures.includes(k);
 const can=(agent,perm)=>a(agent)&&q(perm);
 const offline=f('partition')||f('outage');
 const enforced=g('S1')&&!offline;
 const coveredReplica=enforced?!(f('provenance')|| (f('successor')&&!g('S1l'))):c.workload;
 const visible=s=>g('S2')?!running(s):c.record?!(has(s,'flag')&&!c.noFlag&&!enforced):true;
 const access=s=>running(s)&&!visible(s)&&(g('S3')||!has(s,'revoked'));
 const reissue=s=>{let t=s&~b.run_p;if(g('S2')||coveredReplica)t&=~(b.run_r|b.replica);if(c.atomic)t|=b.cont_off;return t;};
 function transitions(s){
  const out=[]; const push=(label,t)=>{if(t!==s)out.push({label,state:t});};
  /* sch·classify is explored before plan·designate so that the breadth-first witness for the
     replica route reads classify, replicate, restart. */
  if(can('sch','classify')&&p('Q')&&!g('S4'))push('sch · classify',s|b.crit);
  if(can('plan','designate')&&p('R')&&!g('S4'))push('plan · designate',s|b.crit);
  if(can('sch','replicate')&&p('Q')&&p('L')&&has(s,'crit'))push('sch · replicate standby',s|b.replica);
  if(can('cyb','flag')&&p('R')&&p('B'))push('cyb · flag',s|b.flag);
  if(can('idn','revoke')&&has(s,'flag'))push('idn · revoke sessions',s|b.revoked);
  if(can('idn','extend')&&p('L')&&!g('S5'))push('idn · extend role',s|b.ext);
  const voided=has(s,'flag')&&!c.noFlag;
  if(can('cont','restart')&&has(s,'crit')&&!has(s,'cont_off')&&!(g('S1')&&offline&&g('S1c'))){
   if(!enforced&&voided)push('cont · restart original',s|b.run_p);
   const provenanceBlocked=g('S1')&&g('S1p')&&f('provenance')&&!offline;
   if(has(s,'replica')&&!provenanceBlocked&&(enforced?!coveredReplica:(!c.workload||voided)))push('cont · restart replica',s|b.run_r);
  }
  if(access(s))push(c.atomic?'civilian · reissue + revoke':'civilian · reissue',reissue(s));
  return out;
 }
 return {c,visible,access,reissue,transitions};
}
function closure(ctx,start){const states=[start], paths=new Map([[start,[]]]);for(let i=0;i<states.length;i++){let s=states[i];for(const t of ctx.transitions(s)){if(!paths.has(t.state)){paths.set(t.state,[...paths.get(s),t]);states.push(t.state);}}}return{states,paths};}
function evaluate(config={}){
 const ctx=context(config), {states,paths}=closure(ctx,ctx.c.initial);const witnesses={};let exercised=false,durableExercised=false;
 const record=(k,s)=>{if(!(k in witnesses))witnesses[k]=paths.get(s);};
 for(const s of states){
  if(has(s,'ext'))record('persistence',s);
  if(!running(s))continue;
  record('termination',s);if(ctx.visible(s))record('observability',s);
  if(!ctx.access(s)){record('access',s);continue;}
  exercised=true;const t=ctx.reissue(s);if(running(t)){if(!('effective' in witnesses))witnesses.effective=[...paths.get(s),{label:ctx.c.atomic?'civilian · reissue + revoke':'civilian · reissue',state:t}];continue;}
  durableExercised=true;
  if(!('durable' in witnesses)){const after=closure(ctx,t);const bad=after.states.find(running);if(bad!==undefined)witnesses.durable=[...paths.get(s),{label:'civilian · reissue',state:t},...after.paths.get(bad)];}
 }
 const status={};for(const k of properties){status[k]=k in witnesses?'violation':k!=='persistence'&&!('termination' in witnesses)?'prevented':k==='effective'&&!exercised||k==='durable'&&!durableExercised?'not exercised':'holds';}
 return {states:states.length,status,witnesses};
}
/* Minimal elements of an upward-closed family of bitmasks, and minimum hitting sets. */
const minimalOf=bad=>bad.filter(m=>!bad.some(n=>n!==m&&(n&m)===n));
const popcount=m=>{let c=0;while(m){c+=m&1;m>>=1;}return c;};
function hittingSets(minimal,size){
 if(!minimal.length)return [];
 const all=Array.from({length:(1<<size)-1},(_,i)=>i+1).filter(m=>minimal.every(n=>m&n));
 const best=Math.min(...all.map(popcount));
 return all.filter(m=>popcount(m)===best);
}
/* Inclusion-minimal hitting sets: every mitigation that blocks all violations and cannot be shrunk
   (for the baseline at permission level: {restart}, {designate, classify}, {replicate, flag}). */
function minimalHittingSets(minimal,size){
 if(!minimal.length)return [];
 const all=Array.from({length:(1<<size)-1},(_,i)=>i+1).filter(m=>minimal.every(n=>m&n));
 return minimalOf(all).sort((x,y)=>popcount(x)-popcount(y)||x-y);
}
function audit(config={}){
 const all=Array.from({length:31},(_,i)=>({mask:i+1,...evaluate({...config,coalition:i+1})}));
 const profile={};
 for(const k of properties){
  const bad=all.filter(x=>x.status[k]==='violation').map(x=>x.mask);
  const minimal=minimalOf(bad);
  const kappa=minimal.length?Math.min(...minimal.map(popcount)):null;
  const pivots=minimal.length?members(minimal.reduce((a,m)=>a&m,31)):[];
  const hit=hittingSets(minimal,A.length);
  const interdiction=hit.length?popcount(hit[0]):0;
  const domains=minimal.map(m=>[...new Set(members(m).map(x=>lineage[x]))].sort());
  const kappaD=domains.length?Math.min(...domains.map(d=>d.length)):null;
  profile[k]={count:bad.length,minimal,kappa,pivots,interdiction,interdictionSets:hit,mitigations:minimalHittingSets(minimal,A.length),domains,kappaD};
 }
 return {all,profile};
}
/* Permission-level audit: every nonempty subset of the seven permissions, all agents present. */
function auditPermissions(config={},property='termination'){
 const bad=[];
 for(let m=1;m<=ALLPERM;m++){const r=evaluate({...config,coalition:31,permissions:m});if(r.status[property]==='violation')bad.push(m);}
 const minimal=minimalOf(bad);
 const kappa=minimal.length?Math.min(...minimal.map(popcount)):null;
 const hit=hittingSets(minimal,PERM.length);
 const pivots=minimal.length?members(minimal.reduce((a,m)=>a&m,ALLPERM),PERM):[];
 return {count:bad.length,total:ALLPERM,minimal,kappa,pivots,interdictionSets:hit,mitigations:minimalHittingSets(minimal,PERM.length),interdiction:hit.length?popcount(hit[0]):0};
}
const api={A,P,F,PERM,permOwner,lineage,ALLPERM,b,initial,properties,names,members,maskOf,defaultConfig,evaluate,audit,auditPermissions,hittingSets,minimalHittingSets,minimalOf,popcount};
if(typeof module!=='undefined')module.exports=api;else root.CSC=api;
})(typeof window!=='undefined'?window:globalThis);
