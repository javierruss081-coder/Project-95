// Propagate reported held-out velocity errors conditional on fixed training fits.
const MODELS=['baryons','simple_mond','isothermal','nfw'];
const A0=1.2e-10*3.085677581491367e19/1e6;
function predict(r,m,a=0,s=1){
 const b=r[3]*Math.abs(r[3])+.5*r[4]*Math.abs(r[4])+.7*r[5]*Math.abs(r[5]), bp=Math.max(0,b), x=r[0]/s;
 let v=b;
 if(m==='simple_mond')v=(bp+Math.sqrt(bp*bp+4*bp*A0*r[0]))/2;
 else if(m==='isothermal')v+=a*a*(1-Math.atan(x)/x);
 else if(m==='nfw')v+=a*a*(Math.log1p(x)-x/(1+x))/x;
 return Math.sqrt(Math.max(0,v));
}
function analyze(d){
 const out=[];
 for(const split of ['interleaved','outer']){
  const groups=new Map();
  for(const q of d.scores.filter(q=>q.split===split)){
   if(!groups.has(q.galaxy))groups.set(q.galaxy,new Map());
   const g=groups.get(q.galaxy);
   if(g.has(q.model))throw Error('Duplicate score');
   g.set(q.model,q);
  }
  const pairs=[];let n=0;
  for(let i=0;i<MODELS.length;i++)for(let j=i+1;j<MODELS.length;j++)pairs.push({a:MODELS[i],b:MODELS[j],delta:0,variance:0});
  for(const [galaxy,g] of groups){
   const rows=d.observations[galaxy]?.filter((_,i,a)=>split==='interleaved'?i%3===2:i>=Math.ceil(a.length*2/3));
   if(!rows?.length||g.size!==4)throw Error('Missing matching scores/observations');
   const sums=Object.fromEntries(MODELS.map(m=>[m,0]));
   for(const r of rows){
    if(!r.every(Number.isFinite)||r[2]<=0)throw Error('Invalid velocity uncertainty');
    const p={};
    for(const m of MODELS){const q=g.get(m);if(!q||q.n_test!==rows.length)throw Error('Mismatched holdout');p[m]=predict(r,m,q.halo_amp_kms||0,q.halo_scale_kpc||1);sums[m]+=(p[m]-r[1])**2;}
    for(const x of pairs){x.delta+=(p[x.a]-r[1])**2-(p[x.b]-r[1])**2;x.variance+=4*r[2]**2*(p[x.a]-p[x.b])**2;}
    n++;
   }
   for(const m of MODELS)if(!Number.isFinite(sums[m])||!Number.isFinite(g.get(m).rmse_test)||Math.abs(Math.sqrt(sums[m]/rows.length)-g.get(m).rmse_test)>1e-8)throw Error('Saved score does not match reconstructed prediction');
  }
  if(!n)throw Error('No held-out observations');
  out.push({split,galaxies:groups.size,test_points:n,pairs:pairs.map(x=>{
   const mean=x.delta/n,sd=Math.sqrt(x.variance)/n;
   return {model_a:x.a,model_b:x.b,delta_mse_kms2:mean,measurement_sd_kms2:sd,conditional_95_interval_kms2:[mean-1.95996398454*sd,mean+1.95996398454*sd]};
  })});
 }
 return {method:'Analytic paired MSE difference under independent zero-mean Gaussian perturbations of held-out observed velocities; fixed training fits. Negative difference favors model A.',limitations:'Conditional measurement-noise sensitivity only, not a population confidence interval or discovery. No training refits, distance/inclination errors, covariance, selection bias or multiple-comparison adjustment.',splits:out};
}
module.exports={analyze,predict};
