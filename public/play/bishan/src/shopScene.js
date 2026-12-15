import {SHOP,SODA} from './sodaShop.js';

export function makeShopScene(THREE, kit) {
  const {box,batch,roof,pole,segment,painter}=kit;
  const group=new THREE.Group();
  group.name='old-soda-shop';
  const x=SHOP.x, front=3.81, back=5.91, mid=(front+back)/2;
  const w=3.18, h=2.18, d=back-front;
  const m=(color,data={})=>new THREE.MeshStandardMaterial({color,roughness:.89,...data});
  const chalk='#ddd6c0', wood='#715742', dark='#463d32', stone='#8c887a';
  const p=[], gray=[], trim=[], caps=[], roofDetail=[];
  p.push([x-1.34,h/2,front,.50,h,.22,0,chalk],[x+1.01,h/2,front,1.16,h,.22,0,chalk],
    [x-.33,.381,front,1.52,.762,.22,0,chalk],[x-.33,1.983,front,1.52,.394,.22,0,chalk],
    [x,h/2,back,w,h,.18,0,'#c9c2ab'],
    [x-w/2,h/2,mid,.174,h,d,0,'#d4cbb5'],[x+w/2,h/2,mid,.17,h,d,0,'#cfc8b1']);
  const lo=x-1.54;
  for(let row=0;row<2;row++)for(let k=0;k<8;k++){
    const xx=lo+.18+k*.394+(row&&k>0?.06:0);
    gray.push([xx,.06+row*.112,front-.111,k===7?.30:.369,.103,.047,0,[stone,'#969083','#7f7c70'][(k+row)%3]]);
  }
  const cx=x-.33;
  p.push([cx,1.27,front+.79,1.51,1.07,.10,0,'#766c55']);
  gray.push([cx,.058,front-.20,1.76,.116,.47,0,'#969184'],
    [cx-.52,.012,front-.435,.58,.024,.23,0,'#aaa18d']);
  trim.push([cx,.812,front-.085,1.52,.076,.32,0,'#9c7651'],
    [cx,1.745,front-.096,1.63,.105,.15,0,dark],
    [cx-.72,1.25,front-.103,.098,.88,.18,0,wood],
    [cx+.72,1.25,front-.103,.098,.88,.18,0,wood],
    [cx,1.31,front+.67,1.10,.053,.207,0,wood],
    [cx,1.54,front+.67,1.10,.048,.207,0,wood]);
  batch(group,'old-shop-lime-shell',box,p,{shadows:true});
  batch(group,'chipped-stone-base',box,gray);
  batch(group,'wooden-counter-and-window',box,trim);
  batch(group,'shop-eave-slate',roof,[[x,h,mid,w+.46,.56,d+.58,0,'#515651']],{shadows:true});
  for(const z of [front-.29,back+.29])caps.push([x,h-.009,z,w+.48,.075,.115,0,'#484842']);
  caps.push([x,h+.576,mid,w+.47,.073,.092,0,'#3c4545']);
  for(const side of [-1,1])for(let k=0;k<24;k++){
    const xx=x-w/2-.17+k*.151;
    segment(roofDetail,[xx,h+.56,mid+side*.04],[xx,h+.012,mid+side*(d+.56)/2],.018,k%7?'#59605a':'#666658');
  }
  batch(group,'old-shop-ridge',box,caps);
  batch(group,'shop-small-roof-tiles',pole,roofDetail);
  const path=painter(group,'shop-dry-standing-ground');
  path.trail([[.08,1.3],[-.16,2.18],[cx,3.57]],.36,'#bab099',.025,.64,14);
  path.finish();

  function block(parent,name,center,dimensions,material){
    const o=new THREE.Mesh(box,material);
    o.name=name;o.position.set(...center);o.scale.set(...dimensions);
    o.castShadow=true;o.receiveShadow=true;parent.add(o);
    return o;
  }
  function sign(text,size,ink,fill,at,dims,parent=group){
    const c=document.createElement('canvas');
    c.width=384;c.height=160;
    const g=c.getContext('2d');
    g.fillStyle=fill;g.fillRect(0,0,c.width,c.height);
    g.strokeStyle='#9a8d6d';g.lineWidth=5;g.strokeRect(7,7,370,146);
    g.fillStyle=ink;g.font=size+'px "KaiTi","Songti SC",serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,192,82);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    return block(parent,text,at,dims,m('#ffffff',{map}));
  }
  sign('小卖部',83,'#2f4b62','#e5d2a8',[cx,1.904,front-.145],[1.11,.39,.017]);
  const glass=m('#a2b9a9',{opacity:.32,transparent:true,depthWrite:false,roughness:.27});
  const oldCase=new THREE.Group();group.add(oldCase);
  block(oldCase,'木底', [cx+.16,.845,front-.154],[1.026,.085,.31],m('#796148'));
  block(oldCase,'玻璃柜面',[cx+.16,1.00,front-.319],[1.04,.258,.017],glass);
  block(oldCase,'柜台磨亮的木沿',[cx+.16,1.134,front-.203],[1.08,.034,.272],m('#ac8c60'));
  for(const sx of [-1,1])block(oldCase,'柜边',[cx+.16+sx*.51,1.0,front-.211],[.027,.267,.245],m(wood));
  const goods=new THREE.Group(), shutters=new THREE.Group();
  group.add(goods,shutters);
  const bottle=new THREE.CylinderGeometry(.022,.026,.14,10);
  const neck=new THREE.CylinderGeometry(.013,.019,.045,10);
  const orange=m('#ba802f'), oldGlass=m('#738a70'), lid=m('#a69f78');
  for(let i=0;i<7;i++){
    const xx=cx-.24+i*.112,zz=front-.182+(i%2)*.035;
    for(const [geo,ma,y] of [[bottle,orange,.95],[neck,oldGlass,1.038]]){
      const obj=new THREE.Mesh(geo,ma);obj.position.set(xx,y,zz);goods.add(obj);
    }
    block(goods,'瓶盖',[xx,1.066,zz],[.030,.014,.031],lid);
  }
  // 台后站位采用可替换的许婶简模，交易状态不等于正式手部动画。
  const stand=new THREE.Group();
  stand.name='许婶';stand.position.set(cx+.23,0,front+.28);goods.add(stand);
  const buildFigure=(name,geometry,material,at,dimensions)=>{
    const o=new THREE.Mesh(geometry,material);o.name=name;o.position.set(...at);o.scale.set(...dimensions);
    o.castShadow=true;stand.add(o);return o;
  };
  const ball=new THREE.SphereGeometry(1,15,11), clothing=m('#647469'), cloth=m('#b0a382'), hair=m('#343631'), skin=m('#c8a489');
  buildFigure('许婶的围裙',ball,clothing,[0,.93,0],[.18,.32,.112]);
  block(stand,'围裙正面',[0,.976,-.115],[.217,.205,.025],cloth);
  buildFigure('许婶的脸',ball,skin,[0,1.35,-.025],[.111,.126,.099]);
  buildFigure('许婶的头发',ball,hair,[0,1.415,.022],[.122,.091,.087]);
  buildFigure('挽起的头发',ball,hair,[-.002,1.447,.099],[.062,.054,.059]);
  for(const dx of [-.040,.042])buildFigure('眼睛',ball,hair,[dx,1.367,-.114],[.013,.011,.009]);
  for(const side of [-1,1])buildFigure('许婶的袖口',ball,clothing,[side*.166,1.008,-.037],[.059,.116,.052]).rotation.z=side*.28;
  block(goods,'旧收音机',[cx-.49,1.344,front+.62],[.32,.156,.19],m('#55584f'));
  block(goods,'开瓶起子',[cx-.51,.867,front-.23],[.168,.011,.035],m('#8b8c7d'));
  block(goods,'还瓶木箱',[cx+.37,.164,front-.29],[.64,.24,.38],m('#816142'));
  for(let i=0;i<4;i++)block(goods,'空瓶箱格',[cx+.12+i*.157,.29,front-.29],[.031,.052,.34],m('#72553a'));
  block(shutters,'合起的两扇木窗',[cx,1.264,front-.142],[1.34,.88,.07],m('#88725b'));
  for(let i=0;i<10;i++)block(shutters,'旧窗竖板缝',[cx-.62+i*.128,1.266,front-.184],[.018,.867,.009],m('#665641'));
  // 还是原来的歇业木牌，挂到不挡柜窗的侧墙。营业翻到价签这一面。
  const windowNotice=sign('歇会儿',75,'#5a5142','#d6c29a',
    [cx-.997,1.30,front-.195],[.48,.415,.017]);
  windowNotice.name='小卖部木价牌';
  windowNotice.rotation.y=.24;
  const noticeTexture=windowNotice.material.map;
  const noticeCanvas=noticeTexture.image;
  noticeCanvas.height=256;
  const notice=noticeCanvas.getContext('2d');
  let previousNotice;
  function flipNotice(open){
    if(previousNotice===open)return;
    previousNotice=open;
    notice.fillStyle=open?'#f4e4ba':'#e2cea4';
    notice.fillRect(0,0,384,256);
    notice.strokeStyle='#9a805c';
    notice.lineWidth=7;
    notice.strokeRect(9,9,366,238);
    notice.textBaseline='middle';
    notice.fillStyle='#383025';
    if(open){
      notice.strokeStyle='#bda77e';notice.lineWidth=3;
      notice.beginPath();notice.moveTo(36,129);notice.lineTo(348,129);notice.stroke();
      for(const [label,price,y] of [['汽水',SODA.price,70],['押瓶',SODA.deposit,190]]){
        notice.textAlign='left';notice.font='bold 77px "PingFang SC",sans-serif';
        notice.fillText(label,43,y);
        notice.textAlign='right';notice.font='bold 102px Georgia,serif';
        notice.fillText(String(price),337,y);
      }
    }else{
      notice.textAlign='center';notice.font='bold 91px "PingFang SC",sans-serif';
      notice.fillText('歇会儿',192,132);
    }
    noticeTexture.needsUpdate=true;
  }
  const pick = new THREE.Mesh(box,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  pick.name=SHOP.id;pick.userData.pickId=SHOP.id;pick.position.set(cx,1.16,front-.16);pick.scale.set(1.67,1.14,.42);group.add(pick);
  function update(open){goods.visible=open;shutters.visible=!open;flipNotice(open);}
  update(false);
  return {group,pick,update};
}
