export class UI{
 constructor(){this.handlers={};this.settingsFrom='title';this.settings={volume:.45,sensitivity:1,quality:'high'};this.el=id=>document.getElementById(id);
  const bind=(id,event,fn)=>this.el(id)?.addEventListener(event,fn);
  bind('play-btn','click',()=>this.emit('play'));bind('settings-btn','click',()=>{this.settingsFrom='title';this.show('settings');this.emit('settings')});
  bind('settings-back','click',()=>{this.show(this.settingsFrom==='pause'?'pause':'title');this.emit('settingsBack')});bind('resume-btn','click',()=>this.emit('resume'));bind('restart-btn','click',()=>this.emit('restart'));bind('main-menu-btn','click',()=>this.emit('menu'));bind('pause-settings-btn','click',()=>{this.settingsFrom='pause';this.show('settings');this.emit('settings')});
  bind('result-restart','click',()=>this.emit('resultRestart'));bind('result-menu','click',()=>this.emit('resultMenu'));
  bind('volume','input',e=>{this.settings.volume=+e.target.value;this.emit('volume',this.settings.volume)});
  bind('sensitivity','input',e=>{this.settings.sensitivity=+e.target.value;this.emit('sensitivity',this.settings.sensitivity)});
  bind('quality','change',e=>{this.settings.quality=e.target.value;this.emit('quality',this.settings.quality)});
  document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();this.emit(b.dataset.action)}));
  this.stick={x:0,y:0};const zone=this.el('stick-zone'),knob=this.el('stick');let sid=null;
  const mv=e=>{const r=zone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.min(1,Math.hypot(dx,dy)/45),a=Math.atan2(dy,dx);this.stick.x=Math.cos(a)*d;this.stick.y=Math.sin(a)*d;knob.style.transform=`translate(${this.stick.x*36}px,${this.stick.y*36}px)`};
  const end=e=>{if(e.pointerId!==sid)return;sid=null;this.stick.x=this.stick.y=0;knob.style.transform=''};
  zone.style.touchAction='none';zone.addEventListener('pointerdown',e=>{sid=e.pointerId;zone.setPointerCapture(sid);mv(e)});zone.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e)});zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  this.toastTimer=null;
 }
 on(k,fn){this.handlers[k]=fn}emit(k,v){this.handlers[k]?.(v)}
 show(which){['title','settings','pause','result'].forEach(x=>this.el(`${x}-screen`).classList.toggle('hidden',x!==which));this.el('hud').classList.toggle('hidden',which!=='hud');this.el('mobile-controls').classList.toggle('hidden',which!=='hud'||!matchMedia('(pointer:coarse)').matches)}
 showSettings(v){if(v)this.show('settings')}
 applySettings(s){this.settings={...this.settings,...s};this.el('volume').value=this.settings.volume;this.el('sensitivity').value=this.settings.sensitivity;this.el('quality').value=this.settings.quality}
 update(d){this.el('hp-text').textContent=Math.max(0,Math.ceil(d.hp));this.el('hp-bar').style.width=Math.max(0,d.hp)+'%';this.el('energy-text').textContent=Math.ceil(d.energy);this.el('energy-bar').style.width=d.energy+'%';this.el('objective').innerHTML=`${d.objective} <b>${d.cores}/3</b>`;this.el('cache-count').textContent=`◇ ${d.caches} / 3`;this.el('lives').textContent='♥'.repeat(d.lives)+'♡'.repeat(3-d.lives);this.el('blink-status').textContent=d.blink>0?`BLINK ${d.blink.toFixed(1)}s`:'BLINK READY [Q]';this.el('surge-status').textContent=d.surge>=3?'RELAY SURGE READY [X]':`RELAY SURGE ${d.surge}/3`}
 prompt(s){this.el('prompt').textContent=s}
 toast(s){const e=this.el('toast');e.textContent=s;e.style.opacity=1;clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>e.style.opacity=0,2300)}
 result(win,time,caches,score,best){this.el('result-title').textContent=win?'МИССИЯ ВЫПОЛНЕНА':'МИССИЯ ПРОВАЛЕНА';this.el('result-copy').textContent=win?'Ретранслятор восстановлен. Путь домой снова существует.':'Связь с экспедицией потеряна. Попробуйте ещё раз.';this.el('result-stats').innerHTML=`Время: <strong>${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')}</strong><br>Архивы: <strong>${caches}/3</strong><br>Очки: <strong>${score}</strong><br>Лучший результат: <strong>${best}</strong>`}
}