export const PASSAGE_PART = Object.freeze({version:1,site:'front-walk'});
export const PASSAGE_PROFILE = Object.freeze({
  bounds:Object.freeze({x0:1.82,x1:3.17,z0:-3.34,z1:-1.86}),
  doorZ:-3.28,
  entry:Object.freeze({x:2.625,z:-3.625}),
  inside:Object.freeze({x:2.625,z:-2.625}),
  exit:Object.freeze({x:2.625,z:-1.625}),
  walkEdge:Object.freeze({x:3.625,z:-3.625}),
  park:Object.freeze({x:4.125,z:-2.875}),
});

export function savedShortPassage(raw) {
  return raw?.version===1 && raw.site===PASSAGE_PART.site ? {...PASSAGE_PART} : null;
}

// 门柱、门扇和门槛来自和原房门一样的 doorParts；小廊不改房间、旧门或存档版本。
export function planShortPassage(doorParts) {
  const {bounds:b,doorZ:z,entry,inside,exit,walkEdge,park}=PASSAGE_PROFILE;
  const seg={axis:'x',x0:2,x1:3,z0:z,z1:z,nx:0,nz:-1};
  const door=doorParts(seg,{hinge:'a',swing:-1});
  const ext = (id,kind,r,top) => ({...r,id,kind,base:0,top});
  return {
    bounds:b,entry,inside,exit,walkEdge,park,roof:{axis:'z',clipAtZ:-1.88},window:true,
    lamp:{x:3.04,y:1.82,z:-2.33},
    door:{x:2.5,z,clearW:door.clearW,clearH:door.clearH,dir:door.leaf.dir},
    threshold:{x0:2,x1:3,z0:z-.075,z1:z+.075,top:door.threshold},
    solids:[
      ext('west-rail','wall',{x0:b.x0,x1:b.x0+.12,z0:z-.05,z1:b.z1},2.15),
      ext('east-window','window',{x0:b.x1-.12,x1:b.x1,z0:z-.05,z1:b.z1},2.22),
      ...door.posts.map((p,i)=>ext('doorpost-'+i,'post',p,2.10)),
      ext('open-door','leaf',door.leaf.rect,2.06),
    ],
  };
}
