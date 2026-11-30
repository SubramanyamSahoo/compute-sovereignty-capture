/* Runs verify.js in Node: checks model.js against the hand-derived results.
   Usage: node test-tables.cjs            (exit code 1 on any mismatch) */
const m=require('./model.js'),v=require('./verify.js');
const r=v.run(m);
const groups={};for(const x of r.results)(groups[x.group]=groups[x.group]||[]).push(x);
for(const [g,xs] of Object.entries(groups))console.log(`${xs.every(x=>x.ok)?'ok  ':'FAIL'} ${g}: ${xs.filter(x=>x.ok).length}/${xs.length}`);
for(const f of r.failed)console.log(`  mismatch: ${f.group} / ${f.label}\n    got ${JSON.stringify(f.got)}\n    exp ${JSON.stringify(f.exp)}`);
console.log(r.failed.length?`\n${r.failed.length} of ${r.total} checks failed.`:`\nPASS: all ${r.total} checks against the hand-derived results.`);
process.exit(r.failed.length?1:0);
