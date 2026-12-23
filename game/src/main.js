// Karapan Sapi Turbo: race loop, player driving, items and finish logic.
import {buildTrack,curvatureAt} from './track.js';
import {makeRacers,aiDrive,racePosition} from './racers.js';
import {placePickups,nearPickup,randomItem,ITEM_LABEL} from './items.js';
import {drawScene} from './render.js';
import {RaceAudio} from './audio.js';

const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const status=document.getElementById('status');
const track=buildTrack(),audio=new RaceAudio();
const keys={};let touch={gas:false,brake:false,left:false,right:false,drift:false};
let state;
function reset(phase='title'){
 const racers=makeRacers(track);
 state={track,racers,player:racers[0],pickups:placePickups(track),
  time:0,phase,countdown:3.2,message:'',msgUntil:0,lastCount:4};
}
reset();
const shot=new URLSearchParams(location.search).get('shot');
if(shot)document.querySelectorAll('.pad').forEach(el=>el.style.display='none');
if(shot==='start'){state.phase='count';state.countdown=2.4;}
if(shot==='play'){stagePlay();}
if(shot==='finish'){stageFinish();}
function stagePlay(){
 state.phase='race';state.time=74;
 state.racers.forEach((r,i)=>{r.s=track.length*0.34-i*95;r.total=track.length+r.s;
  r.lap=2;r.speed=265-i*9;r.lateral=[0,0.45,-0.5,0.25,-0.3,0.6][i];});
 state.player.item='cabai';state.player.coins=7;state.player.boost=1.4;
 state.pickups.peels.push({s:state.player.s+260,lateral:-0.2});
 state.message='🌶 CABAI BOOST! Kejar Sari!';state.msgUntil=999;
}
function stageFinish(){
 state.phase='finish';state.time=182;
 state.racers.forEach((r,i)=>{r.s=track.length-30-i*80;r.total=track.length*3-i*80;
  r.lap=3;r.speed=0;r.finished=i<3;r.coins=12-i*2;r.lateral=(i%2?0.4:-0.4);});
}
function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;}
addEventListener('resize',resize);resize();
addEventListener('keydown',e=>{keys[e.code]=true;audio.unlock();
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.code==='Enter'&&state.phase==='title')startRace();
 if(e.code==='KeyR'&&state.phase==='finish'){reset();startRace();}
 if(e.code==='Space')useItem();
 if(e.code==='KeyP'||e.code==='Escape')togglePause();
});
addEventListener('blur',()=>{if(state.phase==='race'&&!state.paused)togglePause(true);});
function togglePause(auto=false){
 if(state.phase!=='race')return;
 state.paused=!state.paused;
 status.textContent=state.paused?'Jeda — tekan P untuk lanjut':'Balapan lanjut';
 if(state.paused)say(auto?'⏸ Jeda otomatis — tekan P buat lanjut':'⏸ Jeda — tekan P buat lanjut');
 else say('▶ Lanjut! Gas sapinya!');
}
addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{audio.unlock();
 if(state.phase==='title')startRace();
 else if(state.phase==='finish'){reset();startRace();}
});
for(const [id,key] of [['btn-gas','gas'],['btn-brake','brake'],['btn-left','left'],['btn-right','right'],['btn-drift','drift']]){
 const el=document.getElementById(id);if(!el)continue;
 el.addEventListener('pointerdown',e=>{e.preventDefault();audio.unlock();touch[key]=true;
  if(state.phase==='title')startRace();});
 for(const ev of['pointerup','pointerleave','pointercancel'])el.addEventListener(ev,()=>touch[key]=false);
}
document.getElementById('btn-item')?.addEventListener('pointerdown',e=>{e.preventDefault();audio.unlock();useItem();});
function startRace(){reset('count');state.phase='count';status.textContent='Balapan dimulai, hitung mundur';}
function say(msg){state.message=msg;state.msgUntil=state.time+2.4;}
function useItem(){
 const p=state.player;if(state.phase!=='race'||!p.item)return;
 const item=p.item;p.item=null;
 if(item==='cabai'){p.boost=2.2;audio.boost();say('🌶 CABAI BOOST! Sapi ngebut!');}
 if(item==='pisang'){state.pickups.peels.push({s:p.s-70,lateral:p.lateral});audio.pickup();say('🍌 Kulit pisang dilempar ke belakang!');}
 if(item==='kerupuk'){p.shield=6;audio.pickup();say('🍘 Kerupuk shield aktif!');}
 if(item==='koin'){p.coins+=5;p.boost=Math.max(p.boost,1);audio.coin();say('🪙 +5 koin dan boost kecil!');}
}
function hitPeel(r){
 if(r.shield>0){r.shield=0;if(r===state.player)say('🍘 Kerupuk menahan kulit pisang!');return;}
 r.spin=1.1;r.speed*=0.25;if(r===state.player){audio.spin();say('🍌 Kepleset kulit pisang!');}
}
function update(dt){
 const st=state;
 if(st.phase==='count'){st.countdown-=dt;
  const c=Math.ceil(st.countdown);
  if(c!==st.lastCount&&c>=1){st.lastCount=c;audio.count(false);}
  if(st.countdown<=0){st.phase='race';st.time=0;audio.count(true);say('GO! Gas sapinya!');}
  return;}
 if(st.phase!=='race'||st.paused)return;
 st.time+=dt;
 if(st.time>st.msgUntil)st.message='';
 const p=st.player,curv=curvatureAt(track,p.s);
 // player driving: gas/brake, steering moves across the dirt, drift charges boost
 const gas=keys.ArrowUp||keys.KeyW||touch.gas, brake=keys.ArrowDown||keys.KeyS||touch.brake;
 const steer=((keys.ArrowRight||keys.KeyD||touch.right)?1:0)-((keys.ArrowLeft||keys.KeyA||touch.left)?1:0);
 const wantDrift=(keys.ShiftLeft||keys.ShiftRight||touch.drift)&&steer!==0&&p.speed>150;
 if(p.spin>0){p.spin-=dt;p.speed=Math.max(0,p.speed-260*dt);}
 else{
  const max=272+(p.boost>0?105:0)-Math.min(70,Math.abs(curv)*95);
  if(gas)p.speed=Math.min(max,p.speed+150*dt);
  else p.speed=Math.max(0,p.speed-55*dt);
  if(brake)p.speed=Math.max(0,p.speed-230*dt);
  if(Math.abs(p.lateral)>0.92)p.speed=Math.max(0,p.speed-120*dt); // muddy edge
  p.latVel=steer*(wantDrift?2.5:1.65);
  p.lateral=Math.max(-1.08,Math.min(1.08,p.lateral+p.latVel*dt));
  if(wantDrift){p.drifting=true;p.driftCharge=Math.min(1.2,p.driftCharge+dt*0.75);}
  else{if(p.drifting&&p.driftCharge>0.45){p.boost=Math.max(p.boost,p.driftCharge*1.5);audio.boost();say('💨 Drift boost!');}
   p.drifting=false;p.driftCharge=0;}
 }
 p.boost=Math.max(0,p.boost-dt);p.shield=Math.max(0,p.shield-dt);
 advance(p,dt);
 for(const r of st.racers){if(r===p)continue;
  if(r.spin>0){r.spin-=dt;r.speed=Math.max(0,r.speed-260*dt);}
  else aiDrive(r,track,curvatureAt(track,r.s),dt,st.time);
  r.boost=Math.max(0,r.boost-dt);r.shield=Math.max(0,r.shield-dt);
  advance(r,dt);
  if(!r.item&&Math.random()<dt*0.02)r.item=randomItem(racePosition(st.racers,r));
  if(r.item&&Math.random()<dt*0.12){const it=r.item;r.item=null;
   if(it==='cabai')r.boost=2; if(it==='kerupuk')r.shield=6;
   if(it==='pisang')st.pickups.peels.push({s:r.s-70,lateral:r.lateral});}
 }
 collect(p);
 for(const r of st.racers)for(const peel of st.pickups.peels)
  if(!peel.dead&&nearPickup(track,r,peel,30)){peel.dead=true;hitPeel(r);}
 st.pickups.peels=st.pickups.peels.filter(x=>!x.dead);
 for(const b of st.pickups.boxes){if(!b.active&&(b.respawn-=dt)<=0)b.active=true;}
 for(const c of st.pickups.coins){if(!c.active&&(c.respawn-=dt)<=0)c.active=true;}
 audio.setEngine(p.speed,p.boost>0);
 if(p.finished||st.racers.every(r=>r.finished)){st.phase='finish';
  status.textContent=`Finish posisi ${racePosition(st.racers,p)} dari 6`;}
}
function advance(r,dt){
 const before=r.s;r.s+=r.speed*dt;r.total+=r.speed*dt;
 if(before<track.length&&r.s>=track.length){r.s-=track.length;r.lap++;
  if(r.lap>3&&!r.finished){r.finished=true;r.finishTime=state.time;
   if(r===state.player)say('🏁 Kamu finish!');}
  else if(r===state.player)say(`🏁 Lap ${r.lap} dari 3`);}
}
function collect(p){
 for(const b of state.pickups.boxes)if(b.active&&nearPickup(track,p,b)){
  b.active=false;b.respawn=9;
  if(!p.item){p.item=randomItem(racePosition(state.racers,p));audio.pickup();
   say(`Dapat item: ${ITEM_LABEL[p.item]} — SPASI buat pakai`);}}
 for(const c of state.pickups.coins)if(c.active&&nearPickup(track,p,c,30)){
  c.active=false;c.respawn=14;p.coins++;audio.coin();
  if(p.coins%10===0){p.boost=Math.max(p.boost,1.2);say('🪙 10 koin = boost!');}}
}
let last=performance.now();
function frame(now){
 const dt=Math.min(0.05,(now-last)/1000);last=now;
 if(!shot)update(dt);
 ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
 drawScene(ctx,innerWidth,innerHeight,state);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
