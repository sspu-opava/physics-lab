/* Čisté výpočty, SI. Bez závislostí. */
(function(root){'use strict';
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI, norm=d=>((d%360)+360)%360;
const polar=(x,y)=>{const r=Math.hypot(x,y);return {r,angle:r<1e-10?null:norm(deg(Math.atan2(y,x)))};};
const cart=(r,d)=>[r*Math.cos(rad(d)),r*Math.sin(rad(d))];
const vector=(u,v,w=[0,0],op='sum',k=1)=>{const factor=op==='sub'?-1:op==='scale'?0:1, uf=op==='scale'?k:1;const x=uf*u[0]+factor*v[0]+(op==='sum'?w[0]:0),y=uf*u[1]+factor*v[1]+(op==='sum'?w[1]:0);const dot=u[0]*v[0]+u[1]*v[1],cross=u[0]*v[1]-u[1]*v[0],p=Math.hypot(...u)*Math.hypot(...v);return {x,y,...polar(x,y),dot,cross,between:p<1e-10?null:deg(Math.acos(Math.max(-1,Math.min(1,dot/p))))};};
const motion=(x0,v0,a,t)=>{const displacement=v0*t+a*t*t/2,v=v0+a*t,turn=a===0?Infinity:-v0/a;let distance=Math.abs(displacement);if(turn>0&&turn<t){const d=v0*turn+a*turn*turn/2;distance=Math.abs(d)+Math.abs(displacement-d);}return {x:x0+displacement,v,a,displacement,distance,avg:t>0?displacement/t:null,speedAvg:t>0?distance/t:null,turn};};
const incline=(m,g,angle,ms,mk,L,t)=>{const r=rad(angle),Fg=m*g,parallel=Fg*Math.sin(r),N=Fg*Math.cos(r),starts=parallel>ms*N+1e-9,friction=starts?mk*N:parallel,a=starts?(parallel-friction)/m:0,end=a>0?Math.sqrt(2*L/a):Infinity,elapsed=Math.min(t,end);return {Fg,parallel,N,friction,a,net:m*a,starts,critical:deg(Math.atan(ms)),end,elapsed,x:Math.min(L,a*elapsed*elapsed/2),v:a*elapsed,done:t>=end};};
const river=(width,speed,current,heading)=>{const a=rad(heading),vx=current+speed*Math.cos(a),vy=speed*Math.sin(a),canCross=vy>1e-9,time=canCross?width/vy:Infinity;return {vx,vy,...polar(vx,vy),canCross,time,drift:canCross?vx*time:null,aim:current<speed?deg(Math.acos(-current/speed)):null};};
const circle=(r,f,phase,t)=>{const omega=2*Math.PI*f,theta=rad(phase)+omega*t;return {omega,theta,v:Math.abs(omega*r),a:omega*omega*r,period:f>0?1/f:Infinity,x:r*Math.cos(theta),y:r*Math.sin(theta),vx:-omega*r*Math.sin(theta),vy:omega*r*Math.cos(theta),ax:-omega*omega*r*Math.cos(theta),ay:-omega*omega*r*Math.sin(theta),distance:Math.abs(omega*r*t)};};
const M={rad,deg,norm,polar,cart,vector,motion,incline,river,circle};if(typeof module!=='undefined')module.exports=M;else root.Physics=M;
})(globalThis);
