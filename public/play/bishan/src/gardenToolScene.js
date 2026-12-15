import { TOOL_RACK } from './gardenTools.js';

// 沿用院子现有农具的木柄和铁头，单独成组，拿走后架上不再多一把。
export function makeGardenToolScene(T) {
  const group = new T.Group(); group.name = 'garden-tool-rack';
  group.position.set(TOOL_RACK.x, 0, TOOL_RACK.z);
  const wood = new T.MeshStandardMaterial({ color: '#8e704e', roughness: .98 });
  const iron = new T.MeshStandardMaterial({ color: '#62695b', roughness: .93 });
  const hoe = new T.Group(); hoe.name = 'rack-hoe'; group.add(hoe);
  function pole(parent, a, b, radius, material) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a));
    const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius * 1.04, d.length(), 7), material);
    mesh.position.copy(new T.Vector3(...a).addScaledVector(d,.5));
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    mesh.castShadow = true; parent.add(mesh);
  }
  pole(hoe,[-.02,.10,-.10],[.07,1.18,-.01],.025,wood);
  const head = new T.Mesh(new T.BoxGeometry(.22,.045,.17),iron);
  head.position.set(-.02,.075,-.11); head.rotation.x=.22; head.castShadow=true; hoe.add(head);
  pole(group,[-.11,.04,.15],[-.03,1.06,.19],.024,wood);
  const rake = new T.Mesh(new T.BoxGeometry(.28,.04,.05),iron);
  rake.position.set(-.11,.10,.15); group.add(rake);
  for(let i=0;i<5;i++){
    const tine=new T.Mesh(new T.BoxGeometry(.018,.075,.08),iron);
    tine.position.set(-.23+i*.06,.065,.12);group.add(tine);
  }
  const hit = new T.Mesh(new T.BoxGeometry(.5,1.2,.55),new T.MeshBasicMaterial({visible:false}));
  hit.position.y=.6;group.add(hit);
  return { group, pickTarget:hit, update(tools) { hoe.visible=tools.equipped!=='hoe'; },
    describe(){return {rackHoeVisible:hoe.visible, location:{x:TOOL_RACK.x,z:TOOL_RACK.z}};} };
}
