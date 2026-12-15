// 蓝围裙猫的柔和颜色来自现有立绘；花纹沿同一模型的表面绘制。
export function makeCatCoat(THREE) {
  const daylight = { value: 1 };
  const palette = {
    cream:'#f1dfbf', ginger:'#ddaf67', amber:'#ca9054', line:'#714834',
    ear:'#cf9b75', nose:'#ce8a74', eyes:'#543426', light:'#fff4dc',
    apron:'#4c819d', hem:'#385f74', pocket:'#5085a0',
  };
  const edge = new THREE.Color('#684733');
  function material(color, ink=.20, colors=false) {
    const m = new THREE.MeshBasicMaterial({color,vertexColors:colors,toneMapped:false});
    m.customProgramCacheKey = () => 'bishan-cat-coat-1:' + ink;
    m.onBeforeCompile = shader => {
      shader.uniforms.catDaylight=daylight;
      shader.uniforms.catEdge={value:edge};
      shader.vertexShader='varying vec3 catNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ncatNormal=normalize(normalMatrix*normal);');
      shader.fragmentShader='varying vec3 catNormal;\nuniform float catDaylight;\nuniform vec3 catEdge;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 n=normalize(catNormal);
          float light=smoothstep(-0.45,0.82,dot(n,normalize(vec3(-0.36,0.67,0.64))));
          float rim=(1.0-smoothstep(0.05,0.27,n.z))*${ink.toFixed(3)};
          outgoingLight=mix(outgoingLight*(0.77+0.23*light),catEdge,rim)*catDaylight;
          #include <opaque_fragment>
        `);
    };
    return m;
  }
  const range = (a,b,x) => THREE.MathUtils.smoothstep(x,a,b);
  const warm = new THREE.Color(palette.ginger), pale = new THREE.Color(palette.cream);
  const dull = new THREE.Color(palette.amber);
  const mix = new THREE.Color();
  function paintBall(kind) {
    const geo=new THREE.SphereGeometry(1,32,22);
    const p=geo.getAttribute('position'), colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=Math.abs(Math.atan2(x,z));
      let orange,stripe;
      if(kind==='head'){
        const top=range(.36,.83,y);
        const back=range(.81,2.32,a)*.62;
        orange=back*(.64+.33*top)+.19*top;
        const taper=.048+.070*(1-range(.60,.92,y));
        const nearby=Math.min(Math.abs(x+.08*z), Math.abs(x-.34+.10*z),Math.abs(x+.37+.10*z));
        const front=(1-range(taper,taper+.087,nearby))*range(.33,.49,y)*(1-range(.85,.99,y))*range(.06,.32,z);
        const cheeks=range(.56,.90,a)*(1-range(1.49,1.87,a))*
          (1-range(.045,.115,Math.min(Math.abs(y+.03-.13*a), Math.abs(y+.29-.085*a))));
        const crown=(1-range(.025,.105,Math.abs(Math.abs(x)-.31-.17*y)))*range(.17,.35,y)
          *(1-range(.90,.99,y))*range(1.25,2.02,a);
        const temples=range(1.18,1.81,a)*(1-range(2.47,2.82,a))*
          (1-range(.035,.115,Math.min(Math.abs(y-.03-.14*Math.abs(x)),Math.abs(y-.29-.17*Math.abs(x)))));
        stripe=Math.max(.90*front,.82*cheeks,.86*crown,.55*temples);
      }else{
        orange=kind==='arm'?.21+.53*range(-.50,.82,y):.39+range(.35,2.3,a)*.38;
        stripe=(1-range(.05,.155,Math.min(Math.abs(y-.33+.14*x),Math.abs(y+.17-.17*z))))*
          (kind==='arm'?.63:range(.52,1.65,a)*.72);
      }
      mix.copy(pale).lerp(warm,Math.min(1,orange)).lerp(dull,Math.min(1,stripe));
      colors.push(mix.r,mix.g,mix.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return geo;
  }
  return {palette,daylight,material,paintBall};
}
