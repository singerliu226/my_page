// 只合并同一个活动部件之下的无贴图网格；轮轴、脚踏、车把转轴仍是独立节点。
export function batchUntexturedParts(T, parent) {
  const batches = new Map();
  for (const mesh of [...parent.children]) {
    if (!mesh.isMesh || mesh.isInstancedMesh) continue;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.some(m => !m?.isMeshStandardMaterial || m.map || m.vertexColors)) continue;
    mesh.updateMatrix();
    const g = (mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()).applyMatrix4(mesh.matrix);
    const positions = g.getAttribute('position'), normals = g.getAttribute('normal');
    const groups = Array.isArray(mesh.material) ? g.groups : [{start:0, count:positions.count, materialIndex:0}];
    for (const {start,count,materialIndex} of groups) {
      const material = materials[materialIndex];
      const key = material.id + '/' + Number(mesh.castShadow) + Number(mesh.receiveShadow);
      if (!batches.has(key)) batches.set(key, {material, cast:mesh.castShadow, receive:mesh.receiveShadow, p:[], n:[]});
      const batch = batches.get(key);
      for (let i=start;i<start+count;i++) {
        batch.p.push(positions.getX(i),positions.getY(i),positions.getZ(i));
        batch.n.push(normals.getX(i),normals.getY(i),normals.getZ(i));
      }
    }
    parent.remove(mesh);
    mesh.geometry.dispose();
    g.dispose();
  }
  for (const {material,cast,receive,p,n} of batches.values()) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    const mesh=new T.Mesh(geometry,material);
    mesh.name='rural-batched-parts';
    mesh.castShadow=cast; mesh.receiveShadow=receive; mesh.raycast=()=>{};
    parent.add(mesh);
  }
}
