export class AudioSystem{
 constructor(){this.ctx=null;this.volume=.45;this.osc=null}
 ensure(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(C)this.ctx=new C()}if(this.ctx?.state==='suspended')this.ctx.resume()}
 setVolume(v){this.volume=v}
 tone(freq=440,duration=.12,type='sine',gain=.08){this.ensure();if(!this.ctx||!this.volume)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain*this.volume,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration);o.connect(g);g.connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+duration)}
 start(){this.ensure();this.tone(220,.25,'triangle',.04)}
 ping(){this.tone(660,.1,'sine');setTimeout(()=>this.tone(880,.16,'sine'),90)}
 hit(){this.tone(95,.18,'sawtooth',.09)}
 stop(){}
}