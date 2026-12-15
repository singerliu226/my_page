// 石拱桥以 +Z 为下游。水面和涟漪只负责表现，不参与寻路。
const WATER = { west: -.37, east: 7, from: -65, to: 24, y: -.44 };
const BANK = { west: .09, east: 6.52 };

const vertexShader = /* glsl */ `
  varying vec2 vCreek;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vCreek = world.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vCreek;
  uniform float uFlow;
  uniform float uLight;
  uniform vec4 uSplashes[3];
  uniform vec3 uShallow;
  uniform vec3 uGreen;
  uniform vec3 uDeep;
  uniform vec3 uGlint;
  uniform vec3 uFoam;
  uniform vec3 uNight;

  float seed(vec2 v) {
    vec3 k = fract(vec3(v.xyx) * .1031);
    k += dot(k, k.yzx + 33.33);
    return fract((k.x + k.y) * k.z);
  }

  float grain(vec2 v) {
    vec2 i = floor(v), f = fract(v);
    vec2 t = f*f*(3.0-2.0*f);
    return mix(mix(seed(i), seed(i+vec2(1,0)), t.x),
      mix(seed(i+vec2(0,1)), seed(i+vec2(1,1)), t.x),t.y);
  }

  float wake(vec2 p, vec2 rock, float phase) {
    vec2 q = p-rock;
    float reach = q.y;
    float split = abs(q.x) - (.09 + .17*max(0.0, reach));
    float width = .054 + .028*max(0.0,reach);
    float edge = 1.0-smoothstep(.018,width,abs(split));
    float broken = smoothstep(.28,.76,grain(vec2(q.x*8.1, q.y*3.4-uFlow*2.2)+phase));
    return edge * broken * smoothstep(-.13,.07,reach) * (1.0-smoothstep(.36,1.55,reach));
  }

  void main() {
    vec2 p = vCreek;
    // 下沉的砂石和浅岸色不随水移动；浮在上层的纹理沿溪向前。
    float bed = grain(vec2(p.x*1.25,p.y*.89));
    float bank = min(p.x-.09,6.52-p.x);
    float shoal = smoothstep(-.19,1.18,bank + .18*(bed-.5));
    float middle = smoothstep(.4,2.85,bank);
    float drift = mix(.24,.77,shoal);
    vec2 carried = vec2(p.x, p.y - uFlow*drift);
    float sway = grain(carried*vec2(.89,.88));
    vec2 wide = vec2(carried.x*1.55 + .44*sway, carried.y*.95);
    float reflection = grain(wide + vec2(9.2,-2.1));
    float bumps = grain(vec2(p.x*.65,carried.y*.38) + vec2(4.7,2.3));
    float wash = (1.0-smoothstep(.22,1.30,bank))*smoothstep(.5,.82,bed);
    vec3 col = mix(uShallow,uGreen,shoal);
    col = mix(col,uDeep,middle*.46 + bumps*.18);
    float gravel = grain(vec2(p.x*14.0,p.y*8.0)) * (1.0-shoal);
    col = mix(col,uGlint, wash*.14+gravel*.12);
    col = mix(col,uGlint, smoothstep(.30,.94,reflection)*.15);
    col *= .93 + grain(vec2(.49*p.x,.13*p.y))*.13;

    // 短的弧纹只出现在被风掠过的水段；两层纹理以不等速往下游走。
    vec2 first = vec2(p.x*3.35 + sway*.76, carried.y*3.8 + sway*.30);
    float small = grain(first);
    float threads = smoothstep(.59,.88,small)*smoothstep(.46,.74,reflection);
    vec2 second = vec2(p.x*7.6+.88*bumps,(p.y-uFlow*.91)*1.36+.63*sway);
    float flecks = smoothstep(.64,.91,grain(second))*smoothstep(.40,.68,bumps);
    col = mix(col, uGlint, threads*.27 + flecks*.21);
    float arcs = sin(p.x*10.7 + carried.y*7.2 + sway*5.5);
    arcs = smoothstep(.87,.99,arcs) * smoothstep(.48,.84,grain(carried*vec2(1.5,2.35)+vec2(8.2,0)));
    col = mix(col,uGlint,arcs*.26);

    // 桥影压暗桥腹，出桥后还能看见同向水纹。石脚后的白线是断开的。
    float shade = exp(-pow(abs(p.y+.02)*1.15, 2.0));
    col *= 1.0 - shade*(.20+.15*middle);
    float stone = max(wake(p,vec2(.55,.64),2.0),wake(p,vec2(6.1,.75),4.0));
    stone = max(stone,max(wake(p,vec2(.35,-3.52),8.4),wake(p,vec2(6.29,-2.08),.7))*.72);
    float streak = (1.0-smoothstep(.045,.13,abs(bank-(.16+.11*sway)))) *
      smoothstep(.58,.90,grain(vec2(carried.y*3.5,p.x*5.0)));
    col = mix(col,uFoam,stone*.41+streak*.29);
    vec3 nightWater = uNight*(.62+.30*middle+.25*reflection);
    // 斜罩在浅岸和水心的月光，仍由原流水纹打散；桥下不比桥外亮。
    float washWidth=.69+.34*grain(vec2(carried.y*.59,4.7));
    float ribbon=1.0-smoothstep(.07,washWidth,abs(p.x-(3.20+.10*p.y+.17*sway)));
    float shimmer=smoothstep(.44,.84,flecks*.54 + reflection*.72);
    vec3 silver=vec3(.33,.49,.59);
    nightWater=mix(nightWater,silver, ribbon*(.11+.22*shimmer)*(1.0-.78*shade));
    nightWater=mix(nightWater,vec3(.118,.206,.245),(wash*.65+streak*.24+stone*.26)*(1.0-.55*shade));
    col = mix(nightWater,col,uLight);

    for (int i=0; i<3; i++) {
      vec4 splash=uSplashes[i];
      float age=splash.z;
      if(age>=0.0 && age<1.65) {
        float fade = 1.0-smoothstep(.33,1.65,age);
        vec2 r=p-splash.xy-vec2(0,.26*age);
        float d=length(r*vec2(1.04,.95));
        float radius=.08+age*.57;
        float roll=1.0-smoothstep(.018,.052,abs(d-radius));
        float trail=1.0-smoothstep(.012,.038,abs(d-max(.02,radius-.15)));
        float drop=1.0-smoothstep(.01,.09,d);
        float strength=(roll*.60 + trail*.32*smoothstep(.07,.27,age) + drop*(1.0-smoothstep(0.0,.22,age))*.60)*fade;
        col = mix(col,mix(uGlint,uFoam,uLight*.58),min(1.0,strength)*(.56+.44*uLight));
      }
    }
    gl_FragColor=vec4(col,1.0);
    #include <colorspace_fragment>
  }
`;

