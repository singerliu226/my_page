// 文字画在木板正面，点字和点杆都能选到同一条路。
export function makeYardSign(T, site, text, scale = 1) {
  const pole = new T.Group();
  pole.position.set(site.x, 0, site.z);
  pole.scale.setScalar(scale);
  pole.userData.pickId = site.id;
  const width = text.length > 2 ? 1.55 : 1.29;
  const post = new T.Mesh(new T.BoxGeometry(.095,1.28,.095),new T.MeshStandardMaterial({color:'#735336'}));
  post.position.y = .64;
  const board = new T.Mesh(new T.BoxGeometry(width,.53,.07),new T.MeshStandardMaterial({color:'#845e37'}));
  board.rotation.y = -Math.PI*.75;
  board.position.set(-.06,1.18,-.06);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width*240);
  canvas.height = 128;
  const ink = canvas.getContext('2d');
  ink.fillStyle='#e7cda0';
  ink.fillRect(0,0,canvas.width,128);
  for (let i=0;i<40;i++) {
    ink.fillStyle = i%2 ? '#fff5cd36' : '#86532821';
    ink.fillRect(i*157%canvas.width,i*43%128,32+i%12*6,1.2);
  }
  ink.lineWidth=4;
  ink.strokeStyle='#ad8552';
  ink.strokeRect(5,5,canvas.width-10,118);
  ink.fillStyle='#3d2818';
  ink.font='bold 84px "Songti SC", serif';
  ink.textAlign='center';
  ink.textBaseline='middle';
  ink.fillText(text,canvas.width/2,66);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(new T.PlaneGeometry(width-.015,.515), new T.MeshBasicMaterial({map,toneMapped:false}));
  face.position.z=.037;
  board.add(face);
  pole.add(post,board);
  pole.userData.face = face;
  return pole;
}

// 屏幕上的操作点仍有 44 像素高，远处只显示图标。靠近、有蛋或键盘聚焦时显示文字。
export function placeYardHints(hints, actor, width, height, dockTop) {
  const occupied = [{x:actor.x,y:actor.y,w:actor.w,h:actor.h}];
  for (const {button, near, x, y} of hints) {
    if (button.hidden) continue;
    const large = near || button.matches(':focus-visible');
    const w = large ? Math.max(72,button.textContent.length*13+48) : 44;
    button.classList.toggle('yard-icon', !large);
    const top = Math.min(y-22, dockTop-29);
    const middle = Math.max(w/2+5,Math.min(width-w/2-5,x));
    const offsets = [[0,0],[0,-47],[-w*.72,0],[w*.72,0],[0,47],[-w*.72,-47],[w*.72,-47]];
    let shown = false;
    for (const [dx,dy] of offsets) {
      const cx=middle+dx,cy=top+dy;
      if (cx<w/2+4 || cx>width-w/2-4 || cy<89 || cy>height-26 || cy>dockTop-26) continue;
      if (occupied.some(item=>Math.abs(item.x-cx)<(item.w+w)/2+3 && Math.abs(item.y-cy)<(item.h+44)/2+3)) continue;
      button.style.left = Math.round(cx)+'px';
      button.style.top = Math.round(cy+22)+'px';
      occupied.push({x:cx,y:cy,w,h:44});
      shown = true;
      break;
    }
    if (!shown) button.hidden=true;
  }
}
