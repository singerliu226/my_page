// 本机动作试样：从现有左向立绘分出关节，鞋底不动。透明板仍由原场景深度遮挡。
const PIXEL = 1.2 / (861.25 - 125.5);
const PIVOT = [357.125, 861.25];
const LIFT = .063;
const PAD = 128;
const SIZE = 1024;
export const PET_CONTACT = .66;
export const PET_END = 1.53;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { const t = clamp(v); return t*t*(3-2*t); };
const ramp = (t,a,b) => ease((t-a)/(b-a));
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const add = (a,b) => [a[0]+b[0],a[1]+b[1]];
const length = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const rotate = ([x,y],a) => [Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y];

function poly(points) {
  const p = new Path2D();
  p.moveTo(...points[0]);
  for (const point of points.slice(1)) p.lineTo(...point);
  p.closePath();
  return p;
}

function hinge(a,b,l1,l2,sign) {
  const raw = length(a,b) || 1;
  const d = Math.max(Math.abs(l1-l2)+.1, Math.min(raw, l1+l2-.1));
  const n = [(b[0]-a[0])/raw,(b[1]-a[1])/raw];
  const x = (l1*l1-l2*l2+d*d)/(2*d);
  const y = sign * Math.sqrt(Math.max(0,l1*l1-x*x));
  return [a[0]+n[0]*x-n[1]*y,a[1]+n[1]*x+n[0]*y];
}