export function createFieldCreekWater(T) {
  const { west, east, from, to, y } = WATER;
  const geom = new T.PlaneGeometry(east-west,to-from);
  geom.rotateX(-Math.PI/2);
  geom.translate((west+east)/2,y,(from+to)/2);
  const colors = {
    uShallow: '#788e69', uGreen: '#598d7d', uDeep: '#38736a',
    uGlint: '#9dbbad', uFoam: '#d0dccc', uNight: '#314956',
  };
  const uSplashes = Array.from({length:3}, () => new T.Vector4(0,0,-1,0));
  const uniforms = {
    uFlow: {value:0}, uLight: {value:1}, uSplashes: {value:uSplashes},
    ...Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,{value:new T.Color(v)}])),
  };
  const material = new T.ShaderMaterial({uniforms, vertexShader, fragmentShader, toneMapped:false});
  const mesh = new T.Mesh(geom,material);
  mesh.name = '石拱桥的溪水';
  let next = 0;
  const inside = (x,z) => x>BANK.west+.02&&x<BANK.east-.02&&z>from+.15&&z<to-.15;
  return {
    mesh,
    update(dt, {light='day',flow=true} = {}) {
      const t = Math.min(.10,Math.max(0,Number(dt)||0));
      if(flow) uniforms.uFlow.value += t;
      uniforms.uLight.value = light === 'night' ? .14 : light === 'dusk' ? .63 : 1;
      for(const impact of uSplashes) if(impact.z>=0) {
        impact.z += t;
        if(impact.z>=1.65)impact.z=-1;
      }
    },
    splash(x,z) {
      if(!inside(x,z)) return false;
      uSplashes[next].set(x,z,0,0);
      next = (next+1)%uSplashes.length;
      return true;
    },
    hit(ray) {
      const hit = ray.intersectObject(mesh,false)[0];
      return hit && inside(hit.point.x,hit.point.z) ? hit : null;
    },
  };
}
