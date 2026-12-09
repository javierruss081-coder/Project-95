// Exploratory sensitivity grid; never overwrites the production snapshot.
const fs=require('node:fs');
const {benchmark}=require('./full_benchmark.cjs');
function run(raw){
 const scenarios=[];
 for(const disk of [0.3,0.5,0.7]) for(const bulge of [0.5,0.7,0.9]){
  const adjusted=raw.split(/\r?\n/).map(line=>{
   const p=line.trim().split(/\s+/);
   if(p.length!==10||!p.slice(1).every(x=>Number.isFinite(Number(x))))return line;
   p[6]=String(Number(p[6])*Math.sqrt(disk/0.5));
   p[7]=String(Number(p[7])*Math.sqrt(bulge/0.7));
   return p.join(' ');
  }).join('\n');
  const result=benchmark(adjusted);
  if(!result.galaxies_scored||result.aggregate.some(x=>!Number.isFinite(x.pooled_rmse_kms)))throw Error('No valid benchmark results');
  scenarios.push({disk_ml:disk,bulge_ml:bulge,galaxies:result.galaxies_scored,aggregate:result.aggregate});
 }
 return {method:'Nine fixed stellar mass-to-light scenarios; all four models refitted on original holdout definitions',limitations:'Exploratory grid, not a probability distribution. Does not propagate distance, inclination, covariance or measurement errors.',scenarios};
}
if(require.main===module){
 const [input,output='sensitivity-results.json']=process.argv.slice(2);
 if(!input)throw Error('Usage: node sensitivity.cjs input.mrt [output.json]');
 if(require('node:path').resolve(output)===require('node:path').resolve('data/results.json'))throw Error('Refusing to overwrite production results');
 fs.writeFileSync(output,JSON.stringify(run(fs.readFileSync(input,'utf8')),null,2));
}
module.exports={run};
