/* APP06: independent SI physics kernel. Sources: IAPWS SR1-86, R14-08; OpenStax; UNESCO EOS-80. */
(function(root){'use strict';
const kB=1.380649e-23,e=1.602176634e-19,b=2.897771955e-3,sigma=5.670374419e-8,h=6.62607015e-34,c=299792458,TT=273.16,PT=611.657,TC=647.096,PC=22.064e6,MAX=2e8;
const toK=(x,u)=>({K:x,C:x+273.15,F:(x+459.67)/1.8,R:x/1.8,eV:x*e/kB}[u]);
const fromK=(t,u)=>({K:t,C:t-273.15,F:t*1.8-459.67,R:t*1.8,eV:kB*t/e}[u]);
const sat=t=>{if(t<TT||t>TC)return NaN;let z=1-t/TC;return PC*Math.exp(TC/t*(-7.85951783*z+1.84408259*z**1.5-11.7866497*z**3+22.6807411*z**3.5-15.9618719*z**4+1.80122502*z**7.5))};
const sub=t=>{if(t<50||t>TT)return NaN;let z=t/TT;return PT*Math.exp((-21.2144006*z**(1/300)+27.3203819*z**1.206666667-6.1059813*z**1.703333333)/z)};
const melt=t=>{if(t<251.165||t>TT)return NaN;let z=t/TT;return PT*(1+1195393.37*(1-z**3)+80818.3159*(1-z**25.75)+3338.2686*(1-z**103.75))};
function inverse(fn,p,l,r,increasing=true){for(let i=0;i<60;i++){let m=(l+r)/2;if((fn(m)<p)===increasing)l=m;else r=m}return(l+r)/2}
const boiling=p=>p>=PT&&p<=PC?inverse(sat,p,TT,TC):NaN;
const melting=p=>p>=PT&&p<=1e8?inverse(melt,p,251.165,TT,false):NaN;
function phase(t,p){if(!Number.isFinite(t)||!Number.isFinite(p)||t<250||t>700||p<100||p>1e8)return 'Mimo rozsah modelu';const close=(a,b)=>Math.abs(a-b)<=1e-6*Math.max(1,b);if(close(t,TT)&&close(p,PT))return 'Trojný bod';if(close(t,TC)&&close(p,PC))return 'Kritický bod';if(t>=TC)return p>=PC?'Nadkritická tekutina':'Plyn';if(t<TT){if(p<PT){let q=sub(t);return close(p,q)?'Led + pára':p>q?'Led Ih':'Pára'}let tm=melting(p);return Math.abs(t-tm)<1e-5?'Led + voda':t<tm?'Led Ih':'Kapalná voda'}let q=sat(t);return close(p,q)?'Voda + pára':p>q?'Kapalná voda':'Pára'}
const peak=t=>t>0?b/t:NaN;const flux=t=>sigma*t**4;
function planck(l,t){if(t<=0||l<=0)return 0;const x=h*c/(l*kB*t);if(x>700)return 0;return 2*h*c*c/l**5/Math.expm1(x)}
const density=t=>t>=0&&t<=40?999.842594+0.06793952*t-0.009095290*t*t+0.0001001685*t**3-0.000001120083*t**4+0.000000006536332*t**5:NaN;
const materials=[['quartz','Křemenné sklo',.55e-6,-20,100,'m'],['invar','Invar',1.2e-6,-20,80,'m'],['steel','Konstrukční ocel',12e-6,-50,100,'m'],['copper','Měď',17e-6,-20,100,'m'],['aluminum','Hliník',23e-6,-20,100,'m'],['ice','Led',51e-6,-30,-1,'m'],['water','Voda',null,0,40,'l'],['mercury','Rtuť',1.82e-4,0,80,'l']];
function expansion(id,x,t0,t1){let m=materials.find(a=>a[0]===id);if(!m||![x,t0,t1].every(Number.isFinite)||x<=0||x>1e6||Math.min(t0,t1)<m[3]||Math.max(t0,t1)>m[4])return null;let rel=id==='water'?density(t0)/density(t1)-1:m[2]*(t1-t0);return {delta:x*rel,final:x*(1+rel),rel,unit:m[5]}}
const api={kB,e,b,sigma,h,c,TT,PT,TC,PC,MAX,toK,fromK,sat,sub,melt,boiling,melting,phase,peak,flux,planck,density,materials,expansion};if(typeof module!=='undefined')module.exports=api;else root.Thermo=api;
})(globalThis);
