import { creekEdgeX } from './ruralOutdoor.js';

// 旁观事件只读地点、时段和脚点；不持有库存、时钟、导航或钓鱼状态。
export function makeWaterWindGuest(THREE) {
  const group = new THREE.Group();
  group.name = 'water-wind-leaf-fin';
  group.visible = false;
  const fish = new THREE.Group();
  group.add(fish);
  const bodyMat = new THREE.MeshStandardMaterial({color:'#d3cf9c',roughness:.8});
  const finMat = new THREE.MeshStandardMaterial({color:'#6f934f',roughness:.9,side:THREE.DoubleSide});
  const body = new THREE.Mesh(new THREE.SphereGeometry(1,12,8),bodyMat);
  body.scale.set(.23,.065,.075);
  fish.add(body);
  const leaf = new THREE.Shape();
  leaf.moveTo(-.12,.035);leaf.quadraticCurveTo(-.03,.29,.16,.19);leaf.quadraticCurveTo(.13,.09,.08,.035);
  const fin = new THREE.Mesh(new THREE.ShapeGeometry(leaf),finMat);
  fish.add(fin);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0,0);tailShape.lineTo(-.16,.11);tailShape.lineTo(-.12,0);tailShape.lineTo(-.16,-.09);tailShape.closePath();
  const tail = new THREE.Mesh(new THREE.ShapeGeometry(tailShape),finMat);
  tail.position.x = -.20;
  fish.add(tail);
  const eyeMat = new THREE.MeshStandardMaterial({color:'#2d3325',roughness:.7});
  for (const side of [-1,1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),eyeMat);
    eye.position.set(.16,.026,side*.051);fish.add(eye);
  }
  const rings = [0,1].map(() => {
    const mat = new THREE.MeshBasicMaterial({color:'#e7ebc8',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
    const ring = new THREE.Mesh(new THREE.RingGeometry(.17,.185,32),mat);
    ring.rotation.x = -Math.PI/2;group.add(ring);return ring;
  });
  // 水纹与小鱼都不参加点选，水面原来的浮漂仍接收点击。
  group.traverse(o=>{o.raycast=()=>{};});
  let nearSeconds=0, elapsed=0, phase='waiting', seen=0, cooldown=0, onBank=false;
  const waterY=.035, z=-2.45, x=creekEdgeX(z)+.92;
  function draw(reduced) {
    const t=elapsed;
    const u=Math.max(0,Math.min(1,(t-.8)/3));
    fish.visible=t>=.8&&t<3.8;
    fish.position.set(x+u*(reduced?.28:1.25),waterY+Math.sin(Math.PI*u)*(reduced?.09:.48),z);
    fish.rotation.z=(reduced?.10:.38)*Math.cos(Math.PI*u);
    tail.rotation.y=Math.sin(t*17)*.35;
    fin.rotation.x=Math.sin(t*5)*.12;
    rings.forEach((ring,i)=>{
      const age=t-(i?3.8:.55);
      const active=age>=0&&age<1.5;
      ring.visible=active;
      ring.position.set(x+(i?(reduced?.28:1.25):0),waterY,z);
      ring.scale.setScalar(1+Math.max(0,age)*2.4);
      ring.material.opacity=active?(1-age/1.5)*.65:0;
    });
  }
  return {
    group,
    update(dt, {location,player,timeOfDay,active,reducedMotion=false}) {
      const near=location==='stream'&&Math.hypot(player.x-.625,player.z+.875)<=2.15;
      onBank=near;
      if (!near || timeOfDay!=='day') {
        nearSeconds=0;elapsed=0;phase='waiting';group.visible=false;return;
      }
      if (!active || dt<=0) return;
      const step=Math.min(dt,.1);
      if (cooldown>0) {cooldown=Math.max(0,cooldown-step);group.visible=false;return;}
      if (phase==='waiting') {
        nearSeconds+=step;
        if (nearSeconds<7) return;
        phase='passing';elapsed=0;group.visible=true;
      }
      elapsed+=step;draw(reducedMotion);
      if (elapsed>=5.4) {seen++;phase='waiting';nearSeconds=0;cooldown=32;group.visible=false;}
    },
    describe() {return {kind:'叶鳍小鱼',phase,nearSeconds:+nearSeconds.toFixed(2),elapsed:+elapsed.toFixed(2),seen,
      cooldown:+cooldown.toFixed(2),onBank,visible:group.visible,fishVisible:group.visible&&fish.visible,
      fishPosition:{x:fish.position.x,y:fish.position.y,z:fish.position.z},writesInventory:false};},
  };
}
