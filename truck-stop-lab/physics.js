/* Truck Stop Lab: physics and rules. No page code here, so it can be tested on its own.
   Model: level road, brakes give one constant net force F, no air drag. stop time = m*v/F */
(function(root){
const EMPTY=1600,CRATE=100,FORCES=[2500,3200,4000],VMIN=2,VMAX=12;
const mass=c=>EMPTY+CRATE*c, p=(c,v)=>mass(c)*v, time=(c,v,F)=>p(c,v)/F, dist=(c,v,F)=>v*time(c,v,F)/2;
const readOK=(typed,t)=>Math.abs(typed-t)<=.151;
const span=a=>Math.max(...a)-Math.min(...a);
const pick=(a,not)=>{const b=a.filter(x=>x!==not);return b[Math.floor(Math.random()*b.length)]};
function untested(tested){const o=[];for(let v=VMIN+1;v<=VMAX;v++)if(!tested.includes(v))o.push(v);return pick(o)}
/* Two-truck part. Both trucks get new, stronger brakes (F2). A truck is [mass, speed]. */
const F2=8000,time2=([m,v])=>m*v/F2,first=(a,b)=>Math.sign(a[0]*a[1]-b[0]*b[1]); // -1: a stops first, 0: tie, 1: b stops first
// Hunt: both masses are given, the student only picks orange's speed (2, 4, ... 12). Mostly double/half pairs, then one third.
const BET=[[2000,8],[4000,4]],ROUNDS=[{a:[2000,12],m:4000,w:'twice'},{a:[8000,2],m:4000,w:'half'},{a:[4000,8],m:8000,w:'twice'},{a:[6000,4],m:2000,w:'one third of'}];
const RULES={'+':(m,v)=>m+v,'\u2212':(m,v)=>m-v,'\u00d7':(m,v)=>m*v,'\u00f7':(m,v)=>m/v};
// prediction pairs: the lighter truck is always faster, so mass alone or speed alone never gives the answer away
const POOL={'-1':[],0:[],1:[]};for(const m of[2000,4000,6000])for(let n=m+2000;n<=8000;n+=2000)for(let v=4;v<=12;v+=2)for(let u=2;u<v;u+=2){const d=m*v-n*u;if(m*v<=48000&&n*u<=48000&&m*v>=8000&&n*u>=8000&&(!d||Math.abs(d)>=4000&&Math.abs(d)<=16000))POOL[Math.sign(d)].push([[m,v],[n,u]])}
function deal(not){let q;do{q=pick(POOL[pick([-1,0,1])]);if(Math.random()<.5)q=[q[1],q[0]]}while(not&&JSON.stringify(q)===JSON.stringify(not));return q.map(t=>[...t])}
root.TS={EMPTY,CRATE,FORCES,VMIN,VMAX,mass,p,time,dist,readOK,span,pick,untested,F2,time2,first,BET,ROUNDS,RULES,POOL,deal};
if(typeof module!=='undefined')module.exports=root.TS;
})(typeof window!=='undefined'?window:globalThis);