export function makeBoyDogPet(THREE) {
  const source = new Image();
  source.src = new URL('../assets/runtime/boy_idle_front_left.webp', import.meta.url).href;
  const paper = document.createElement('canvas');
  paper.width = paper.height = 512;
  const g = paper.getContext('2d');
  const tex = new THREE.CanvasTexture(paper);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.PlaneGeometry(SIZE*PIXEL,SIZE*PIXEL);
  plane.translate((SIZE/2-PAD-PIVOT[0])*PIXEL,(PIVOT[1]-SIZE/2)*PIXEL,0);
  const mat = new THREE.MeshBasicMaterial({map:tex,alphaTest:.78,toneMapped:false});
  const mesh = new THREE.Mesh(plane,mat);
  mesh.name = 'boy-pet-articulated';
  mesh.visible = false;
  mesh.raycast = () => {};
  const origin = [391,641];
  const shirt = poly([[305,404],[453,397],[477,448],[498,498],[476,509],[465,553],[455,607],[455,658],[360,677],[311,651],[276,602],[272,580],[282,534],[284,493],[266,458]]);
  const face = poly([[232,104],[599,107],[601,421],[485,413],[447,422],[443,437],[400,460],[378,468],[352,462],[342,438],[335,421],[231,425]]);
  const legs = [
    { hip:[331,625], knee:[329,721], ankle:[348,776], sole:[305.75,823], bend:1,
      thigh:poly([[273,568],[366,612],[402,681],[377,754],[338,752],[312,749],[298,702],[277,687]]),
      shin:poly([[304,702],[376,706],[382,752],[372,777],[348,796],[321,791],[321,770]]),
      shoe:poly([[317,769],[327,766],[335,774],[359,772],[368,758],[383,759],[390,793],[390,821],[259,831],[260,769]]) },
    { hip:[414,643], knee:[429,754], ankle:[446,828], sole:[408.5,899.5], bend:1,
      thigh:poly([[367,625],[465,623],[470,663],[503,683],[493,721],[467,755],[404,765],[375,745],[347,692]]),
      shin:poly([[401,741],[460,734],[476,775],[472,823],[453,854],[426,852],[415,814]]),
      shoe:poly([[403,824],[419,831],[437,843],[458,836],[466,813],[480,809],[483,855],[456,893],[435,904],[365,910],[361,853]]) },
  ];
  const headRoot = [395,423];
  let pose = null;
  const align = new THREE.Vector3(), normal = new THREE.Vector3(), right = new THREE.Vector3();
  const ray = new THREE.Vector3(), point = new THREE.Vector3(), p2 = new THREE.Vector3();
  const crop = shape => { g.clip(shape); g.drawImage(source,0,0); };
  const at = (shape,from,to,angle=0) => {
    g.save(); g.translate(...to); g.rotate(angle); g.translate(-from[0],-from[1]); crop(shape); g.restore();
  };
  function bone(from,to,a,b,shape) {
    const zoom = length(a,b) / length(from,to);
    g.save(); g.translate(...a);
    g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(to[1]-from[1],to[0]-from[0]));
    // 长轴长度由关节决定，不沿横向拉粗。
    const axis = Math.atan2(to[1]-from[1],to[0]-from[0]);
    g.rotate(axis); g.scale(zoom,1); g.rotate(-axis);
    g.translate(-from[0],-from[1]); crop(shape); g.restore();
  }
  function stroke(points, width, color) {
    g.beginPath(); g.moveTo(...points[0]);
    for (const p of points.slice(1)) g.lineTo(...p);
    g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; g.stroke();
  }
  function sleepHand(elbow, hand, pet) {
    const dir = Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0]);
    g.save(); g.translate(...hand); g.rotate(dir + (pet ? .17 : 0));
    g.beginPath(); g.moveTo(-22,-18); g.bezierCurveTo(-7,-21,10,-23,26,-15);
    g.bezierCurveTo(38,-9,34,5,25,9); g.quadraticCurveTo(24,18,12,17);
    g.quadraticCurveTo(3,24,-12,17); g.quadraticCurveTo(-26,18,-25,4);
    g.closePath();
    const skin = g.createLinearGradient(0,-22,0,19);
    skin.addColorStop(0,'#fae1b1'); skin.addColorStop(1,'#e9b77b');
    g.fillStyle=skin; g.fill(); g.strokeStyle='#845936';g.lineWidth=3;g.stroke();
    g.beginPath();g.moveTo(15,8);g.quadraticCurveTo(24,11,25,9);g.moveTo(5,14);g.quadraticCurveTo(12,19,15,16);
    g.strokeStyle='#ae7e4c';g.lineWidth=2;g.stroke();
    g.restore();
  }
  function arm(shoulder, elbow, hand, pet, far=false) {
    const [sx,sy]=shoulder, [ex,ey]=elbow;
    const sleevelip=[sx+(ex-sx)*.60,sy+(ey-sy)*.60];
    const tone=far?'#deb07b':'#f3cb95';
    stroke([sleevelip, elbow, hand],far?37:48,'#855a3a');
    stroke([sleevelip, elbow, hand],far?31:42,tone);
    sleepHand(elbow, hand, pet);
    stroke([shoulder,sleevelip],far?55:79,'#78553c');
    stroke([shoulder,sleevelip],far?50:73,far?'#e6d8b6':'#f2e6cc');
  }
  function localPoint(target,camera) {
    normal.set(Math.sin(mesh.rotation.y),0,Math.cos(mesh.rotation.y));
    right.set(normal.z,0,-normal.x);
    if (camera.isOrthographicCamera) camera.getWorldDirection(ray);
    else ray.copy(target).sub(camera.position).normalize();
    point.copy(target).addScaledVector(ray, normal.dot(align.copy(mesh.position).sub(target))/normal.dot(ray));
    return [PIVOT[0]+(point.x-mesh.position.x)*right.x/PIXEL+(point.z-mesh.position.z)*right.z/PIXEL,
      PIVOT[1]-(point.y-mesh.position.y)/PIXEL];
  }
  function worldPoint(pixel) {
    const x = (pixel[0]-PIVOT[0])*PIXEL;
    return p2.set(mesh.position.x+Math.cos(mesh.rotation.y)*x, mesh.position.y+(PIVOT[1]-pixel[1])*PIXEL,
      mesh.position.z-Math.sin(mesh.rotation.y)*x);
  }
  function ready() { return source.complete && source.naturalWidth === 768; }
  function showStand() { mesh.visible=false; pose=null; }
  function draw(t, {player, floor, yaw, camera, crown, tint, reduced=false}) {
    if (!ready()) return false;
    mesh.visible = true;
    mesh.position.set(player.x,floor+LIFT,player.z);
    mesh.rotation.y = yaw;
    mat.color.setScalar(tint);
    const down = ramp(t,.08,.52)*(1-ramp(t,1.10,1.50));
    const reach = ramp(t,.30,PET_CONTACT)*(1-ramp(t,.94,1.18));
    const turn = -.23*down;
    const hipBase = add(origin,[35*down, (reduced?136:151)*down]);
    const carry = v => add(hipBase,rotate([v[0]-origin[0],v[1]-origin[1]],turn));
    const head = carry(headRoot);
    const headAngle = turn - .08*down;
    const target = localPoint(crown,camera);
    const palmPad = [0,15];
    const offset = reduced ? 0 : (t>=PET_CONTACT && t<=.94 ? 8*Math.sin(Math.PI*2*ramp(t,PET_CONTACT,.94)) : 0);
    const wanted = add(target,[offset,-palmPad[1]]);
    const shoulder = add(carry([301,483]),[-8*reach,8*reach]);
    const hand = mix(carry([272,577]),wanted,reach);
    const farElbow = mix(carry([278,535]),hinge(shoulder,hand,115,105,-1),reach);
    const nearShoulder = carry([469,523]);
    const brace = mix(carry([471,681]),[318,770],down);
    const nearElbow = mix(carry([491,627]),hinge(nearShoulder,brace,110,95,-1),down);

    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,paper.width,paper.height);
    g.setTransform(.5,0,0,.5,PAD*.5,0);
    if (down === 0) g.drawImage(source,0,0);
    else {
      for (const leg of legs) {
        const base = add(leg.hip,[35*down,(reduced?136:151)*down]);
        const k = hinge(base,leg.ankle,length(leg.hip,leg.knee),length(leg.knee,leg.ankle),leg.bend);
        const knee = mix(leg.knee,k,ramp(down,0,.12));
        bone(leg.knee,leg.ankle,knee,leg.ankle,leg.shin);
        bone(leg.hip,leg.knee,base,knee,leg.thigh);
        at(leg.shoe,leg.ankle,leg.ankle);
      }
      arm(shoulder,farElbow,hand,reach>.7,true);
      at(shirt,origin,hipBase,turn);
      at(face,headRoot,head,headAngle);
      arm(nearShoulder,nearElbow,brace,false);
    }
    tex.needsUpdate = true;
    const visibleHand = worldPoint(add(hand,palmPad)).clone();
    pose = { phase:t<PET_CONTACT ? 'reach' : t<=.94 ? 'touch' : 'return',
      time:t, squat:down, reach, hand:visibleHand.toArray(), crown:crown.toArray(),
      foot:legs.map(l=>worldPoint(l.sole).toArray()), armSpanM:length(shoulder,hand)*PIXEL };
    return true;
  }
  return {mesh,ready,draw,showStand,describe:()=>pose};
}
