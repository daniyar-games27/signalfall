import * as THREE from 'three';
const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export function createWorld(scene){
 const group=new THREE.Group();scene.add(group);
 const groundMat=mat(0x8c7258),rockMat=mat(0x65594e),darkMat=mat(0x25343a,.55,.35),metalMat=mat(0x52646a,.35,.65),glowMat=new THREE.MeshStandardMaterial({color:0x45e6de,emissive:0x1b9994,emissiveIntensity:2});
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180,1,1),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;group.add(ground);
 // layered canyon walls and natural rock spires
 for(let i=0;i<32;i++){
   const side=i%2?1:-1,z=-65+(i>>1)*8,x=side*(17+Math.random()*9);
   const h=10+Math.random()*20,r=3+Math.random()*5;
   const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r,1),rockMat);rock.scale.set(.8+Math.random(),h/r,.8+Math.random());rock.position.set(x,h*.42,z);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;rock.receiveShadow=true;group.add(rock);
 }
 // distant mesas
 for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(5,9,20+Math.random()*18,6),rockMat);m.position.set((Math.random()-.5)*95,8,-75-Math.random()*30);m.castShadow=true;group.add(m)}
 // path plates and ruined structures
 for(let i=0;i<12;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(5,1.1,4),darkMat);b.position.set((i%3-1)*6,.25,-12-Math.floor(i/3)*9);b.castShadow=true;b.receiveShadow=true;group.add(b)}
 const arch=new THREE.Group();for(const [x,y,z,s] of [[-5,3,-23,[1,3,1]],[5,3,-23,[1,3,1]],[0,6,-23,[6,1,1]]]){const p=new THREE.Mesh(new THREE.BoxGeometry(...s),rockMat);p.position.set(x,y,z);p.castShadow=true;arch.add(p)}group.add(arch);
 // elevated bridge and relay platform
 const bridge=new THREE.Mesh(new THREE.BoxGeometry(8,.5,20),metalMat);bridge.position.set(0,3,-49);bridge.castShadow=true;bridge.receiveShadow=true;group.add(bridge);
 for(let x of [-3.6,3.6]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.25,.8,20),darkMat);rail.position.set(x,3.65,-49);group.add(rail)}
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(9,10,1.4,12),darkMat);platform.position.set(0,3,-67);platform.castShadow=true;group.add(platform);
 const tower=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.2,12,8),metalMat);stem.position.y=6;stem.castShadow=true;tower.add(stem);const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.18,8,24),glowMat);ring.rotation.x=Math.PI/2;ring.position.y=10;tower.add(ring);const dish=new THREE.Mesh(new THREE.ConeGeometry(2.4,.7,12),metalMat);dish.rotation.x=Math.PI;dish.position.y=11;tower.add(dish);tower.position.set(0,3.7,-67);group.add(tower);
 // debris, luminous beacons and cache/core interactables
 const interactables=[];
 function beacon(type,x,y,z,label,color=0x5de6df){
   const root=new THREE.Group();root.position.set(x,y,z);group.add(root);
   const base=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.2,.35,8),darkMat);base.position.y=.2;base.castShadow=true;root.add(base);
   const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.7,1),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.6,metalness:.2,roughness:.2}));crystal.position.y=1.4;root.add(crystal);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.045,6,24),glowMat);ring.rotation.x=Math.PI/2;ring.position.y=.7;root.add(ring);
   interactables.push({type,position:root.position,label,object:root,active:true,crystal});
   return root;
 }
 beacon('core',-7,0,-12,'[E] ПОДОБРАТЬ СИГНАЛЬНОЕ ЯДРО');
 beacon('core',7,0,-36,'[E] ПОДОБРАТЬ СИГНАЛЬНОЕ ЯДРО');
 beacon('core',0,3.7,-65,'[E] ПОДОБРАТЬ СИГНАЛЬНОЕ ЯДРО');
 beacon('cache',12,0,-22,'[E] СОХРАНИТЬ АРХИВНЫЙ ФРАГМЕНТ',0xffbd62);
 beacon('cache',-12,0,-48,'[E] СОХРАНИТЬ АРХИВНЫЙ ФРАГМЕНТ',0xffbd62);
 beacon('cache',5,3.7,-72,'[E] СОХРАНИТЬ АРХИВНЫЙ ФРАГМЕНТ',0xffbd62);
 beacon('relay',0,3.7,-59,'[E] АКТИВИРОВАТЬ РЕТРАНСЛЯТОР',0xffbd62);
 beacon('extract',0,0,-81,'[E] НАЧАТЬ ЭВАКУАЦИЮ',0x8effb4);
 // rocks along route
 for(let i=0;i<45;i++){const r=.5+Math.random()*1.7;const o=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),rockMat);o.position.set((Math.random()-.5)*27,r*.45,-Math.random()*85);o.scale.y=.5+Math.random()*1.5;o.castShadow=true;group.add(o)}
 const sun=new THREE.DirectionalLight(0xffdfb1,3.1);sun.position.set(-25,38,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;scene.add(sun);
 scene.add(new THREE.HemisphereLight(0x9ed8e8,0x4d3528,1.35));
 const beaconLights=[];for(const it of interactables){const l=new THREE.PointLight(it.type==='cache'?0xffbd62:0x45e6de,1.6,9);l.position.copy(it.position).add(new THREE.Vector3(0,2,0));group.add(l);beaconLights.push(l)}
 function nearestInteractable(pos,range,cores,relay){let best=null,d=range;for(const it of interactables){if(!it.active)continue;if(it.type==='core'&&cores>=3)continue;if(it.type==='relay'&&cores<3)continue;if(it.type==='extract'&&!relay)continue;const dist=pos.distanceTo(it.position);if(dist<d){best=it;d=dist}}return best}
 function collect(it){it.active=false;it.object.visible=false}
 return {group,interactables,nearestInteractable,collectCore:collect,collectCache:collect,activateRelay(){const it=interactables.find(x=>x.type==='relay');it.active=false;it.object.visible=false;},reset(){for(const it of interactables){it.active=true;it.object.visible=true}},update(dt,t){for(const it of interactables)if(it.active){it.crystal.rotation.y+=dt*.8;it.crystal.position.y=1.4+Math.sin(t*2+it.position.x)*.13}}};
}