// 光点停留在草边和篱笆旁。只负责画面，不带碰撞或点击区。
const PERCHES = [
  [-3.82, .34, -.56], [-3.48, .62, .49], [-1.66, .37, 1.34], [-3.31, .77, 2.26],
  [.06, .32, -4.45], [1.51, .55, -4.63], [3.24, .38, -4.46], [5.22, .63, -4.34],
  [7.94, .73, -3.94], [9.43, .42, 1.25], [9.77, .78, 2.38], [9.48, .47, 3.44],
  [10.05, .55, 4.36], [9.48, .37, 5.44], [9.91, .70, 6.25],
];

export function makeYardFireflies(THREE) {
  const positions = new Float32Array(PERCHES.length * 3);
  const glow = new Float32Array(PERCHES.length);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.ShaderMaterial({
    uniforms: { pixelRatio: { value: 1 } },
    vertexShader: `
      uniform float pixelRatio;
      attribute float aGlow;
      varying float vGlow;
      void main() {
        vGlow = aGlow;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = (10.0 + 5.0 * aGlow) * pixelRatio;
      }
    `,
    fragmentShader: `
      varying float vGlow;
      void main() {
        float r = length(gl_PointCoord - vec2(0.5)) * 2.0;
        if (r >= 1.0 || vGlow < 0.02) discard;
        float core = 1.0 - smoothstep(0.07, 0.23, r);
        float halo = 1.0 - smoothstep(0.15, 1.0, r);
        vec3 color = mix(vec3(0.62, 0.82, 0.25), vec3(1.0, 0.97, 0.68), core);
        gl_FragColor = vec4(color, vGlow * (0.77 * core + 0.22 * halo * halo));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
  });
  const points = new THREE.Points(geometry, material);
  points.name = 'yard-fireflies';
  points.frustumCulled = false;
  points.visible = false;
  points.raycast = () => {};
  let seconds = 0, lit = 0;

  function update({ visible, dt = 0, reducedMotion = false, pixelRatio = 1 }) {
    points.visible = visible;
    if (!visible) { lit = 0; return; }
    if (!reducedMotion) seconds += Math.min(Math.max(0, dt), .075);
    const time = reducedMotion ? 0 : seconds;
    material.uniforms.pixelRatio.value = pixelRatio;
    lit = 0;
    for (const [i, [x,y,z]] of PERCHES.entries()) {
      const p = i * 2.39996;
      const beat = (Math.sin(time * (.95 + .12 * (i % 5)) + p) + 1) * .5;
      glow[i] = Math.pow(beat, 4.3) * (.63 + .095 * (i % 4));
      if (glow[i] > .18) lit++;
      const speed = .43 + (i % 3) * .09;
      positions[i*3] = x + .22 * Math.sin(p + time * speed);
      positions[i*3+1] = y + .11 * Math.cos(p * .77 + time * .59);
      positions[i*3+2] = z + .18 * Math.cos(p + time * (speed + .05));
    }
    geometry.getAttribute('position').needsUpdate = true;
    geometry.getAttribute('aGlow').needsUpdate = true;
  }

  return { points, update, describe: () => ({ visible: points.visible, lit, count: PERCHES.length }) };
}
