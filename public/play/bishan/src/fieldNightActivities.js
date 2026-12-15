const moon = 'night-moon', glade = 'night-glade';
export const NIGHT_WALK = Object.freeze({
  moon: Object.freeze({ id: moon, frame: 'bridge', x: 3.3, label: '看月影' }),
  glade: Object.freeze({ id: glade, frame: 'clearing', x: 79.3, label: '看萤火' }),
});

export const isNightWalkPanel = id => id === moon || id === glade;

const MOON_NEAR = { eye:[-.55,5.8,12.2], focus:[3.1,.02,2.52], span:5.50 };
const MOON_FAR = { eye:[-.55,5.8,12.2], focus:[3.52,-.02,3.62], span:6.55 };
const GLADE_VIEW = { eye:[72.10,7.88,-3.40], focus:[78.10,.42,-11.98], span:6.55 };

const MOON_VERTEX = /* glsl */`
  varying vec2 uvMoon;
  void main(){
    uvMoon = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const MOON_FRAGMENT = /* glsl */`
  varying vec2 uvMoon;
  uniform float elapsed;
  uniform vec3 silver;
  float hash(vec2 q) {
    return fract(sin(dot(q,vec2(73.89,97.13)))*16843.55);
  }
  void main(){
    vec2 p = uvMoon * 2. - 1.;
    float across = p.x - .18*p.y - .036*sin(p.y*22.+elapsed*.54);
    float broad = exp(-pow(across*(3.3 + p.y*.75),2.0));
    float body = broad * (1.-smoothstep(.48,1.,abs(p.y)));
    float warped = (p.y + elapsed*.068 + .02*sin(p.x*17.+p.y*11.))*16.;
    float stripe = floor(warped);
    float age = fract(warped);
    float w = hash(vec2(stripe,9.));
    float wiggle = .08*sin(p.x*9.0 + w*7.0 + elapsed*.68);
    float grain = smoothstep(.12,.79,hash(vec2(stripe,17.)));
    float thin = (1.-smoothstep(.03,.14+w*.09,abs(age-.53-wiggle)));
    float drift = (p.x-.03*sin(elapsed*.8+stripe))*10.;
    float a = hash(vec2(floor(drift),stripe));
    float b = hash(vec2(floor(drift)+1.,stripe));
    float breakage = smoothstep(.26,.84,mix(a,b,smoothstep(0.,1.,fract(drift))));
    float strength = body*(.066 + thin*(.08+.49*breakage)*grain);
    if(strength<.004) discard;
    gl_FragColor = vec4(silver, strength);
    #include <colorspace_fragment>
  }
`;

const BUG_VERTEX = /* glsl */`
  uniform float pixelRatio;
  attribute float glow;
  varying float vGlow;
  void main(){
    vGlow = glow;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    gl_PointSize = pixelRatio * (11.5 + 5.0 * glow);
  }
`;
const BUG_FRAGMENT = /* glsl */`
  varying float vGlow;
  uniform vec3 glowColor;
  uniform vec3 coreColor;
  void main(){
    float distance = length(gl_PointCoord-.5)*2.;
    if(distance>1.||vGlow<.025) discard;
    float core = 1.-smoothstep(.09,.29,distance);
    float halo = 1.-smoothstep(.13,1.,distance);
    gl_FragColor = vec4(mix(glowColor,coreColor,core),vGlow*(core*.90+halo*halo*.27));
    #include <colorspace_fragment>
  }
`;

export function makeFieldNightActivities(T) {
  const group = new T.Group();
  group.name = '桥上月影与林间萤火';
  const reflectionGeometry = new T.PlaneGeometry(3.7, 7.65);
  reflectionGeometry.rotateX(-Math.PI/2);
  const reflection = new T.Mesh(reflectionGeometry, new T.ShaderMaterial({
    uniforms:{ elapsed:{value:0}, silver:{value:new T.Color('#d8e7ff')} },
    vertexShader:MOON_VERTEX, fragmentShader:MOON_FRAGMENT, transparent:true,
    depthTest:true, depthWrite:false, toneMapped:false,
  }));
  reflection.name = '桥下月影';
  reflection.position.set(3.52,-.434,4.8);
  reflection.raycast = () => {};
  reflection.visible = false;
  group.add(reflection);

  const count = 18;
  const position = new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const glow = new T.BufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('glow', glow);
  const flies = new T.Points(geometry, new T.ShaderMaterial({
    uniforms: {
      pixelRatio: {value:1}, glowColor:{value:new T.Color('#b5d66a')}, coreColor:{value:new T.Color('#fff6ad')},
    },
    vertexShader:BUG_VERTEX, fragmentShader:BUG_FRAGMENT, transparent:true,
    depthTest:true, depthWrite:false, toneMapped:false,
    blending:T.AdditiveBlending,
  }));
  flies.name = '空地草边萤火';
  flies.frustumCulled = false;
  flies.raycast = () => {};
  flies.visible = false;
  group.add(flies);

  let activity = null, far = false, waited = false, emerged = false, elapsed = 0, lit = 0;
  const phase = () => !waited ? 'idle' : emerged ? 'lit' : 'waiting';
  function start(id) {
    activity = id;
    far = false;
    waited = false;
    emerged = false;
    elapsed = 0;
    lit = 0;
  }
  function close() {
    start(null);
    reflection.visible = flies.visible = false;
  }
  function waitForFlies() {
    if (activity !== glade || phase() === 'waiting') return false;
    elapsed = 0;
    lit = 0;
    waited = true;
    emerged = false;
    return true;
  }

  function update(dt, {playing, reduced, pixelRatio}) {
    reflection.visible = activity === moon;
    if (activity === moon) {
      if (playing && !reduced) elapsed += Math.min(dt,.075);
      reflection.material.uniforms.elapsed.value = reduced ? 0 : elapsed;
    }
    flies.visible = activity === glade && waited;
    if (!flies.visible) return;
    if (playing) elapsed += Math.min(dt,.075);
    const time = reduced ? 4 : elapsed;
    flies.material.uniforms.pixelRatio.value = pixelRatio;
    lit = 0;
    for (let i=0;i<count;i++) {
      const seed = i * 2.39996;
      const rise = T.MathUtils.smoothstep(time - (i%7)*.24,.58,2.72);
      const flank = i%3 ? 1 : -1;
      const wave = Math.sin(seed+time*(.59+.05*(i%4)));
      const shimmer = (Math.sin(seed+time*(1.14+.098*(i%6)))+1)*.5;
      const bright = rise*(.33 + .67*Math.pow(shimmer,2.75));
      position.setXYZ(i,
        77.15 + (i%7)*.57 + rise*.30*wave,
        .40 + (i%4)*.15 + rise*(.47 + .18*wave),
        -12.01 + flank*(.62+(i%5)*.21) + rise*.24*Math.cos(seed+time*.61));
      glow.setX(i, bright);
      if (bright>.21) lit++;
    }
    if (lit >= 6) emerged = true;
    position.needsUpdate = true;
    glow.needsUpdate = true;
  }
  return {
    group,start,close,waitForFlies,update,phase,
    get far() { return far; },
    toggleView() { far = !far; },
    view() { return activity === moon ? (far ? MOON_FAR : MOON_NEAR) : activity === glade ? GLADE_VIEW : null; },
    describe() { return { activity, view:reflection.visible ? (far ? '下游' : '桥边') : null,
      elapsed, fireflies:lit, phase:phase() }; },
  };
}
