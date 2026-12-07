function benchmark(raw){
 const db=Object.create(null);for(const l of raw.split(/\r?\n/)){const p=l.trim().split(/\s+/);if(p.length!==10||!p.slice(1).every(x=>Number.isFinite(Number(x))))continue;(db[p[0]]??=[]).push(p.slice(2,8).map(Number))}
 const models=["baryons","simple_mond","isothermal","nfw"],A0=1.2e-10*3.085677581491367e19/1e6,loA=Math.log(.1),hiA=Math.log(1500),loS=Math.log(.01),hiS=Math.log(1000);
 const b2=r=>r[3]*Math.abs(r[3])+.5*r[4]*Math.abs(r[4])+.7*r[5]*Math.abs(r[5]);
 function pred(r,m,a=0,s=1){const b=b2(r),bp=Math.max(0,b),x=r[0]/s;let v=b;if(m==="simple_mond")v=(bp+Math.sqrt(bp*bp+4*bp*A0*r[0]))/2;else if(m==="isothermal")v+=a*a*(1-Math.atan(x)/x);else if(m==="nfw")v+=a*a*(Math.log1p(x)-x/(1+x))/x;return Math.sqrt(Math.max(0,v))}
 function golden(f,l,h){const g=(Math.sqrt(5)-1)/2;let x=h-g*(h-l),y=l+g*(h-l),u=f(x),v=f(y);for(let i=0;i<42;i++){if(u<v){h=y;y=x;v=u;x=h-g*(h-l);u=f(x)}else{l=x;x=y;u=v;y=l+g*(h-l);v=f(y)}}return [[x,u],[y,v],[l,f(l)],[h,f(h)]].sort((a,b)=>a[1]-b[1])[0]}
 function fit(rows,m){if(models.indexOf(m)<2)return {amp:0,scale:1,warning:false};function at(logs){const scale=Math.exp(logs),fn=la=>rows.reduce((z,r)=>z+((pred(r,m,Math.exp(la),scale)-r[1])/r[2])**2,0);const [la,cost]=golden(fn,loA,hiA);return {la,ls:logs,cost}}
 const steps=48,grid=Array.from({length:steps+1},(_,i)=>at(loS+(hiS-loS)*i/steps));let best=grid.reduce((a,b)=>a.cost<b.cost?a:b);for(let i=1;i<steps;i++)if(grid[i].cost<=grid[i-1].cost&&grid[i].cost<=grid[i+1].cost){let [s]=golden(x=>at(x).cost,grid[i-1].ls,grid[i+1].ls),p=at(s);if(p.cost<best.cost)best=p}
 return {amp:Math.exp(best.la),scale:Math.exp(best.ls),warning:Math.min(Math.abs(best.la-loA),Math.abs(best.la-hiA),Math.abs(best.ls-loS),Math.abs(best.ls-hiS))<.01}}
 const scores=[],excluded=[];let validRows=0;for(const [galaxy,original] of Object.entries(db).sort()){const a=original.filter(r=>r.every(Number.isFinite)&&r[0]>0&&r[1]>=0&&r[2]>0).sort((a,b)=>a[0]-b[0]);validRows+=a.length;if(a.length<6){excluded.push({galaxy,reason:"fewer than six valid rows",valid_rows:a.length});continue}for(const split of ["interleaved","outer"]){const isTest=i=>split==="interleaved"?i%3===2:i>=Math.ceil(a.length*2/3);const train=a.filter((_,i)=>!isTest(i)),test=a.filter((_,i)=>isTest(i));for(const model of models){const f=fit(train,model),res=r=>pred(r,model,f.amp,f.scale)-r[1],rmse=rows=>Math.sqrt(rows.reduce((z,r)=>z+res(r)**2,0)/rows.length);scores.push({galaxy,split,model,n_train:train.length,n_test:test.length,invalid_rows:original.length-a.length,rmse_train:rmse(train),rmse_test:rmse(test),chi2_test:test.reduce((z,r)=>z+(res(r)/r[2])**2,0),halo_amp_kms:models.indexOf(model)>1?f.amp:"",halo_scale_kpc:models.indexOf(model)>1?f.scale:"",fit_warning:f.warning})}}}
 const aggregate=[];for(const split of ["interleaved","outer"])for(const model of models){const q=scores.filter(s=>s.split===split&&s.model===model),n=q.reduce((z,r)=>z+r.n_test,0),v=q.map(r=>r.rmse_test).sort((a,b)=>a-b);aggregate.push({split,model,galaxies:q.length,test_points:n,pooled_rmse_kms:Math.sqrt(q.reduce((z,r)=>z+r.n_test*r.rmse_test**2,0)/n),median_galaxy_rmse_kms:(v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2,fit_warnings:q.filter(r=>r.fit_warning).length})}
 return {aggregate,scores,excluded,galaxies_loaded:Object.keys(db).length,rows_loaded:Object.values(db).reduce((a,b)=>a+b.length,0),valid_rows:validRows,galaxies_scored:new Set(scores.map(x=>x.galaxy)).size};
}


function buildDashboard(raw, provenance={}){
 if(typeof raw!=="string"||!raw.trim())throw Error("Input is empty");
 const results=benchmark(raw);
 if(!results.galaxies_loaded||!results.galaxies_scored)throw Error("No eligible galaxies: need at least six valid observations per galaxy");
 if(results.aggregate.some(r=>!Number.isFinite(r.pooled_rmse_kms)))throw Error("Invalid benchmark output");
 const observations=Object.create(null);
 for(const l of raw.split(/\r?\n/)){const p=l.trim().split(/\s+/);if(p.length!==10||!p.slice(1).every(x=>Number.isFinite(Number(x))))continue; const r=p.slice(2,8).map(Number);if(r[0]>0&&r[1]>=0&&r[2]>0)(observations[p[0]]??=[]).push(r);}
 const scored=new Set(results.scores.map(r=>r.galaxy));for(const g of Object.keys(observations)){if(!scored.has(g))delete observations[g];else observations[g].sort((a,b)=>a[0]-b[0]);}
 return {schema_version:1,provenance,coverage:{catalog_galaxies:175,catalog_rows:3391,galaxies_loaded:results.galaxies_loaded,rows_loaded:results.rows_loaded,valid_rows:results.valid_rows,galaxies_scored:results.galaxies_scored},aggregate:results.aggregate,scores:results.scores,excluded:results.excluded,observations};
}

if(require.main===module){
 const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
 try{
  const args=process.argv.slice(2);if(args.length<1||args.length>3)throw Error("Usage: node full_benchmark.cjs input.mrt [output.json] [expected_md5]");
  const input=fs.readFileSync(args[0],'utf8').replace(/\r?\n/g,'\r\n'),digest=crypto.createHash('md5').update(input).digest('hex');
  if(args[2]&&digest!==args[2].toLowerCase())throw Error("Input checksum mismatch");
  const source=digest==="fe6188538c3f5504f70f486ff6b4d29c"?{"source":"https://github.com/JustinSchneider/baryonic-omega-analysis/blob/main/data/raw/MassModels_Lelli2016c.mrt","archive":"https://doi.org/10.5281/zenodo.16284118","reference":"https://doi.org/10.3847/0004-6256/152/6/157","license":"CC BY 4.0","md5":"fe6188538c3f5504f70f486ff6b4d29c","normalization":"Restored CRLF line endings; archive MD5 matched","date":"2026-12-07","limitations":"Exploratory AI-assisted fits, fixed stellar M/L, no quality or inclination cuts or systematic uncertainty propagation. Not independent validation or a dark matter discovery."}:{source:path.basename(args[0]),limitations:"User-provided data; source authenticity not established."};
  const data=buildDashboard(input,{...source,md5:digest,date:new Date().toISOString()});
  const output=args[1]||'data/results.json';fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.tmp',JSON.stringify(data));fs.renameSync(output+'.tmp',output);
  console.log(JSON.stringify(data.coverage));
 }catch(e){console.error("Project 95 benchmark failed: "+e.message);process.exitCode=1;}
}
module.exports={benchmark,buildDashboard};
