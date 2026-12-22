// Canvas rendering: dirt circuit, sapi carts, HUD and minimap.
import {trackPoint} from './track.js';
import {ITEM_LABEL} from './items.js';
import {racePosition} from './racers.js';

export function drawScene(ctx,W,H,state){
 const {track,racers,player,pickups,time,phase,countdown,message}=state;
 ctx.fillStyle='#58a447';ctx.fillRect(0,0,W,H);
 const pp=trackPoint(track,player.s,player.lateral);
 const cam={x:pp.x,y:pp.y}; const scale=Math.min(W,H)/620;
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,scale);ctx.translate(-cam.x,-cam.y);
 drawGround(ctx,cam,W/scale,H/scale,time);
 drawTrack(ctx,track);
 drawPickups(ctx,track,pickups,time);
 const sorted=[...racers].sort((a,b)=>a.total-b.total);
 for(const r of sorted)drawCart(ctx,track,r,time,r===player);
 ctx.restore();
 drawHud(ctx,W,H,state);
 if(phase==='count')banner(ctx,W,H,String(Math.ceil(countdown)),'Siap-siap… gas pas GO!');
 if(phase==='go'&&time<1.2)banner(ctx,W,H,'GO!','Karapan Sapi Turbo');
 if(message&&phase==='race')toast(ctx,W,message);
 if(phase==='finish')drawFinish(ctx,W,H,state);
 if(phase==='title')drawTitle(ctx,W,H);
}
function drawGround(ctx,cam,w,h,time){
 ctx.fillStyle='#4c9440';
 for(let i=0;i<90;i++){const x=cam.x-w/2+((i*173)%Math.max(1,w)),y=cam.y-h/2+((i*271)%Math.max(1,h));
  ctx.beginPath();ctx.arc(x,y,26+(i%4)*10,0,7);ctx.fill();}
 // rice-field stripes and trees, deterministic scatter
 ctx.fillStyle='#79c25f';
 for(let i=0;i<14;i++){const x=cam.x-w/2+((i*337)%Math.max(1,w));ctx.fillRect(x,cam.y-h/2,44,h);}
 for(let i=0;i<46;i++){const x=cam.x-w/2+((i*419+90)%Math.max(1,w)),y=cam.y-h/2+((i*613+40)%Math.max(1,h));
  ctx.fillStyle='#6b4a2b';ctx.fillRect(x-3,y,6,16);
  ctx.fillStyle=i%3?'#2e7d32':'#43a047';ctx.beginPath();ctx.arc(x,y-8,17+(i%3)*5,0,7);ctx.fill();}
}
function pathTrack(ctx,track){ctx.beginPath();
 track.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
function drawTrack(ctx,track){
 pathTrack(ctx,track);ctx.lineJoin='round';
 ctx.strokeStyle='#f5f0e1';ctx.lineWidth=track.width+26;ctx.stroke();
 ctx.strokeStyle='#c62828';ctx.lineWidth=track.width+14;ctx.setLineDash([46,46]);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='#b07a45';ctx.lineWidth=track.width;ctx.stroke();
 ctx.strokeStyle='#9c683a';ctx.lineWidth=track.width-34;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=4;ctx.setLineDash([30,34]);ctx.stroke();ctx.setLineDash([]);
 // start/finish checker strip
 const p=trackPoint(track,0,0);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
 for(let r=0;r<3;r++)for(let c=0;c<10;c++){ctx.fillStyle=(r+c)%2?'#111':'#fff';
  ctx.fillRect(-14+r*10,-track.width/2+c*(track.width/10),10,track.width/10);}
 ctx.restore();
 // start gantry
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
 ctx.fillStyle='#5d4037';ctx.fillRect(-8,-track.width/2-34,14,34);ctx.fillRect(-8,track.width/2,14,34);
 ctx.fillStyle='#e63946';ctx.fillRect(-12,-track.width/2-40,22,track.width+80);
 ctx.fillStyle='#fff';ctx.font='bold 25px system-ui';ctx.textAlign='center';
 ctx.save();ctx.rotate(Math.PI/2);ctx.fillText('KARAPAN SAPI TURBO',0,8);ctx.restore();ctx.restore();
}
function drawPickups(ctx,track,pickups,time){
 for(const c of pickups.coins){if(!c.active)continue;const p=trackPoint(track,c.s,c.lateral);
  ctx.fillStyle='#ffd60a';ctx.strokeStyle='#b8860b';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(p.x,p.y,11*Math.abs(Math.cos(time*4+c.s))+3,13,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#8a6508';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('Rp',p.x,p.y+4);}
 for(const b of pickups.boxes){if(!b.active)continue;const p=trackPoint(track,b.s,b.lateral);
  const bob=Math.sin(time*3+b.s)*4;ctx.save();ctx.translate(p.x,p.y+bob);ctx.rotate(Math.sin(time*2+b.s)*0.15);
  ctx.fillStyle='#ff8fab';ctx.strokeStyle='#fff';ctx.lineWidth=4;
  roundRect(ctx,-19,-19,38,38,9);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText('?',0,10);ctx.restore();}
 for(const peel of pickups.peels){const p=trackPoint(track,peel.s,peel.lateral);
  ctx.font='30px system-ui';ctx.textAlign='center';ctx.fillText('🍌',p.x,p.y+10);}
}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawCart(ctx,track,r,time,isPlayer){
 const p=trackPoint(track,r.s,r.lateral);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle+(r.spin>0?time*14:0)+(r.drifting?r.latVel*0.22:0));
 if(r.boost>0){ctx.fillStyle='rgba(255,120,0,.75)';
  ctx.beginPath();ctx.moveTo(-58,-12);ctx.lineTo(-105-Math.random()*35,0);ctx.lineTo(-58,12);ctx.fill();}
 if(r.shield>0){ctx.strokeStyle='rgba(255,214,10,.9)';ctx.lineWidth=5;
  ctx.beginPath();ctx.arc(8,0,66,0,7);ctx.stroke();}
 // cart
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,7,58,28,0,0,7);ctx.fill();
 ctx.fillStyle=r.color;roundRect(ctx,-52,-27,62,54,12);ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#8d6e63';ctx.fillRect(-46,-21,48,42);
 // big wheels
 for(const y of[-34,34]){ctx.fillStyle='#263238';ctx.beginPath();ctx.arc(-28,y,17,0,7);ctx.fill();
  ctx.strokeStyle='#ffd60a';ctx.lineWidth=4;ctx.beginPath();
  for(let i=0;i<4;i++){const a=time*8+i*Math.PI/2;ctx.moveTo(-28,y);ctx.lineTo(-28+Math.cos(a)*14,y+Math.sin(a)*14);}ctx.stroke();}
 // driver with headband
 ctx.fillStyle='#8d5524';ctx.beginPath();ctx.arc(-18,0,14,0,7);ctx.fill();
 ctx.fillStyle=r.color;ctx.fillRect(-32,-14,28,9);
 ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('★',-18,-6);
 // two sapi (bulls) pulling
 for(const y of[-19,19]){
  ctx.strokeStyle='#5d4037';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(8,y*0.6);ctx.lineTo(34,y);ctx.stroke();
  ctx.fillStyle=r.hide;ctx.beginPath();ctx.ellipse(48,y,27,15,0,0,7);ctx.fill();
  ctx.strokeStyle='#a1887f';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#6d4c41';ctx.beginPath();ctx.ellipse(38,y,10,13,0,0,7);ctx.fill(); // hump patch
  ctx.fillStyle=r.hide;ctx.beginPath();ctx.ellipse(76,y,14,11,0,0,7);ctx.fill();
  ctx.strokeStyle='#f5f0e1';ctx.lineWidth=5;ctx.beginPath();
  ctx.moveTo(72,y-9);ctx.quadraticCurveTo(84,y-24,94,y-18);
  ctx.moveTo(72,y+9);ctx.quadraticCurveTo(84,y+24,94,y+18);ctx.stroke();
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(82,y-4,2.6,0,7);ctx.arc(82,y+4,2.6,0,7);ctx.fill();
  ctx.fillStyle='#ef9a9a';ctx.beginPath();ctx.ellipse(89,y,5,7,0,0,7);ctx.fill();
  const leg=Math.sin(time*16+r.wobble+(y>0?2:0))*8;
  ctx.strokeStyle='#8d6e63';ctx.lineWidth=5;ctx.beginPath();
  ctx.moveTo(34,y-8);ctx.lineTo(34+leg,y-15);ctx.moveTo(60,y+8);ctx.lineTo(60-leg,y+15);ctx.stroke();
 }
 ctx.restore();
 // name plate
 ctx.save();ctx.translate(p.x,p.y-62);
 ctx.fillStyle=isPlayer?'#e63946':'rgba(20,20,20,.72)';
 roundRect(ctx,-38,-15,76,24,12);ctx.fill();
 ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.textAlign='center';
 ctx.fillText((isPlayer?'▼ ':'')+r.name,0,2);ctx.restore();
}
function panel(ctx,x,y,w,h){ctx.fillStyle='rgba(18,24,18,.78)';roundRect(ctx,x,y,w,h,16);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.stroke();}
function drawHud(ctx,W,H,st){
 const {player,racers,time}=st;const pos=racePosition(racers,player);
 panel(ctx,18,16,300,104);ctx.fillStyle='#fff';ctx.textAlign='left';
 ctx.font='bold 30px system-ui';ctx.fillText(`LAP ${Math.min(3,player.lap)}/3`,36,54);
 ctx.font='bold 24px system-ui';ctx.fillText(`POSISI ${pos}/6`,36,88);
 ctx.font='16px system-ui';ctx.fillStyle='#ffd60a';ctx.fillText(`🪙 ${player.coins}  ⏱ ${fmt(time)}`,185,88);
 panel(ctx,W-268,16,250,104);ctx.fillStyle='#fff';ctx.textAlign='right';
 ctx.font='bold 34px system-ui';ctx.fillText(`${Math.round(player.speed*0.72)} km/j`,W-38,56);
 ctx.font='bold 18px system-ui';ctx.fillStyle=player.item?'#ffd60a':'#bbb';
 ctx.fillText(player.item?ITEM_LABEL[player.item]+'  [SPASI]':'Item: — ambil kotak ?',W-38,90);
 if(player.driftCharge>0.15){panel(ctx,W/2-130,H-64,260,34);
  ctx.fillStyle=player.driftCharge>0.8?'#ff8500':'#ffd60a';
  roundRect(ctx,W/2-118,H-55,236*Math.min(1,player.driftCharge),16,8);ctx.fill();
  ctx.fillStyle='#111';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('DRIFT BOOST',W/2,H-43);}
 drawMinimap(ctx,W,H,st);
 ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='15px system-ui';ctx.textAlign='left';
 ctx.fillText('↑ gas  ↓ rem  ←→ belok  SHIFT drift  SPASI item  •  sentuh: tombol layar',20,H-18);
}
function drawMinimap(ctx,W,H,st){
 const {track,racers,player}=st;const x=W-178,y=H-178,s=0.115;
 panel(ctx,x-12,y-12,164,164);ctx.save();ctx.translate(x+70,y+70);ctx.scale(s,s);
 pathTrack(ctx,track);ctx.strokeStyle='#e9c46a';ctx.lineWidth=95;ctx.lineJoin='round';ctx.stroke();
 ctx.strokeStyle='#8d6e63';ctx.lineWidth=55;ctx.stroke();
 for(const r of racers){const p=trackPoint(track,r.s,r.lateral);
  ctx.fillStyle=r.color;ctx.strokeStyle='#fff';ctx.lineWidth=16;
  ctx.beginPath();ctx.arc(p.x,p.y,r===player?52:38,0,7);ctx.fill();ctx.stroke();}
 ctx.restore();
}
function banner(ctx,W,H,big,small){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.fillStyle='#ffd60a';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=8;
 ctx.font='900 120px system-ui';ctx.strokeText(big,W/2,H/2);ctx.fillText(big,W/2,H/2);
 ctx.fillStyle='#fff';ctx.font='bold 28px system-ui';ctx.fillText(small,W/2,H/2+52);}
function toast(ctx,W,msg){panel(ctx,W/2-220,132,440,46);ctx.fillStyle='#fff';
 ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.fillText(msg,W/2,162);}
function drawTitle(ctx,W,H){
 ctx.fillStyle='rgba(20,30,16,.55)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';
 ctx.fillStyle='#ffd60a';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=9;
 ctx.font='900 76px system-ui';ctx.strokeText('KARAPAN SAPI',W/2,H*0.30);ctx.fillText('KARAPAN SAPI',W/2,H*0.30);
 ctx.fillStyle='#ff6b35';ctx.font='900 64px system-ui';ctx.strokeText('TURBO 🏁',W/2,H*0.30+72);ctx.fillText('TURBO 🏁',W/2,H*0.30+72);
 ctx.fillStyle='#fff';ctx.font='bold 25px system-ui';
 ctx.fillText('Balapan gerobak sapi Madura • 3 lap • 5 lawan • item cabai, pisang & kerupuk',W/2,H*0.30+126);
 ctx.font='bold 30px system-ui';ctx.fillStyle='#06d6a0';
 ctx.fillText('Klik / tekan ENTER buat mulai',W/2,H*0.30+182);
}
function drawFinish(ctx,W,H,st){
 const order=[...st.racers].sort((a,b)=>(b.finished-a.finished)||b.total-a.total);
 panel(ctx,W/2-270,H/2-230,540,460);ctx.textAlign='center';
 ctx.fillStyle='#ffd60a';ctx.font='900 52px system-ui';ctx.fillText('🏆 FINISH!',W/2,H/2-168);
 order.forEach((r,i)=>{ctx.fillStyle=r.color;ctx.font='bold 30px system-ui';
  ctx.fillText(`${i+1}. ${r.name}${r===st.player?'  ← KAMU':''}   🪙${r.coins}`,W/2,H/2-104+i*48);});
 ctx.fillStyle='#fff';ctx.font='bold 22px system-ui';
 ctx.fillText('Tekan R / klik buat balapan lagi',W/2,H/2+196);
}
export function fmt(t){const m=Math.floor(t/60),s=Math.floor(t%60);return `${m}:${String(s).padStart(2,'0')}`;}
