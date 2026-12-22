// Item boxes, coins and dropped banana peels placed along the circuit.
export const ITEM_KINDS=['cabai','pisang','kerupuk','koin'];
export const ITEM_LABEL={cabai:'🌶 CABAI BOOST',pisang:'🍌 KULIT PISANG',kerupuk:'🍘 KERUPUK SHIELD',koin:'🪙 KOIN'};
export function placePickups(track){
 const boxes=[],coins=[];
 for(let i=0;i<10;i++){const s=(i+0.5)/10*track.length;
  boxes.push({s,lateral:-0.45,active:true,respawn:0},{s:s+60,lateral:0.45,active:true,respawn:0});}
 for(let i=0;i<36;i++)coins.push({s:(i+0.25)/36*track.length,lateral:Math.sin(i*1.7)*0.55,active:true,respawn:0});
 return {boxes,coins,peels:[]};
}
export function nearPickup(track,r,p,range=34){
 let d=Math.abs(((r.s-p.s)%track.length+track.length*1.5)%track.length-track.length/2);
 return d<range&&Math.abs(r.lateral-p.lateral)<0.42;
}
export function randomItem(position){
 const pool=position>=4?['cabai','cabai','kerupuk','koin']:['cabai','pisang','kerupuk','koin','pisang'];
 return pool[Math.floor(Math.random()*pool.length)];
}
