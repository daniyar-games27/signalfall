import * as THREE from 'three';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { DroneManager } from './enemies.js';
import { UI } from './ui.js';
import { Save } from './save.js';
import { AudioSystem } from './audio.js';

const mount=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;mount.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9b8973);scene.fog=new THREE.FogExp2(0x9b8973,.012);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,220);
const clock=new THREE.Clock();
const world=createWorld(scene);
const ui=new UI();
const audio=new AudioSystem();
const player=new Player(scene,camera,renderer.domElement,world);
const drones=new DroneManager(scene,world,player);
let state='menu',elapsed=0,cores=0,caches=0,lives=3,relay=false,toastTimer=0,interactHold=0,activeTarget=null;
const saved=Save.load();
ui.applySettings(saved.settings||{});
ui.on('play',startGame);ui.on('resume',()=>setState('playing'));ui.on('pause',()=>setState('paused'));
ui.on('restart',startGame);ui.on('menu',()=>{setState('menu');ui.show('title')});
ui.on('settings',()=>{ui.showSettings(true)});ui.on('settingsBack',()=>{});
ui.on('volume',v=>{audio.setVolume(v);Save.patch({settings:{...ui.settings,volume:v}})});
ui.on('sensitivity',v=>{player.sensitivity=v;Save.patch({settings:ui.settings})});
ui.on('quality',v=>{renderer.setPixelRatio(Math.min(devicePixelRatio,v==='low'?1:v==='medium'?1.35:1.8));renderer.setSize(innerWidth,innerHeight);Save.patch({settings:ui.settings})});
ui.on('resultRestart',startGame);ui.on('resultMenu',()=>{setState('menu');ui.show('title')});
ui.on('fire',()=>player.fire(false));ui.on('jump',()=>player.jump());ui.on('interact',()=>interact());
ui.on('focus',()=>player.fire(true));

function lockPointer(){if(isTouch())return;try{const r=renderer.domElement.requestPointerLock?.();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function setState(s){state=s;ui.show(s==='playing'?'hud':s==='paused'?'pause':s==='menu'?'title':s==='settings'?'settings':s==='result'?'result':'title');if(s!=='playing'){player.keys.clear();player.unlock();ui.stick.x=ui.stick.y=0}else lockPointer();player.enabled=s==='playing';}
function isTouch(){return matchMedia('(pointer:coarse)').matches}
function startGame(){
  world.reset();player.reset();drones.reset();cores=0;caches=0;lives=3;relay=false;elapsed=0;interactHold=0;
  setState('playing');ui.update({hp:100,energy:100,cores,caches,lives,objective:'НАЙДИТЕ СИГНАЛЬНЫЕ ЯДРА',blink:0,surge:0});
  ui.toast('ОПЕРАЦИЯ НАЧАЛАСЬ');audio.start();
}
function interact(){
  if(state!=='playing')return;
  const target=world.nearestInteractable(player.position,2.7,cores,relay);
  if(!target){ui.toast('НЕТ ОБЪЕКТОВ ДЛЯ ВЗАИМОДЕЙСТВИЯ');return}
  if(target.type==='core'){world.collectCore(target);cores++;player.addSurge(1);player.checkpoint.copy(player.position);ui.toast(`СИГНАЛЬНОЕ ЯДРО ${cores}/3 ПОЛУЧЕНО`);audio.ping();}
  else if(target.type==='cache'){world.collectCache(target);caches++;ui.toast('АРХИВНЫЙ ФРАГМЕНТ СОХРАНЁН');audio.ping();}
  else if(target.type==='relay'&&cores===3){relay=true;world.activateRelay();ui.toast('РЕТРАНСЛЯТОР АКТИВЕН — К ЭВАКУАЦИИ');audio.ping();}
  else if(target.type==='extract'&&relay){finish(true);}
}
function finish(win){
  setState('result');const score=(win?1000:0)+caches*250+Math.max(0,600-Math.floor(elapsed))*2;
  const prev=Save.load(),best=Math.max(prev.bestScore||0,score);Save.patch({bestScore:best,completed:win||prev.completed});
  ui.result(win,elapsed,caches,score,best);audio.stop();
}
function damage(amount){
  player.hp-=amount;audio.hit();
  if(player.hp<=0){lives--;if(lives>0){player.hp=100;player.energy=100;player.position.copy(player.checkpoint);player.velocity.set(0,0,0);drones.resetNearby();ui.toast(`ПЕРЕЗАГРУЗКА • ОСТАЛОСЬ ЖИЗНЕЙ: ${lives}`)}else finish(false);}
}
function update(dt){
  elapsed+=dt;player.stick=ui.stick;player.update(dt);
  drones.update(dt);
  const target=world.nearestInteractable(player.position,3,cores,relay);
  ui.prompt(target?target.label:'');
  if(player.keys.has('KeyE')){player.keys.delete('KeyE');interact()}
  if(player.keys.has('KeyQ')){player.blink();player.keys.delete('KeyQ')}
  if(player.keys.has('KeyX')){if(player.surge>=3){player.surge=0;drones.emp(6);ui.toast('RELAY SURGE');audio.ping()}player.keys.delete('KeyX')}
  for(const bolt of drones.bolts){if(bolt.position.distanceTo(player.position)<.8){bolt.userData.dead=true;damage(12)}}
  drones.bolts=drones.bolts.filter(b=>!b.userData.dead);
  const objective=cores<3?`НАЙДИТЕ СИГНАЛЬНЫЕ ЯДРА ${cores}/3`:!relay?'АКТИВИРУЙТЕ РЕТРАНСЛЯТОР':'ДОБЕРИТЕСЬ ДО ЭВАКУАЦИИ';
  ui.update({hp:player.hp,energy:player.energy,cores,caches,lives,objective,blink:player.blinkCooldown,surge:player.surge});
  world.update(dt,elapsed);
}
function loop(){
  requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);
  if(state==='playing')update(dt);
  player.updateCamera(dt);
  drones.updateVisuals(dt);
  renderer.render(scene,camera);
}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
addEventListener('keydown',e=>{if(e.code==='Escape'){if(state==='playing')setState('paused');else if(state==='paused')setState('playing')}});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==renderer.domElement&&state==='playing'&&!isTouch())setState('paused')});
document.addEventListener('pointerlockerror',()=>{ui.toast('КЛИКНИТЕ ПО ИГРЕ, ЧТОБЫ УПРАВЛЯТЬ КАМЕРОЙ')});
drones.onHit=damage;
window.addEventListener('beforeunload',()=>audio.stop());
