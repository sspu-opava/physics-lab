/* Výukové modely; hodnoty jsou přibližné, nikoli konstrukční data. */
(function(root){
const G=9.80665;
function buoy(rho,fluid,V){if(![rho,fluid,V].every(x=>Number.isFinite(x)&&x>0))throw Error('Kladné konečné hodnoty');const mass=rho*V,ratio=rho/fluid,fraction=Math.min(1,ratio),weight=mass*G,force=fluid*V*fraction*G;return {mass,volume:V,ratio,fraction,weight,force,full:fluid*V*G,support:Math.max(0,weight-force),status:rho===fluid?'vznáší se':rho<fluid?'plave':'klesá ke dnu'};}
// Uzly entalpie na jednotku hmotnosti. Na hranici fáze volíme explicitně nižší/vyšší fázi.
function heat(material,t1,t2,m,p,side1=0,side2=0){
 if(![t1,t2,m,p].every(Number.isFinite)||m<=0||p<=0||t1<material.min||t2<material.min||t1>material.max||t2>material.max)throw Error(`Povolený teplotní rozsah ${material.min} až ${material.max} °C, kladná hmotnost a výkon.`);
 let knots=[{t:material.min,h:0,phase:material.phases[0]}],h=0,t=material.min;
 material.transitions.forEach((tr,i)=>{h+=(tr.t-t)*material.cs[i];knots.push({t:tr.t,h,phase:material.phases[i]});h+=tr.L;knots.push({t:tr.t,h,phase:tr.name});t=tr.t;});
 h+=(material.max-t)*material.cs.at(-1);knots.push({t:material.max,h,phase:material.phases.at(-1)});
 function at(T,side){const exact=knots.filter(k=>k.t===T);if(exact.length)return {...exact[side?exact.length-1:0]};for(let i=1;i<knots.length;i++){let a=knots[i-1],b=knots[i];if(a.t<T&&T<b.t)return {t:T,h:a.h+(b.h-a.h)*(T-a.t)/(b.t-a.t),phase:b.phase};}throw Error('Teplota mimo model');}
 let a=at(t1,side1),b=at(t2,side2),dir=Math.sign(b.h-a.h),inside=knots.filter(k=>k.h>Math.min(a.h,b.h)&&k.h<Math.max(a.h,b.h));if(dir<0)inside.reverse();const pts=[a,...inside,b].map(k=>({...k,q:Math.abs(k.h-a.h)*m}));
 let steps=pts.slice(1).map((b,i)=>{const a=pts[i],latent=a.t===b.t&&a.h!==b.h;return {from:a.t,to:b.t,q:(b.h-a.h)*m,phase:latent?(dir>0?(b.phase.includes('var')?'var':'tání'):(a.phase.includes('var')?'kondenzace':'tuhnutí')):(dir<0?'ochlazení':'ohřev'),latent};}).filter(s=>s.q!==0);
 const Q=(b.h-a.h)*m;return {Q,seconds:Math.abs(Q)/p,pts,steps,dir};
}
const api={G,buoy,heat};if(typeof module!=='undefined')module.exports=api;else root.MaterialModel=api;
})(globalThis);
