import * as THREE from 'three';
export class DroneManager{
 constructor(scene,world,player){this.scene=scene;this.world=world;this.player=player;this.drones=[];this.bolts=[];this.onHit=()=>{};this.reset()}
 spawn(x,y,z,phase){
  const g=new THREE.Group();const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),new THREE.MeshStandardMaterial({color:0x394b53,metalness:.65,roughness:.3}));shell.castShadow=true;g.add(shell);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:0xffb95c}));eye.position.set(0,0,-.55);g.add(eye);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.95,.055,6,20),new THREE.MeshBasicMaterial({color:0x55dcd7}));ring.rotation.x=Math.PI/2;g.add(ring);
  g.position.set(x,y,z);this.scene.add(g);this.drones.push({group:g,eye,hp:40,state:'patrol',phase,shot:1+Math.random()*2,disabled:0,origin:g.position.clone(),t:Math.random()*5});
 }
 reset(){for(const d of this.drones)this.scene.remove(d.group);this.drones=[];this.bolts.forEach(b=>this.scene.remove(b));this.bolts=[];this.spawn(-8,2.8,-25,0);this.spawn(8,3.5,-43,1);this.spawn(-4,5.5,-67,2)}
 resetNearby(){for(const d of this.drones){d.hp=40;d.state='patrol';d.group.position.copy(d.origin)}}
 emp(seconds){for(const d of this.drones){d.disabled=seconds;d.state='disabled'}}
 update(dt){
  for(const d of this.drones){
   d.t+=dt;d.shot-=dt;
   if(d.disabled>0){d.disabled-=dt;d.group.rotation.y+=dt*3;d.eye.material.color.setHex(0x58e6dd);continue}
   const dist=d.group.position.distanceTo(this.player.position);
   if(dist<18)d.state='combat';else if(dist>23)d.state='patrol';
   if(d.state==='patrol'){d.group.position.x=d.origin.x+Math.sin(d.t*.6+d.phase)*3;d.group.position.y=d.origin.y+Math.sin(d.t*1.4)*.45;d.group.position.z=d.origin.z+Math.cos(d.t*.5)*2}
   else{
    const away=d.group.position.clone().sub(this.player.position);away.y=0;away.normalize();
    if(dist<8)d.group.position.addScaledVector(away,dt*2.2);else if(dist>12)d.group.position.addScaledVector(away,-dt*1.2);
    d.group.position.y=THREE.MathUtils.damp(d.group.position.y,3+Math.sin(d.t*2)*.4,2,dt);
    d.group.lookAt(this.player.position.clone().add(new THREE.Vector3(0,1,0)));
    if(d.shot<=0&&dist<17){this.shoot(d);d.shot=2.3+Math.random()*1.2}
   }
   d.group.rotation.z=Math.sin(d.t*2)*.08;
  }
  for(const b of this.bolts){b.position.addScaledVector(b.userData.dir,dt*11);b.userData.life-=dt;if(b.userData.life<=0){b.userData.dead=true;this.scene.remove(b)}}
  this.bolts=this.bolts.filter(b=>!b.userData.dead);
  // player energy pulses collide with drones
  for(const p of this.player.projectiles){for(const d of this.drones){if(d.hp>0&&p.mesh.position.distanceTo(d.group.position)<1.15){d.hp-=p.damage;p.dead=true;this.scene.remove(p.mesh);if(d.hp<=0){d.state='disabled';d.disabled=999;d.eye.material.color.setHex(0x4c7776);d.group.scale.setScalar(.6)}break}}}
 }
 shoot(d){const dir=this.player.position.clone().add(new THREE.Vector3(0,1.2,0)).sub(d.group.position).normalize();const b=new THREE.Mesh(new THREE.SphereGeometry(.14,8,8),new THREE.MeshBasicMaterial({color:0xffa64c}));b.position.copy(d.group.position);b.userData={dir,life:2};this.scene.add(b);this.bolts.push(b)}
 updateVisuals(dt){for(const d of this.drones){d.group.children[0].rotation.y+=dt*.5}}
}