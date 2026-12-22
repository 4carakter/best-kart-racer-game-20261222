// Closed dirt circuit defined by control points, sampled with Catmull-Rom.
export const CONTROL = [
 [0,-520],[330,-470],[520,-250],[430,-40],[560,180],[380,390],[90,330],
 [-80,520],[-390,470],[-540,220],[-420,-20],[-560,-260],[-330,-430]
];
export function buildTrack(samples=900){
 const pts=[];
 for(let i=0;i<CONTROL.length;i++){
  const p0=CONTROL[(i-1+CONTROL.length)%CONTROL.length],p1=CONTROL[i],
        p2=CONTROL[(i+1)%CONTROL.length],p3=CONTROL[(i+2)%CONTROL.length];
  const n=Math.floor(samples/CONTROL.length);
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;
   pts.push([0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
             0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);}
 }
 let length=0; const cum=[0];
 for(let i=1;i<=pts.length;i++){const a=pts[i-1],b=pts[i%pts.length];length+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(length);}
 return {pts,cum,length,width:150};
}
export function trackPoint(track,s,lateral=0){
 const L=track.length; s=((s%L)+L)%L;
 let lo=0,hi=track.cum.length-1;
 while(lo<hi){const mid=(lo+hi)>>1; if(track.cum[mid]<s)lo=mid+1; else hi=mid;}
 const i=Math.max(1,lo), seg=track.cum[i]-track.cum[i-1]||1, t=(s-track.cum[i-1])/seg;
 const a=track.pts[(i-1)%track.pts.length], b=track.pts[i%track.pts.length];
 const x=a[0]+(b[0]-a[0])*t, y=a[1]+(b[1]-a[1])*t;
 let dx=b[0]-a[0], dy=b[1]-a[1]; const m=Math.hypot(dx,dy)||1; dx/=m; dy/=m;
 return {x:x-dy*lateral*(track.width/2), y:y+dx*lateral*(track.width/2), angle:Math.atan2(dy,dx), nx:-dy, ny:dx};
}
export function curvatureAt(track,s){
 const a=trackPoint(track,s-40).angle,b=trackPoint(track,s+40).angle;
 let d=b-a; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return d;
}
