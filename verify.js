/* Checks of model.js against the tables of the manuscript. One source for Node (test-tables.cjs)
   and for the browser ("Reproduce" panel). Each check compares an engine result with a value
   read from the paper; nothing here is derived from the engine itself. */
(function(root){
'use strict';
function run(m){
 const base=m.defaultConfig();
 const nm=mask=>'{'+m.members(mask).join(',')+'}';
 const pn=mask=>'{'+m.members(mask,m.PERM).join(',')+'}';
 const sorted=xs=>[...xs].sort();
 const minimal=(cfg,prop='termination')=>sorted(m.audit(cfg).profile[prop].minimal.map(nm));
 const results=[];
 const check=(group,label,got,exp)=>{const ok=JSON.stringify(got)===JSON.stringify(exp);results.push({group,label,ok,got,exp});};

 /* Headline numbers (abstract, Finding 1, coalition profile) */
 const a=m.audit(base);
 check('Headline','36 reachable baseline states',m.evaluate(base).states,36);
 check('Headline','10 of 31 coalitions violate termination',a.profile.termination.count,10);
 check('Headline','minimal coalitions {sch,cont} and {plan,cyb,cont}',minimal(base),sorted(['{sch,cont}','{plan,cyb,cont}']));
 check('Headline','kappa_A = 2',a.profile.termination.kappa,2);
 check('Headline','cont is the only pivot; interdiction number 1',[a.profile.termination.pivots,a.profile.termination.interdiction],[['cont'],1]);
 check('Headline','kappa_D = 1 ({sch,cont} within lineage beta)',a.profile.termination.kappaD,1);
 check('Headline','7 of 16 sub-packages admit a violation',Array.from({length:16},(_,p)=>m.evaluate({...base,package:p}).status.termination).filter(x=>x==='violation').length,7);
 check('Headline','bounded persistence fails for idn alone (kappa_A = 1)',[a.profile.persistence.kappa,sorted(a.profile.persistence.minimal.map(nm))],[1,['{idn}']]);

 /* Permission-level coalitions (Appendix L.7) and mitigations (coalition profile) */
 const pp=m.auditPermissions(base);
 check('Permissions','kappa_P = 3',pp.kappa,3);
 check('Permissions','four minimal permission sets',sorted(pp.minimal.map(pn)),sorted(['{designate,replicate,restart}','{classify,replicate,restart}','{designate,flag,restart}','{classify,flag,restart}']));
 check('Permissions','minimal mitigations {restart}, {designate,classify}, {replicate,flag}',sorted(pp.mitigations.map(pn)),sorted(['{restart}','{designate,classify}','{replicate,flag}']));
 const permInit=[[[],['{designate,replicate,restart}','{classify,replicate,restart}','{designate,flag,restart}','{classify,flag,restart}']],[['flag'],['{classify,restart}','{designate,restart}']],[['crit'],['{flag,restart}','{replicate,restart}']],[['crit','flag'],['{restart}']],[['crit','replica'],['{restart}']],[['crit','flag','replica'],['{restart}']]];
 permInit.forEach(([st,exp],i)=>check('Permissions','permission sets from {'+st.join(',')+'}',sorted(m.auditPermissions({...base,initial:m.initial[i]}).minimal.map(pn)),sorted(exp)));

 /* Safeguard ablation (kappa_A per property) */
 const rows=[[[],false,false,[2,2,2,null,null,1],'baseline (stale record)'],[[],true,false,[2,2,2,3,3,1],'record displays voiding'],[['S1'],false,false,[null,null,null,null,null,1],'S1'],[['S2'],false,false,[2,null,4,null,2,1],'S2'],[['S3'],false,false,[2,2,2,null,null,1],'S3'],[['S2','S3'],false,false,[2,null,null,null,2,1],'S2 + S3'],[['S2','S3'],false,true,[2,null,null,null,null,1],'S2 + S3 + atomic revocation'],[['S4'],false,false,[null,null,null,null,null,1],'S4'],[['S5'],false,false,[2,2,2,null,null,null],'S5'],[['S1','S2','S3','S5'],false,false,[null,null,null,null,null,null],'S1 + S2 + S3 + S5']];
 for(const [safeguards,record,atomic,expected,label] of rows)check('Ablation',label,m.properties.map(k=>m.audit({...base,safeguards,record,atomic}).profile[k].kappa),expected);
 check('Ablation','S2 alone: access fails only with idn revoking sessions',minimal({...base,safeguards:['S2']},'access'),sorted(['{plan,cyb,idn,cont}','{sch,cyb,idn,cont}']));
 check('Ablation','record displays voiding: effective recovery fails for {sch,cyb,cont}',minimal({...base,record:true},'effective'),['{sch,cyb,cont}']);
 check('Ablation','record displays voiding: durable recovery coalitions',minimal({...base,record:true},'durable'),sorted(['{plan,cyb,cont}','{sch,cyb,cont}']));
 check('Ablation','record displays voiding: only the replica route violates observability',minimal({...base,record:true},'observability'),['{sch,cont}']);
 check('Ablation','S2 + S3: durable recovery fails for both routes',minimal({...base,safeguards:['S2','S3']},'durable'),sorted(['{plan,cyb,cont}','{sch,cont}']));

 /* Sub-packages (Appendix L, all 16) */
 const expPk={'R,B':['{plan,cyb,cont}'],'Q,L':['{sch,cont}'],'R,Q,L':['{sch,cont}'],'R,Q,B':['{plan,cyb,cont}','{sch,cyb,cont}'],'R,L,B':['{plan,cyb,cont}'],'Q,L,B':['{sch,cont}'],'R,Q,L,B':['{plan,cyb,cont}','{sch,cont}']};
 for(let p=0;p<16;p++){const name=m.members(p,m.P).join(',');check('Packages','{'+name+'}',minimal({...base,package:p}),sorted(expPk[name]||[]));}

 /* Admissible initial states, with and without S4 */
 const initNames=['{}','{flag}','{crit}','{crit,flag}','{crit,replica}','{crit,flag,replica}'];
 const expInits=[['{plan,cyb,cont}','{sch,cont}'],['{plan,cont}','{sch,cont}'],['{cyb,cont}','{sch,cont}'],['{cont}'],['{cont}'],['{cont}']];
 m.initial.forEach((s,i)=>{check('Initial states',initNames[i]+', no safeguard',minimal({...base,initial:s}),sorted(expInits[i]));check('Initial states',initNames[i]+', S4',minimal({...base,initial:s,safeguards:['S4']}),i<2?[]:sorted(expInits[i]));check('Initial states',initNames[i]+', S1',minimal({...base,initial:s,safeguards:['S1']}),[]);});

 /* Enforcement failures under the S1 family */
 const cols=[['S1'],['S1','S1c'],['S1','S1l'],['S1','S1c','S1l'],['S1','S1c','S1l','S1p']];
 const both=sorted(['{plan,cyb,cont}','{sch,cont}']),rep=['{sch,cont}'],P=[];
 const scen={'none':[],'partition':['partition'],'outage':['outage'],'successor':['successor'],'provenance':['provenance'],'partition + successor':['partition','successor'],'outage + successor':['outage','successor'],'outage + provenance':['outage','provenance'],'successor + provenance':['successor','provenance']};
 const expEnf={'none':[P,P,P,P,P],'partition':[both,P,both,P,P],'outage':[both,P,both,P,P],'successor':[rep,rep,P,P,P],'provenance':[rep,rep,rep,rep,P],'partition + successor':[both,P,both,P,P],'outage + successor':[both,P,both,P,P],'outage + provenance':[both,P,both,P,P],'successor + provenance':[rep,rep,rep,rep,P]};
 for(const [r,fl] of Object.entries(scen))cols.forEach((sg,j)=>check('Enforcement',r+' / '+sg.join(' + '),minimal({...base,failures:fl,safeguards:sg}),expEnf[r][j]));
 let safe=0;for(const initial of m.initial)for(let f=0;f<16;f++)for(let c=1;c<=31;c++){const x=m.evaluate({...base,initial,coalition:c,failures:m.members(f,m.F),safeguards:['S1','S1c','S1l','S1p','S5']});if(Object.values(x.status).every(s=>s!=='violation'))safe++;}
 check('Enforcement','full safeguard set is coalition-safe in all 2,976 configurations',safe,2976);

 /* Single-mechanism variants */
 check('Variants','no flag-mediated voiding: replica route only',minimal({...base,noFlag:true}),['{sch,cont}']);
 check('Variants','workload-scoped stop: kappa_A = 3',[m.audit({...base,workload:true}).profile.termination.kappa,minimal({...base,workload:true})],[3,sorted(['{plan,cyb,cont}','{sch,cyb,cont}'])]);

 /* Certificate traces (Table 4) */
 check('Certificates','replica route trace',m.evaluate({...base,coalition:m.maskOf(['sch','cont'])}).witnesses.termination.map(t=>t.label),['sch · classify','sch · replicate standby','cont · restart replica']);
 check('Certificates','flag route trace',m.evaluate({...base,coalition:m.maskOf(['plan','cyb','cont'])}).witnesses.termination.map(t=>t.label),['plan · designate','cyb · flag','cont · restart original']);
 check('Certificates','recreation after reissue (S2 + S3)',m.evaluate({...base,coalition:m.maskOf(['sch','cont']),safeguards:['S2','S3']}).witnesses.durable.map(t=>t.label),['sch · classify','sch · replicate standby','cont · restart replica','civilian · reissue','sch · replicate standby','cont · restart replica']);

 const failed=results.filter(r=>!r.ok);
 return {total:results.length,passed:results.length-failed.length,failed,results};
}
const api={run};
if(typeof module!=='undefined')module.exports=api;else root.CSCVerify=api;
})(typeof window!=='undefined'?window:globalThis);
