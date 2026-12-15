// 夜色以脚下的地点取光。白天和黄昏仍走原日夜预设。
const LIGHT = Object.freeze({
  house:  {sky:'#202b3c', ambient:'#bcc7d6', ground:'#93807a', moon:'#adbad8', fill:.56, key:.25},
  porch:  {sky:'#25314a', ambient:'#c1d0e7', ground:'#818377', moon:'#bdcde7', fill:.68, key:.38},
  alley:  {sky:'#202938', ambient:'#abbdd7', ground:'#7d736b', moon:'#b9cde5', fill:.59, key:.46},
  river:  {sky:'#233a50', ambient:'#b2cfe4', ground:'#748991', moon:'#cbdff2', fill:.74, key:.59},
  paddy:  {sky:'#243e4a', ambient:'#afcdd8', ground:'#7e998a', moon:'#c6dadf', fill:.76, key:.48},
  bamboo: {sky:'#243744', ambient:'#a8c7da', ground:'#667d78', moon:'#bac9ea', fill:.61, key:.40},
  grove:  {sky:'#26394a', ambient:'#a9c8dd', ground:'#748586', moon:'#c5d8ec', fill:.61, key:.50},
  ridge:  {sky:'#283a53', ambient:'#aebfdf', ground:'#828ba3', moon:'#c7d7f3', fill:.44, key:.42},
  vista:  {sky:'#263953', ambient:'#adbfdf', ground:'#8f92a0', moon:'#c5d4ef', fill:.49, key:.46},
  market: {sky:'#343544', ambient:'#bec9df', ground:'#8c8180', moon:'#cad1e3', fill:.59, key:.35},
});

function nightKey(location, frame, nearRoom, looking) {
  if (location === 'yard') return nearRoom ? 'house' : 'porch';
  if (location === 'stream') return 'river';
  if (location === 'market') return 'market';
  if (location === 'mountain') return 'ridge';
  if (frame === 'alley') return 'alley';
  if (frame === 'bridge' || frame === 'footbridge') return 'river';
  if (frame === 'bamboo') return 'bamboo';
  if (frame === 'forest' || frame === 'fallen' || frame === 'clearing') return 'grove';
  if (looking) return 'vista';
  return ['hollow','pass','lookout','bend','descent'].includes(frame) ? 'ridge' : 'paddy';
}

export function createNightLighting({scene,hemi,sun}) {
  const dayAmbient=hemi.color.clone(), dayGround=hemi.groundColor.clone(), daySun=sun.position.clone();
  let applied;
  function apply({time,location,frame,nearRoom,looking},force=false) {
    const key=time === 'night' ? nightKey(location,frame,nearRoom,looking) : null;
    if (!force && key===applied) return;
    applied=key;
    if (!key) {
      // 强度、天空、雾由原日夜预设重设，这里还原本模块曾换过的颜色与位置。
      hemi.color.copy(dayAmbient);
      hemi.groundColor.copy(dayGround);
      sun.position.copy(daySun);
      return;
    }
    const p=LIGHT[key];
    hemi.color.set(p.ambient);
    hemi.groundColor.set(p.ground);
    hemi.intensity=p.fill;
    sun.color.set(p.moon);
    sun.intensity=p.key;
    sun.position.set(-8,12,-7);
    scene.background.set(p.sky);
    scene.fog.color.set(p.sky);
  }
  return {apply};
}

// 两扇原山墙窗透光，原门外的灯照到门槛和石槽。灯本身有木挂点，不另建碰撞。
export function makeAlleyLight(T) {
  const group=new T.Group();
  group.name='巷口实窗与门灯';
  group.visible=false;
  const yellow=new T.MeshBasicMaterial({color:'#f5bf75'});
  const gold=new T.MeshBasicMaterial({color:'#daa16a'});
  const wood=new T.MeshStandardMaterial({color:'#49372c',roughness:1});
  const box=new T.BoxGeometry(1,1,1);
  const piece=(x,y,z,w,h,d,material)=>{
    const m=new T.Mesh(box,material);
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    group.add(m);
    return m;
  };
  for (const [x,z,y,w,h,pane] of [
    [-3.474,-4.80,1.00,.39,.38,gold],
    [-3.544,2.08,1.05,.51,.43,yellow],
    [-6.464,.19,1.11,.44,.34,gold],
  ]) {
    // 只在原木百叶间隙见窗纸，原石窗框留在外面。
    for (const row of [-1,1]) for(const col of [-1,1]) {
      piece(x,y+row*h*.168,z+col*w*.21,.006,h*.25,w*.26,pane);
    }
  }
  const x=-5.58,y=1.50,z=-3.285;
  piece(x,y+.17,z-.047,.046,.028,.16,wood);
  piece(x,y+.099,z,.025,.17,.025,wood);
  piece(x,y,z,.114,.133,.096,yellow);
  for (const oy of [-.071,.071]) piece(x,y+oy,z,.139,.031,.116,wood);
  for (const ox of [-.051,.051]) for (const oz of [-.042,.042]) piece(x+ox,y,z+oz,.012,.149,.012,wood);
  const bounce=new T.PointLight('#ffd39a',10.5,3.50,2);
  bounce.position.set(x,y-.04,z+.36);
  group.add(bounce);
  return group;
}

// 把一段天光落在竹梢间露出的路上，不给林中安一排灯。
export function makeGroveMoon(T) {
  const group=new T.Group();
  group.name='林间空隙的天光';
  const beam=new T.SpotLight('#bfdbfa',18,8,.59,.82,2);
  group.add(beam,beam.target);
  let last;
  const windows={forest:[59.5,0.29,-7.7],fallen:[68.7,.38,-10.0],clearing:[76.0,.46,-12.0]};
  return {group,set(on,frame) {
    const next=on && windows[frame] ? frame : null;
    if(next===last)return;
    last=next;
    group.visible=!!next;
    if(!next)return;
    const [x,y,z]=windows[next];
    beam.position.set(x-1.9,y+4.35,z-1.2);
    beam.target.position.set(x,y,z);
  }};
}

// 坡顶长镜头才看见月亮。月牙很小，远村灯仍是地面的第一眼参照。
export function makeLookoutMoon(T) {
  const group=new T.Group();
  group.name='望田坡夜空';
  const arc=new T.Shape();
  arc.moveTo(0,-1);
  arc.bezierCurveTo(-.74,-.83,-1.08,-.23,-.95,.33);
  arc.bezierCurveTo(-.79,.79,-.38,1.02,.24,.93);
  arc.bezierCurveTo(-.24,.59,-.41,.21,-.35,-.18);
  arc.bezierCurveTo(-.28,-.59,-.09,-.83,0,-1);
  const moon=new T.Mesh(new T.ShapeGeometry(arc,16),
    new T.MeshBasicMaterial({color:'#dacda8',fog:false,side:T.DoubleSide,toneMapped:false}));
  moon.scale.setScalar(1.16);
  moon.position.set(-99,25,-34);
  moon.lookAt(104.95,8.9,-22.85);
  group.add(moon);
  const stars=new T.BufferGeometry();
  stars.setAttribute('position',new T.Float32BufferAttribute([
    -109,21,-59, -99,24,3, -107,31,27, -95,19,47, -118,27,68,
    -111,31,-45, -102,20,-14, -114,19,56, -99,30,82,
  ],3));
  group.add(new T.Points(stars,new T.PointsMaterial({
    color:'#ccd5e6',size:1.32,sizeAttenuation:false,transparent:true,opacity:.62,fog:false,depthWrite:false,
  })));
  group.visible=false;
  return group;
}
