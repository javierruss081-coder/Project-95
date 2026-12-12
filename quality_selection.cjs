// Pre-fit observational quality cuts; thresholds are exploratory, not SPARC flags.
function select(raw,{minRows=6,maxFractionalError=Infinity}={}){
 if(!Number.isInteger(minRows)||minRows<6||!(maxFractionalError>0))throw Error('Invalid quality thresholds');
 const groups=new Map();
 for(const line of raw.split(/\r?\n/)){
 const p=line.trim().split(/\s+/);
 if(p.length!==10||!p.slice(1).every(x=>Number.isFinite(Number(x))))continue;
 const [r,v,e]=p.slice(2,5).map(Number);
 if(!groups.has(p[0]))groups.set(p[0],{valid:[],invalid:0});
 const g=groups.get(p[0]);
 if(r>0&&v>=0&&e>0)g.valid.push({line,v,e});else g.invalid++;
 }
 const kept=[],ledger=[];
 for(const [galaxy,g] of [...groups].sort(([a],[b])=>a.localeCompare(b))){
 const rejected=g.valid.filter(x=>x.v===0||x.e/x.v>maxFractionalError).length;
 const exclude=g.valid.length<minRows||(Number.isFinite(maxFractionalError)&&rejected>0);
 ledger.push({galaxy,valid_rows:g.valid.length,invalid_rows:g.invalid,high_fractional_error_rows:rejected,excluded:exclude,reason:g.valid.length<minRows?'insufficient valid rows':exclude?'fractional error threshold':null});
 if(!exclude)kept.push(...g.valid.map(x=>x.line));
 }
 return {raw:kept.join('\n'),ledger,thresholds:{minRows,maxFractionalError:Number.isFinite(maxFractionalError)?maxFractionalError:null}};
}
module.exports={select};
