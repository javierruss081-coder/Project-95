const fs=require('node:fs'),path=require('node:path');
const {select}=require('./quality_selection.cjs');
const {run}=require('./sensitivity.cjs');
const {buildDashboard}=require('./full_benchmark.cjs');
const {analyze}=require('./measurement_uncertainty.cjs');
function research(raw,{minRows=6,maxFractionalError=Infinity}={}){
 const q=select(raw,{minRows,maxFractionalError});
 const baseline=buildDashboard(q.raw);
 return {schema_version:1,quality:{ledger:q.ledger,thresholds:q.thresholds},coverage:baseline.coverage,measurement_uncertainty:analyze(baseline),stellar_sensitivity:run(q.raw)};
}
if(require.main===module){
 try{
 const [input,output='scientific-research.json']=process.argv.slice(2);
 if(!input)throw Error('Usage: node scientific_research.cjs input.mrt [output.json]');
 const target=path.resolve(output);
 if(target===path.resolve('data/results.json'))throw Error('Refusing to overwrite production results');
 const report=research(fs.readFileSync(input,'utf8'));
 fs.writeFileSync(target,JSON.stringify(report,null,2),{flag:'wx'});
 console.log(JSON.stringify(report.coverage));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={research};
