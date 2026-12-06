"use strict";
const ScaleModel=(()=>{
const c=299792458,h=6.62607015e-34,e=1.602176634e-19,AU=149597870700,LY=c*31557600,PC=648000/Math.PI*AU,PL=1.616255e-35;
const prefixes=[[-30,'q','quecto'],[-27,'r','ronto'],[-24,'y','yocto'],[-21,'z','zepto'],[-18,'a','atto'],[-15,'f','femto'],[-12,'p','piko'],[-9,'n','nano'],[-6,'µ','mikro'],[-3,'m','mili'],[-2,'c','centi'],[-1,'d','deci'],[0,'','bez předpony'],[1,'da','deka'],[2,'h','hekto'],[3,'k','kilo'],[6,'M','mega'],[9,'G','giga'],[12,'T','tera'],[15,'P','peta'],[18,'E','exa'],[21,'Z','zetta'],[24,'Y','yotta'],[27,'R','ronna'],[30,'Q','quetta']];
const units=[['lp','Planckova délka',PL],['angstrom','Å',1e-10],...prefixes.map(([p,s,n])=>[s+'m',s+'m · '+n,10**p]),['au','au (AU)',AU],['ly','ly',LY],['pc','pc',PC],['kpc','kpc',PC*1e3],['mpc','Mpc',PC*1e6],['gpc','Gpc',PC*1e9],['in','palec',.0254],['ft','stopa',.3048],['mi','míle',1609.344]];
const min=1e-35,max=1e27;
function parse(s){s=String(s).trim().replace(',','.'); if(!/^[+\-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+\-]?\d+)?$/i.test(s))return NaN;let x=Number(s);return Number.isFinite(x)?x:NaN;}
function valid(x){return Number.isFinite(x)&&x>=min&&x<=max;}
function compare(x,y,ref){if(!valid(x)||!valid(y)||!valid(ref))throw Error('Délka musí být od 10⁻³⁵ do 10²⁷ m.');let ratio=x/y;return {ratio,orders:Math.log10(ratio),area:ratio**2,volume:ratio**3,scaled:ratio*ref};}
function convert(v,u){let x=v*units.find(z=>z[0]===u)?.[2];if(v===0)return 0;if(!valid(x))throw Error('Zadej nezápornou délku v rozsahu atlasu nebo nulu.');return x;}
function fmt(x){if(!Number.isFinite(x))return '—';if(x===0)return '0';if(Math.abs(x)<.001||Math.abs(x)>=1e5)return x.toExponential(3).replace('.',',').replace('e+','e');return x.toLocaleString('cs-CZ',{maximumSignificantDigits:5});}
function length(x){if(x===0)return '0 m';let u=x>=LY?['ly',LY]:x>=AU?['au',AU]:x>=1000?['km',1000]:x>=1?['m',1]:x>=.01?['cm',.01]:x>=.001?['mm',.001]:x>=1e-6?['µm',1e-6]:x>=1e-9?['nm',1e-9]:x>=1e-12?['pm',1e-12]:x>=1e-15?['fm',1e-15]:['m',1];return fmt(x/u[1])+' '+u[0];}
function duration(s){let u=s>=31557600?['let',31557600]:s>=86400?['d',86400]:s>=3600?['h',3600]:s>=60?['min',60]:s>=1?['s',1]:s>=.001?['ms',.001]:s>=1e-6?['µs',1e-6]:s>=1e-9?['ns',1e-9]:s>=1e-12?['ps',1e-12]:s>=1e-15?['fs',1e-15]:['s',1];return fmt(s/u[1])+' '+u[0];}
function optics(wavelength,na,px,field){return {rayleigh:.61*wavelength/na,pixel:field/px,nyquist:2*field/px};}
return {c,h,e,AU,LY,PC,PL,prefixes,units,min,max,parse,valid,compare,convert,fmt,length,duration,optics};})();
if(typeof module!=="undefined")module.exports=ScaleModel;
