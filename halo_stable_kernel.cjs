// AI-assisted (OpenAI), 2026-12-16. Stable dimensionless halo kernels.
// V_h^2 = A^2 K(r/s); A in km/s, r and s in kpc.
// NFW: Navarro, Frenk & White 1997, doi:10.1086/304888.
function kernel(model,x){
 if(!Number.isFinite(x)||x<0) throw RangeError('invalid radius ratio');
 if(model!=='nfw'&&model!=='isothermal') throw RangeError('invalid model');
 if(x===0)return 0;
 if(model==='nfw') return x<0.01 ? x*(0.5+x*(-2/3+x*(3/4+x*(-4/5+x*(5/6+x*(-6/7+x*7/8)))))) : (Math.log1p(x)-x/(1+x))/x;
 return x<0.01 ? x*x*(1/3+x*x*(-1/5+x*x*(1/7-x*x/9))) : 1-Math.atan(x)/x;
}
function selfTest(){
 let n=0; const check=(ok)=>{if(!ok)throw Error('kernel test '+n);n++};
 for(const m of ['nfw','isothermal']){
 check(kernel(m,0)===0);
 for(const x of [1e-12,1e-8,1e-4,0.00999,0.01,0.1,1,100,1e6])check(Number.isFinite(kernel(m,x))&&kernel(m,x)>0);
 const x=1e-8;check(Math.abs(kernel(m,x)/(m==='nfw'?x/2:x*x/3)-1)<2e-8);
 const y=.009999999; const z=.010000001;check(Math.abs(kernel(m,y)/kernel(m,z)-1)<1e-6);
 }
 check(Math.abs(kernel('nfw',1)-(Math.log(2)-.5))<1e-15);
 check(Math.abs(kernel('isothermal',1)-(1-Math.PI/4))<1e-15);
 return n;
}
module.exports={kernel,selfTest};
if(require.main===module)console.log(selfTest()+' checks passed');
