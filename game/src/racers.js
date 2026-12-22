// Racer state and AI driving for the six sapi carts.
export const RACER_DEFS=[
 {name:'KAMU', color:'#e63946', hide:'#fff1d6', skill:1.0, player:true},
 {name:'Sari', color:'#2a9d8f', hide:'#f4e3c1', skill:0.985},
 {name:'Bimo', color:'#4361ee', hide:'#e8dcc8', skill:0.975},
 {name:'Rara', color:'#f77f00', hide:'#fff1d6', skill:0.965},
 {name:'Damar', color:'#8338ec', hide:'#d9c7a7', skill:0.955},
 {name:'Intan', color:'#06d6a0', hide:'#f4e3c1', skill:0.945},
];
export function makeRacers(track){
 return RACER_DEFS.map((d,i)=>({
  ...d, s:[-125,-35,-65,-95,-155,-185][i], lateral:(i%2?0.42:-0.42), latVel:0,
  speed:0, lap:1, total:[-125,-35,-65,-95,-155,-185][i], item:null, shield:0,
  boost:0, spin:0, driftCharge:0, drifting:false, coins:0, finished:false,
  finishTime:0, wobble:Math.random()*10, laneBias:(Math.random()-0.5)*0.5,
 }));
}
export function racePosition(racers,r){
 return 1+racers.filter(o=>o!==r&&(o.finished&&!r.finished||o.total>r.total)).length;
}
export function aiDrive(r,track,curvature,dt,time){
 const target=255*r.skill*(1-Math.min(0.38,Math.abs(curvature)*0.55))+(r.boost>0?95:0);
 r.speed+=(target-r.speed)*Math.min(1,dt*1.4);
 const want=Math.max(-0.75,Math.min(0.75,r.laneBias+Math.sin(time*0.5+r.wobble)*0.35-curvature*0.8));
 r.lateral+=(want-r.lateral)*Math.min(1,dt*1.8);
}
