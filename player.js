import * as THREE from 'three';
export class Player{
 constructor(scene,camera,dom,world){
  this.scene=scene;this.camera=camera;this.dom=dom;this.world=world;this.position=new THREE.Vector3(0,0,5);this.velocity=new THREE.Vector3();this.direction=new THREE.Vector3();this.keys=new Set();this.hp=100;this.energy=100;this.surge=0;this.blinkCooldown=0;this.fireCooldown=0;this.focusCooldown=0;this.sensitivity=1;this.enabled=false;this.yaw=0;this.pitch=-.12;this.onGround=true;this.checkpoint=this.position.clone();
  this.root=new THREE.Group();scene.add(this.root);
  const cloth=new THREE.MeshStandardMaterial({color:0xb28b61,roughness:.9}),armor=new THREE.MeshStandardMaterial({color:0x263a42,metalness:.45,roughness:.4}),scarf=new THREE.MeshStandardMaterial({color:0x28bcb7,roughness:.65}),skin=new THREE.MeshStandardMaterial({color:0x9b6d50});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,4,8),cloth);torso.position.y=1.35;torso.castShadow=true;this.root.add(torso);
  const vest=new THREE.Mesh(new THREE.BoxGeometry(.78,.68,.38),armor);vest.position.set(0,1.42,.02);vest.castShadow=true;this.root.add(vest);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),skin);head.position.y=2.12;head.castShadow=true;this.root.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:0x201c1a}));hair.position.y=2.2;this.root.add(hair);
  const scarfMesh=new THREE.Mesh(new THREE.BoxGeometry(.78,.14,.2),scarf);scarfMesh.position.set(0,1.88,-.08);this.root.add(scarfMesh);
  this.arm=new THREE.Mesh(new THREE.BoxGeometry(.17,.18,.36),new THREE.MeshStandardMaterial({color:0x55e6de,emissive:0x168c88,emissiveIntensity:1.5}));this.arm.position.set(-.42,1.38,-.1);this.root.add(this.arm);
  for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.65,3,6),armor);leg.position.set(x,.48,0);leg.castShadow=true;this.root.add(leg)}
  this.muzzle=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.42,8),new THREE.MeshStandardMaterial({color:0x293d45,metalness:.7}));this.muzzle.rotation.x=Math.PI/2;this.muzzle.position.set(.35,1.35,-.55);this.root.add(this.muzzle);
  this.projectiles=[];this.bind();
 }
 bind(){
  addEventListener('keydown',e=>{this.keys.add(e.code);if(e.code==='Space')e.preventDefault()});
  addEventListener('keyup',e=>this.keys.delete(e.code));
  this.dom.addEventListener('mousemove',e=>{if(document.pointerLockElement===this.dom&&this.enabled){this.yaw-=e.movementX*.002*this.sensitivity;this.pitch=Math.max(-.8,Math.min(.5,this.pitch-e.movementY*.0017*this.sensitivity))}});
  this.dom.addEventListener('mousedown',e=>{if(!this.enabled)return;if(document.pointerLockElement!==this.dom&&!matchMedia('(pointer:coarse)').matches){this.dom.requestPointerLock?.();return}if(e.button===0)this.fire(false);if(e.button===2)this.fire(true)});
  let lid=null,lx=0,ly=0;this.dom.style.touchAction='none';
  this.dom.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&this.enabled&&lid===null){lid=e.pointerId;lx=e.clientX;ly=e.clientY}});
  this.dom.addEventListener('pointermove',e=>{if(e.pointerId===lid&&this.enabled){this.yaw-=(e.clientX-lx)*.005*this.sensitivity;this.pitch=Math.max(-.8,Math.min(.5,this.pitch-(e.clientY-ly)*.004*this.sensitivity));lx=e.clientX;ly=e.clientY}});
  const up=e=>{if(e.pointerId===lid)lid=null};this.dom.addEventListener('pointerup',up);this.dom.addEventListener('pointercancel',up);
 }
 reset(){this.position.set(0,0,5);this.velocity.set(0,0,0);this.hp=100;this.energy=100;this.surge=0;this.blinkCooldown=0;this.checkpoint.copy(this.position);this.root.position.copy(this.position);this.yaw=0}
 unlock(){if(document.pointerLockElement===this.dom)document.exitPointerLock?.()}
 jump(){if(this.enabled&&this.onGround){this.velocity.y=7;this.onGround=false}}
 fire(focus){
  if(!this.enabled)return;const now=performance.now();
  if(focus){if(now<this.focusCooldown||this.energy<25)return;this.energy-=25;this.focusCooldown=now+5000}
  else{if(now<this.fireCooldown||this.energy<1)return;this.energy-=1;this.fireCooldown=now+250}
  const dir=this.getForward();const start=this.position.clone().add(new THREE.Vector3(0,1.45,0)).add(dir.clone().multiplyScalar(.8));
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(focus?.16:.09,8,8),new THREE.MeshBasicMaterial({color:focus?0xffc36a:0x63fff1}));
  mesh.position.copy(start);this.scene.add(mesh);this.projectiles.push({mesh,dir,speed:focus?48:60,life:1.5,damage:focus?45:20});this.onShot?.(mesh.position,dir);
 }
 getForward(){return new THREE.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw)).normalize()}
 blink(){if(!this.enabled||this.blinkCooldown>0)return;const dir=this.getForward();const target=this.position.clone().add(dir.multiplyScalar(5));target.x=Math.max(-15,Math.min(15,target.x));target.z=Math.max(-84,Math.min(8,target.z));this.position.copy(target);this.blinkCooldown=8}
 addSurge(n){this.surge=Math.min(3,this.surge+n)}
 update(dt){
  if(!this.enabled)return;
  this.blinkCooldown=Math.max(0,this.blinkCooldown-dt);this.energy=Math.min(100,this.energy+dt*5);
  const st=this.stick||{x:0,y:0};let f=(this.keys.has('KeyW')?1:0)-(this.keys.has('KeyS')?1:0)-st.y,s=(this.keys.has('KeyD')?1:0)-(this.keys.has('KeyA')?1:0)+st.x;
  const forward=this.getForward(),right=new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw));
  this.direction.copy(forward).multiplyScalar(f).add(right.multiplyScalar(s));if(this.direction.lengthSq()>0)this.direction.normalize();
  const speed=this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')?8:6;
  this.velocity.x=THREE.MathUtils.damp(this.velocity.x,this.direction.x*speed,12,dt);this.velocity.z=THREE.MathUtils.damp(this.velocity.z,this.direction.z*speed,12,dt);
  this.velocity.y-=19*dt;this.position.addScaledVector(this.velocity,dt);
  if(this.position.y<0){this.position.y=0;this.velocity.y=0;this.onGround=true}
  // Keep the playable route bounded; collision barriers form canyon walls.
  this.position.x=THREE.MathUtils.clamp(this.position.x,-15,15);this.position.z=THREE.MathUtils.clamp(this.position.z,-85,8);
  this.root.position.copy(this.position);this.root.rotation.y=this.yaw;
  this.root.position.y+=this.direction.lengthSq()>.01?Math.sin(performance.now()*.012)*.035:0;
  for(const p of this.projectiles){p.life-=dt;p.mesh.position.addScaledVector(p.dir,p.speed*dt);if(p.life<=0){this.scene.remove(p.mesh);p.dead=true}}
  this.projectiles=this.projectiles.filter(p=>!p.dead);
  if(this.keys.has('KeyR'))this.energy=Math.min(100,this.energy+dt*25);
 }
 updateCamera(dt){
  const target=this.position.clone().add(new THREE.Vector3(0,2.25,0));
  const back=new THREE.Vector3(Math.sin(this.yaw)*5,2.1,Math.cos(this.yaw)*5);
  const desired=target.clone().add(back);this.camera.position.lerp(desired,1-Math.exp(-7*dt));
  this.camera.lookAt(target.clone().add(new THREE.Vector3(0,this.pitch*3,0)));
 }
}