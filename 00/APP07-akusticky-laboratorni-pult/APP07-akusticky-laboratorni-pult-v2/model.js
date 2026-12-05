'use strict';
const Acoustic = (()=>{
 const air=t=>331.3*Math.sqrt((t+273.15)/273.15);
 const note=(f,a=440)=>{const n=69+12*Math.log2(f/a),m=Math.round(n);return {m,cents:100*(n-m),name:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((m%12)+12)%12]+(Math.floor(m/12)-1)}};
 const freq=(m,a=440)=>a*2**((m-69)/12);
 const coeff=(type,n)=>type==='sine'?(n===1?1:0):type==='square'?(n%2?1/n:0):type==='triangle'?(n%2?1/n**2:0):1/n;
 const wave=(type,p)=>{let x=((p/(2*Math.PI)%1)+1)%1;return type==='square'?(x<.5?1:-1):type==='triangle'?1-4*Math.abs(x-.5):type==='sawtooth'?2*x-1:Math.sin(p)};
 const beats=(f1,f2,r,t)=>{const p=2*Math.PI*(f2-f1)*t;return Math.sqrt(1+r*r+2*r*Math.cos(p))/(1+r)};
 const intensity=d=>1e-12*10**(d/10),pressure=d=>2e-5*10**(d/20);
 const combine=(d,n)=>d+10*Math.log10(n);
 const resonance=(c,l,n,closed)=>c*(closed?2*n-1:n)/(closed?4*l:2*l);
 const doppler=(f,c,vs,vo)=>f*(c+vo)/(c-vs);
 const audible=(f,sr=48000)=>f>=20&&f<=12000&&f<sr/2;
 return {air,note,freq,coeff,wave,beats,intensity,pressure,combine,resonance,doppler,audible};
})();
if(typeof module!=='undefined')module.exports=Acoustic;
