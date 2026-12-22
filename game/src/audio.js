// Procedural WebAudio: engine hum, cowbell, boost and spin sounds. No assets.
export class RaceAudio{
 constructor(){this.ctx=null;this.engine=null;}
 unlock(){ if(this.ctx)return; try{
  this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type='sawtooth';o.frequency.value=55;g.gain.value=0.0;o.connect(g).connect(this.ctx.destination);o.start();
  this.engine={o,g}; }catch(e){} }
 setEngine(speed,boost){ if(!this.engine)return;
  this.engine.o.frequency.value=50+speed*0.55+(boost?35:0);
  this.engine.g.gain.value=Math.min(0.05,0.012+speed*0.00012); }
 tone(f,d=0.15,type='square',v=0.06){ if(!this.ctx)return;
  const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,f*0.6),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);
  o.connect(g).connect(this.ctx.destination);o.start();o.stop(t+d); }
 pickup(){this.tone(880,.12,'square',.05);setTimeout(()=>this.tone(1320,.14,'square',.05),70);}
 boost(){this.tone(300,.4,'sawtooth',.07);}
 spin(){this.tone(700,.5,'triangle',.08);}
 coin(){this.tone(1560,.1,'square',.045);}
 count(final){this.tone(final?1046:523,final?.5:.18,'square',.08);}
}
