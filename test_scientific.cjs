const assert=require('node:assert/strict');
const {analyze,predict}=require('./measurement_uncertainty.cjs');
const {research}=require('./scientific_research.cjs');
const {select}=require('./quality_selection.cjs');
const {buildDashboard}=require('./full_benchmark.cjs');
const raw=Array.from({length:9},(_,i)=>'Test 1 '+(i+1)+' '+(20+i)+' 2 5 10 0 1 1').join('\n');
const report=research(raw);
assert.equal(report.coverage.galaxies_scored,1);
assert.equal(report.stellar_sensitivity.scenarios.length,9);
assert.equal(report.measurement_uncertainty.splits.length,2);
assert.equal(select(raw,{maxFractionalError:.01}).ledger[0].excluded,true);
assert.throws(()=>research('junk'));
const d=buildDashboard(raw);
const out=analyze(d);
for(const s of out.splits){
 assert.equal(s.pairs.length,6);
 const rows=d.observations.Test.filter((_,i,a)=>s.split==='interleaved'?i%3===2:i>=Math.ceil(a.length*2/3));
 for(const p of s.pairs){
 const a=d.scores.find(q=>q.split===s.split&&q.model===p.model_a),b=d.scores.find(q=>q.split===s.split&&q.model===p.model_b);
 assert.ok(Math.abs(p.delta_mse_kms2-(a.rmse_test**2-b.rmse_test**2))<1e-8);
 const sd=Math.sqrt(rows.reduce((z,r)=>z+4*r[2]**2*(predict(r,a.model,a.halo_amp_kms||0,a.halo_scale_kpc||1)-predict(r,b.model,b.halo_amp_kms||0,b.halo_scale_kpc||1))**2,0))/rows.length;
 assert.ok(Math.abs(p.measurement_sd_kms2-sd)<1e-8);
 }
}
d.scores[0].rmse_test+=1;assert.throws(()=>analyze(d));
console.log('Scientific regression checks passed: quality, 9 scenarios, 12 paired comparisons, malformed and inconsistent data rejection.');
