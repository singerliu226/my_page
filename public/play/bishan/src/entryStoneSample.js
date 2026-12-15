// Only alters the two original render meshes' materials. All distances below are metres.
export function applyEntryStoneSample(THREE, mesh, kind) {
  const height = mesh.geometry.parameters.height;
  const depth = mesh.geometry.parameters.depth;
  const width = mesh.geometry.parameters.width;
  const threshold = kind === 'threshold';
  const material = mesh.material;
  material.color.set(threshold ? '#aaa093' : '#b2b0a0');
  material.roughness = threshold ? 0.91 : 0.94;
  material.customProgramCacheKey = () => 'bishan-entry-stone-v1';
  material.onBeforeCompile = shader => {
    shader.uniforms.entryBox = { value: new THREE.Vector3(width, height, depth) };
    shader.uniforms.entryThreshold = { value: Number(threshold) };
    shader.uniforms.entryMortar = { value: new THREE.Color(threshold ? '#80766a' : '#978e7e') };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 entryLocal;\nvarying vec3 entryNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nentryLocal = position;\nentryNormal = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 entryLocal;
        varying vec3 entryNormal;
        uniform vec3 entryBox;
        uniform float entryThreshold;
        uniform vec3 entryMortar;
        float stoneHash(vec3 p) {
          p = fract(p * 0.31831 + vec3(.13,.51,.77));
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float stoneNoise(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f*f*(3.0-2.0*f);
          return mix(
            mix(mix(stoneHash(i), stoneHash(i+vec3(1,0,0)),f.x),
                mix(stoneHash(i+vec3(0,1,0)),stoneHash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(stoneHash(i+vec3(0,0,1)),stoneHash(i+vec3(1,0,1)),f.x),
                mix(stoneHash(i+vec3(0,1,1)),stoneHash(i+vec3(1,1,1)),f.x),f.y),f.z);
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = entryLocal;
        float top = step(.5,entryNormal.y);
        float northFace = step(.5,-entryNormal.z);
        float endFace = step(.5,abs(entryNormal.x));
        float frontDistance = p.z + entryBox.z*.5;
        float heightFromBase = p.y + entryBox.y*.5;
        float weather = stoneNoise(p * vec3(9.0,21.0,12.0) + 2.7);
        // Mottled stone scale carries across the slab face; subpixel flecks fade out.
        float mineral = stoneNoise(p * vec3(26.0,34.0,29.0) + 6.7);
        float grain = (stoneNoise(p * 72.0 + 16.1)-.5) *
                      (1.0-smoothstep(.40,1.25,72.0*length(fwidth(p))));
        float centerTread = 1.0-smoothstep(.24,.42,abs(p.x));
        float wearEdge = 1.0-smoothstep(.007,.042,frontDistance + .011*(weather-.5));
        float wear = entryThreshold * centerTread * (
          top * wearEdge * .24 +
          northFace * smoothstep(.018,.030,heightFromBase) * .14
        );
        float nose = top * (1.0-smoothstep(.001,.015,frontDistance)) *
                     mix(.035,.11,entryThreshold*centerTread);
        float smallFlecks = (smoothstep(.53,.82,mineral)-.32)*mix(.18,.12,entryThreshold*top*wearEdge*centerTread);
        diffuseColor.rgb *= 1.0 + (weather-.5)*.25 + smallFlecks + grain*.105 + wear + nose;
        // Mortar sits under the slab and only shows on the low exposed junction.
        // No extra mesh, groove cut, emission, displacement, or fake highlight.
        float bedHeight = mix(.018,.010,entryThreshold);
        float bedding = (1.0-top) * max(northFace,endFace*.72) *
          (1.0-smoothstep(bedHeight-.005,bedHeight+.004,heightFromBase + .006*(mineral-.5)));
        diffuseColor.rgb = mix(diffuseColor.rgb,entryMortar*(.93+(mineral-.5)*.16),bedding*.88);
      `);
  };
  material.needsUpdate = true;
  return mesh;
}
