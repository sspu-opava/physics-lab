/* Stejnosměrné obvody: uzlová analýza, ideální vodiče, konečné odpory přístrojů. */
(function(root){'use strict';
const RV=1e7, RA=.01, FUSE=10;
const topologies={single:[['R1','A','G']],series:[['R1','A','B'],['R2','B','G']],parallel:[['R1','A','G'],['R2','A','G']],mixed:[['R1','A','B'],['R2','B','G'],['R3','B','G']]};
function parallel(a,b){return 1/(1/a+1/b)}
function equivalent(t,r){return t==='single'?r.R1:t==='series'?r.R1+r.R2:t==='parallel'?parallel(r.R1,r.R2):r.R1+parallel(r.R2,r.R3)}
function gaussian(a,b){let n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;[a[i],a[p]]=[a[p],a[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(a[i][i])<1e-22)throw Error('Singulární soustava');let d=a[i][i];for(let k=i;k<n;k++)a[i][k]/=d;b[i]/=d;for(let j=0;j<n;j++)if(j!==i){let m=a[j][i];for(let k=i;k<n;k++)a[j][k]-=m*a[i][k];b[j]-=m*b[i]}}return b}
function solve(s,meter=null){const branches=topologies[s.topo];if(!branches||!Number.isFinite(s.E)||s.E<0||!Number.isFinite(s.r)||s.r<0||branches.some(([id])=>!(s[id]>0&&Number.isFinite(s[id]))))throw Error('Neplatné parametry obvodu');
 const nodes=['E','P','M','A','G',...(branches.some(x=>x.includes('B'))?['B']:[])],edges=[];let wire=[];const add=(id,a,b,R)=>edges.push({id,a,b,R});
 if(s.r===0)wire.push(['E','P']);else add('source','E','P',s.r);
 const insert=meter?.kind==='series', mR=meter?.mode==='V'?RV:meter?.blown?Infinity:RA;
 function link(id,a,b,R){if(insert&&meter.slot===id){nodes.push('X');if(Number.isFinite(mR))add('meter',a,'X',mR);a='X'}if(R===0)wire.push([a,b]);else add(id,a,b,R)}
 link('main','P','M',0);if(s.closed)wire.push(['M','A']);
 for(const [id,a,b] of branches)link(id,a,b,s[id]);
 if(meter?.kind==='parallel'&&Number.isFinite(mR))add('meter',meter.red,meter.black,mR);
 const parent=Object.fromEntries(nodes.map(n=>[n,n]));const find=x=>parent[x]===x?x:(parent[x]=find(parent[x]));for(const [a,b] of wire)parent[find(a)]=find(b);
 const fixed=new Map([[find('G'),0],[find('E'),s.E]]);const all=[...new Set(nodes.map(find))];const known=new Set(fixed.keys());let change=true;while(change){change=false;for(const e of edges){let a=find(e.a),b=find(e.b);if(known.has(a)!==known.has(b)){known.add(a);known.add(b);change=true}}}
 const unknown=all.filter(n=>known.has(n)&&!fixed.has(n)), idx=new Map(unknown.map((n,i)=>[n,i]));let mat=unknown.map(()=>unknown.map(()=>0)),rhs=unknown.map(()=>0);
 for(const e of edges){let a=find(e.a),b=find(e.b),g=1/e.R;if(a===b||!known.has(a))continue;for(const [p,q] of [[a,b],[b,a]])if(idx.has(p)){let i=idx.get(p);mat[i][i]+=g;if(idx.has(q))mat[i][idx.get(q)]-=g;else rhs[i]+=g*fixed.get(q)}}
 const vals=gaussian(mat,rhs);const potential=Object.fromEntries(nodes.map(n=>{let p=find(n);return [n,fixed.has(p)?fixed.get(p):idx.has(p)?vals[idx.get(p)]:null]}));
 const current=e=>potential[e.a]===null||potential[e.b]===null?0:(potential[e.a]-potential[e.b])/e.R;
 let I=0;for(const e of edges){if(find(e.a)===find('E'))I+=current(e);if(find(e.b)===find('E'))I-=current(e)}
 let meterI=0,meterU=null;const me=edges.find(e=>e.id==='meter');if(me){meterI=current(me);meterU=potential[me.a]===null||potential[me.b]===null?null:potential[me.a]-potential[me.b]}
 const rows=branches.map(([id])=>{let e=edges.find(e=>e.id===id),i=current(e);return {id,I:i,U:i*e.R,P:i*i*e.R,R:e.R}});
 const loadP=rows.reduce((v,r)=>v+r.P,0), meterP=me?meterI*meterI*me.R:0;
 const outward=n=>edges.reduce((sum,e)=>sum+(e.a===n?current(e):0)-(e.b===n?current(e):0),0);const switchI=s.closed?outward('A'):0;const mainI=switchI+outward('M');
 return {potential,I,mainI,switchI,terminal:potential.P,switchU:potential.M===null||potential.A===null?null:potential.M-potential.A,rows,Req:equivalent(s.topo,s),meterI,meterU,loadP,meterP,internalP:I*I*s.r,sourceP:s.E*I};
}
function ohm(pair,a,b){if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<0)throw Error('Zadej nezáporné konečné hodnoty.');let v=Object.fromEntries([[pair[0],a],[pair[1],b]]),{U,I,R,P}=v;
 switch(pair){case 'UR':if(!(R>0))throw Error('Model vyžaduje R > 0.');I=U/R;P=U*I;break;case 'IR':if(!(R>0))throw Error('Model vyžaduje R > 0.');U=I*R;P=U*I;break;case 'RP':if(!(R>0))throw Error('Model vyžaduje R > 0.');I=Math.sqrt(P/R);U=I*R;break;case 'UI':if(!(U>0&&I>0))throw Error('Při nulových hodnotách nelze určit kladný konečný odpor.');R=U/I;P=U*I;break;case 'UP':if(!(U>0&&P>0))throw Error('Tato dvojice neurčuje kladný konečný odpor a proud.');I=P/U;R=U/I;break;case 'IP':if(!(I>0&&P>0))throw Error('Tato dvojice neurčuje kladný konečný odpor a napětí.');U=P/I;R=U/I;break;default:throw Error('Neznámá dvojice')}
 if(![U,I,R,P,1/R,P*60].every(Number.isFinite)||R<=0)throw Error('Výsledek mimo numerický rozsah.');return {U,I,R,P};}
const colors=[['Černá','#171d26',0,1,null],['Hnědá','#925129',1,10,1],['Červená','#e34842',2,100,2],['Oranžová','#fa8b30',3,1e3,null],['Žlutá','#f2d64d',4,1e4,null],['Zelená','#2c9b57',5,1e5,.5],['Modrá','#3474d7',6,1e6,.25],['Fialová','#a26be7',7,1e7,.1],['Šedá','#8f9aa8',8,1e8,.05],['Bílá','#f2f4f6',9,1e9,null],['Zlatá','#c9a34b',null,.1,5],['Stříbrná','#bcc9d0',null,.01,10]];
const E12=[10,12,15,18,22,27,33,39,47,56,68,82],E24=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
function decode(b){let digits=b.slice(0,-2);if(![2,3].includes(digits.length)||digits[0]===0||digits.some(x=>!Number.isInteger(x)||x<0||x>9)||!colors[b.at(-2)]||colors[b.at(-1)]?.[4]==null)throw Error('Neplatný kód');let R=digits.reduce((a,x)=>a*10+x,0)*colors[b.at(-2)][3],tol=colors[b.at(-1)][4];let norm=R/10**(Math.floor(Math.log10(R))-1);return {R,tol,min:R*(1-tol/100),max:R*(1+tol/100),E12:E12.some(x=>Math.abs(x-norm)<1e-8),E24:E24.some(x=>Math.abs(x-norm)<1e-8)}}
function encode(R,n,tol){if(!(R>0&&Number.isFinite(R)))throw Error('Odpor musí být kladný.');let multIndex=-1,base;for(let i=0;i<colors.length;i++){let x=R/colors[i][3];if(x>=10**(n-3)-1e-8&&x<10**(n-2)-1e-8&&Math.abs(x-Math.round(x))<1e-7){multIndex=i;base=Math.round(x);break}}if(multIndex<0)throw Error('Hodnotu nelze přesně vyjádřit zvoleným počtem pásů.');return [...String(base).split('').map(Number),multIndex,tol]}
function source(E,r,R){if(!(R>0&&r>=0&&E>=0&&[E,r,R].every(Number.isFinite)))throw Error('Neplatný zdroj');let I=E/(r+R),U=I*R;return {I,U,P:U*I,loss:I*I*r,eff:R/(R+r)}}
const api={RV,RA,FUSE,topologies,equivalent,solve,ohm,colors,decode,encode,source};if(typeof module!=='undefined')module.exports=api;else root.Physics=api;
})(globalThis);
