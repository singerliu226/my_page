import { MEAL_TIERS } from './kitchenLife.js';
// 家务用简模。手持物由猫的手掌定位，桌面物由家具定位。
export function makeCatRoutineProps(T) {
  const unit=new T.SphereGeometry(1,10,7);
  const cylinder=new T.CylinderGeometry(1,1,1,12);
  const make=color=>new T.MeshStandardMaterial({color,roughness:.86});
  const china=make('#e7dfc9'),rim=make('#526d79'),rice=make('#f3e1a8'),egg=make('#daa943'),tomato=make('#be5432'),green=make('#59724a');
  const dark=make('#344232'), straw=make('#b7975c'),wood=make('#765439'),steel=make('#58636a'),leaf=make('#8f7148'),mat=make('#a38865');
  const makePart=(parent,g,m,x,y,z,sx,sy,sz)=>{
    const p=new T.Mesh(g,m);
    p.position.set(x,y,z);p.scale.set(sx,sy,sz);p.raycast=()=>{};parent.add(p);return p;
  };
  const mushroom=make('#965531'), purple=make('#754467'), berry=make('#ab3344');
  const broth=make('#ddac66'), corn=make('#ec8f29'), sprout=make('#87a64d');
  const fillings={
    greensEgg:[egg,green], gardenGreens:[green,sprout], cucumberEgg:[sprout,egg],
    pepperEggplant:[purple,green], shootSoup:[rice,mushroom,broth],
    greensSoup:[green,sprout,broth], pumpkinCorn:[corn,egg,corn],
    fruitJam:[berry,berry,berry], bambooRice:[rice,broth],
    mushroomFish:[mushroom,green], radishFish:[china,green],
  };
  function dish(withFood) {
    const group=new T.Group();
    makePart(group,cylinder,rim,0,.012,0,.156,.025,.145);
    makePart(group,cylinder,china,0,.025,0,.145,.019,.135);
    const grains=new T.Group(), stew=new T.Group(), fish=new T.Group();group.add(grains,stew,fish);
    if(withFood){
      makePart(grains,unit,rice,0,.041,0,.109,.045,.098);
      for(let i=0;i<12;i++){
        const x=Math.sin(i*2.4)*(.022+(i%4)*.019),z=Math.cos(i*2.4)*(.025+(i%4)*.017);
        makePart(grains,unit,i%3?egg:green,x,.069-(i%4)*.004,z,.012,.007,.01);
        makePart(stew,unit,i%2?egg:tomato,x,.046+(i%3)*.007,z,.025,.017,.019);
      }
      const skin=make('#748879');
      makePart(fish,cylinder,broth,0,.033,0,.127,.012,.118);
      const fillet=makePart(fish,unit,skin,-.008,.050,0,.078,.024,.044);
      fillet.rotation.y=-.35;
      makePart(fish,unit,skin,.061,.048,.033,.039,.017,.023).rotation.y=-.76;
      makePart(fish,unit,dark,-.060,.064,-.017,.006,.003,.006);
      makePart(fish,unit,green,.031,.065,-.047,.028,.007,.012);
    }
    const soup = makePart(stew,cylinder,broth,0,.034,0,.125,.011,.115);
    const topping = stew.children.slice(0,-1);
    let previousDish;
    const set=kind=>{
      if (kind === previousDish) return;
      previousDish=kind;
      const icon=MEAL_TIERS[kind]?.icon;
      const filling=fillings[icon];
      if(filling){
        fish.visible=withFood && icon.endsWith('Fish');
        grains.visible=withFood && icon==='bambooRice';
        stew.visible=withFood;
        soup.visible=!!filling[2];
        if(soup.visible) soup.material=filling[2];
        topping.forEach((piece,i)=>{
          piece.material=filling[i%2];
          piece.visible=!fish.visible || i%3===0;
          piece.position.y=grains.visible ? .083 : .046 + (i%3)*.007;
        });
        return;
      }
      soup.visible=false;
      topping.forEach((piece,i)=>{
        piece.visible=true;
        piece.material=i%2?egg:tomato;
        piece.position.y=.046+(i%3)*.007;
      });
      const isTomato=/tomatoegg$/i.test(kind??''), isFish=/stewedfish$/i.test(kind??'');
      grains.visible=withFood&&!isTomato&&!isFish;
      stew.visible=withFood&&isTomato;
      fish.visible=withFood&&isFish;
    };
    set('friedRiceOk');return {group,set};
  }
  const world=new T.Group(), litter=new T.Group(), place=new T.Group(), floorMat=new T.Group();
  const served=dish(true),potFood=makePart(world,unit,rice,0,0,0,.164,.026,.162);
  world.name='cat-routine-world';
  litter.name='cat-routine-leaves';place.name='cat-routine-place-setting';
  served.group.name='cat-routine-served-dish';floorMat.name='cat-routine-sleep-mat';
  world.add(litter,place,served.group,floorMat);
  for(let i=0;i<8;i++){
    const l=makePart(litter,unit,leaf,Math.sin(i*2.3)*.21,.014,Math.cos(i*2.3)*.12,.042,.009,.019);
    l.rotation.y=i*2.3;
  }
  const bowls=[dish(false).group,dish(false).group];place.add(...bowls);
  bowls[0].position.set(-.22,0,.30);bowls[1].position.set(.27,0,.23);
  bowls.forEach(b=>b.scale.setScalar(.62));
  for(const side of [-1,1])for(const j of [0,1]){
    const stick=makePart(place,cylinder,wood,.24*side+.14+j*.023,.013,.24,.008,.18,.008);
    stick.rotation.x=Math.PI/2;
  }
  makePart(floorMat,unit,mat,0,.018,0,.40,.026,.34);
  const matRim=makePart(floorMat,new T.TorusGeometry(.32,.012,5,40),straw,0,.028,0,1.18,1,1);
  matRim.rotation.x=Math.PI/2;
  const carry=dish(true),empty=dish(false),tools=new T.Group();tools.add(carry.group,empty.group);
  tools.name='cat-routine-held-props';
  carry.group.name='cat-routine-held-dish';empty.group.name='cat-routine-held-empty-bowl';
  const rod=makePart(tools,cylinder,wood,0,0,0,.014,1,.014);
  const end=makePart(tools,unit,straw,0,0,0,.105,.027,.051);
  end.material=straw;
  const water=new T.Group();tools.add(water);
  makePart(water,unit,steel,0,-.038,0,.074,.072,.083);
  const spout=makePart(water,cylinder,steel,0,-.025,.087,.016,.155,.016);spout.rotation.x=1.94;
  const dropMaterial=make('#9ebdc4');
  const drops=Array.from({length:7},()=>makePart(tools,unit,dropMaterial,0,0,0,.015,.022,.015));
  const up=new T.Vector3(0,1,0),delta=new T.Vector3(),waterFrom=new T.Vector3();
  function updateTools(kind,hand,tip,t,dishName){
    const line=kind==='sweep'||kind==='cook';
    rod.visible=end.visible=line;water.visible=kind==='water';
    carry.group.visible=kind==='carry'||kind==='serve';empty.group.visible=kind==='setTable';
    if(line){
      delta.subVectors(tip,hand);
      rod.position.copy(hand).lerp(tip,.5);rod.scale.y=delta.length();
      rod.quaternion.setFromUnitVectors(up,delta.normalize());
      end.position.copy(tip);end.material=kind==='sweep'?straw:wood;
      end.scale.set(kind==='sweep'?.104:.048,kind==='sweep'?.027:.014,kind==='sweep'?.052:.035);
    }
    if(water.visible){
      water.position.copy(hand);
      water.rotation.x=.43;
      waterFrom.set(0,.5,0).multiply(spout.scale).applyQuaternion(spout.quaternion).add(spout.position)
        .applyQuaternion(water.quaternion).add(water.position);
    }
    for(let i=0;i<drops.length;i++){
      const d=drops[i];d.visible=water.visible;
      if(d.visible){
        const k=(t*2+i/drops.length)%1;
        d.position.copy(waterFrom).lerp(tip,k);
        d.position.y+=.05*Math.sin(k*Math.PI);
      }
    }
    if(carry.group.visible){carry.group.position.copy(hand);carry.set(dishName);}
    if(empty.group.visible)empty.group.position.copy(hand);
  }
  function updateWorld({visible,insideVisible,sweep,litterGone,table,placeSet,dishName,bed,cooking}){
    world.visible=visible;
    litter.visible=!!sweep&&!litterGone;floorMat.visible=!!bed&&(insideVisible||bed.outdoor);
    if(sweep)litter.position.set(sweep.x,sweep.y??0,sweep.z);
    if(bed)floorMat.position.set(bed.x,bed.y??0,bed.z);
    potFood.visible=!!cooking&&insideVisible;
    if(cooking){
      potFood.position.set(cooking.x,cooking.y,cooking.z);
      const icon=MEAL_TIERS[cooking.name]?.icon;
      const filling=fillings[icon];
      potFood.material=filling?.[2] ?? filling?.[0] ?? (/tomatoegg/i.test(icon) ? tomato : rice);
    }
    place.visible=!!table&&placeSet&&insideVisible;served.group.visible=!!table&&!!dishName&&insideVisible;
    if(table){
      place.position.set(table.x,table.y,table.z);place.rotation.y=table.yaw;
      served.group.position.set(table.x,table.y,table.z);served.set(dishName);
    }
  }
  world.visible=false;
  tools.visible=false;
  return {world,tools,updateTools,updateWorld};
}
