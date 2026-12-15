const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

function paintedTexture(T, width, height, name, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.name = name;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function grain(ctx, w, h, random, count, width = 4) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(22,28,18,.095)' : 'rgba(255,247,213,.18)';
    ctx.fillRect(random() * w, random() * h, .5 + random() * width, .45 + random() * 2.1);
  }
}

function stone(ctx, left, top, width, height, random, fill) {
  ctx.beginPath();
  ctx.moveTo(left + 2 + random() * 2, top + random() * 2);
  ctx.lineTo(left + width - 1, top + 1 + random() * 3);
  ctx.lineTo(left + width, top + height - 2 - random() * 2);
  ctx.lineTo(left + 1 + random() * 2, top + height - 1);
  ctx.lineTo(left, top + 3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(248,241,208,.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function bridgeDeck(T) {
  return paintedTexture(T, 1024, 256, 'bridge-deck-worn-stone', (ctx, w, h) => {
    const random = rng(8156);
    ctx.fillStyle = '#69706b';
    ctx.fillRect(0, 0, w, h);
    for (let x = -12; x < w; ) {
      const span = 29 + random() * 31;
      for (let y = -16 - random() * 39; y < h; ) {
        const depth = 36 + random() * 62;
        const pale = 134 + Math.floor(random() * 37) + (y > 44 && y < h - 60 ? 10 : 0);
        stone(ctx, x + 1, y + 1, span - 2, depth - 2, random, `rgb(${pale + 11},${pale + 13},${pale + 7})`);
        y += depth;
      }
      x += span;
    }
    const wet = ctx.createLinearGradient(0, 0, 0, h);
    wet.addColorStop(0, 'rgba(45,69,54,.36)');
    wet.addColorStop(.17, 'rgba(45,69,54,0)');
    wet.addColorStop(.83, 'rgba(45,69,54,0)');
    wet.addColorStop(1, 'rgba(45,69,54,.38)');
    ctx.fillStyle = wet;
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, random, 7200);
  });
}

function wall(T) {
  return paintedTexture(T, 512, 256, 'alley-lime-plaster', (ctx, w, h) => {
    const random = rng(4161);
    ctx.fillStyle = '#d9d6c0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 72; i++) {
      const x = random() * w, y = random() * h, size = 9 + random() * 60;
      const feather = ctx.createRadialGradient(x, y, 0, x, y, size);
      feather.addColorStop(0, i % 2 ? 'rgba(158,149,116,.20)' : 'rgba(249,244,224,.35)');
      feather.addColorStop(1, 'rgba(175,165,142,0)');
      ctx.fillStyle = feather;
      ctx.fillRect(x - size, y - size, size * 2, size * 2);
    }
    const wallDamp = ctx.createLinearGradient(0, h * .46, 0, h);
    wallDamp.addColorStop(0, 'rgba(83,93,75,0)');
    wallDamp.addColorStop(.75, 'rgba(83,93,75,.14)');
    wallDamp.addColorStop(1, 'rgba(83,93,75,.40)');
    ctx.fillStyle = wallDamp;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const x = random() * w, start = h * (.54 + random() * .25);
      ctx.fillStyle = 'rgba(84,93,77,.08)';
      ctx.fillRect(x, start, 1.5 + random() * 6, h - start);
    }
    grain(ctx, w, h, random, 2700);
  });
}

function courses(T, name, damp = false) {
  return paintedTexture(T, 512, 192, name, (ctx, w, h) => {
    const random = rng(damp ? 991 : 435);
    ctx.fillStyle = '#64685d';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) {
      for (let x = -18 - random() * 51; x < w; ) {
        const size = 27 + random() * 79;
        const gray = 115 + Math.floor(random() * 35) - j * 5;
        stone(ctx, x, j * h / 5 + 1, size - 2, h / 5 - 2, random, `rgb(${gray + 8},${gray + 12},${gray + 7})`);
        x += size;
      }
    }
    if (damp) {
      const wet = ctx.createLinearGradient(0, h * .35, 0, h);
      wet.addColorStop(0, 'rgba(45,64,54,0)');
      wet.addColorStop(.64, 'rgba(45,64,54,.38)');
      wet.addColorStop(1, 'rgba(42,58,50,.62)');
      ctx.fillStyle = wet;
      ctx.fillRect(0, 0, w, h);
    }
    grain(ctx, w, h, random, 2700);
  });
}

function tiles(T) {
  return paintedTexture(T, 512, 320, 'alley-small-gray-roof-tiles', (ctx, w, h) => {
    const random = rng(2873);
    ctx.fillStyle = '#424c4e';
    ctx.fillRect(0, 0, w, h);
    const width = w / 22;
    for (let i = 0; i < 22; i++) {
      const x = i * width;
      const depth = ctx.createLinearGradient(x, 0, x + width, 0);
      depth.addColorStop(0, '#333d40');
      depth.addColorStop(.27, '#687172');
      depth.addColorStop(.51, '#596367');
      depth.addColorStop(.94, '#404b4d');
      ctx.fillStyle = depth;
      ctx.fillRect(x, 0, width - .45, h);
      for (let y = random() * 12; y < h; y += 29 + random() * 4) {
        ctx.fillStyle = 'rgba(38,46,47,.36)';
        ctx.fillRect(x, y, width, 2);
        ctx.fillStyle = 'rgba(162,162,143,.24)';
        ctx.fillRect(x + 2, y + 2, width - 5, .8);
        if (random() > .89) {
          ctx.fillStyle = 'rgba(154,143,117,.13)';
          ctx.fillRect(x + 2, y + 3, width - 5, 19);
        }
      }
    }
    grain(ctx, w, h, random, 2150);
  });
}

function dust(T, creek = false) {
  return paintedTexture(T, 512, 256, creek ? 'creek-shallow-silt' : 'alley-packed-earth', (ctx, w, h) => {
    const random = rng(creek ? 517 : 309);
    const bank = ctx.createLinearGradient(0, 0, w, 0);
    for (const [at, color] of (creek ? [
      [0, '#8c9c80'], [.19, '#73938a'], [.43, '#618a83'], [.73, '#688f84'], [1, '#8d9c83'],
    ] : [[0, '#a28e6a'], [.18, '#aca27f'], [.58, '#a9a380'], [1, '#a99b75']])) bank.addColorStop(at, color);
    ctx.fillStyle = bank;
    ctx.fillRect(0, 0, w, h);
    if (creek) {
      for (let i = 0; i < 230; i++) {
        const x = random() * w, y = random() * h;
        ctx.fillStyle = i % 7 ? 'rgba(203,223,203,.12)' : 'rgba(227,237,215,.21)';
        ctx.fillRect(x, y, .5 + random() * .9, 2 + random() * 17);
      }
    } else {
      for (let i = 0; i < 200; i++) {
        const x = random() * w, y = random() * h, a = 1 + random() * 5;
        ctx.fillStyle = i % 2 ? 'rgba(240,223,177,.18)' : 'rgba(89,77,49,.16)';
        ctx.fillRect(x, y, a, clamp(a / 3, 1, 2));
      }
      grain(ctx, w, h, random, 4200);
    }
  });
}

export function createSceneryTextures(T) {
  return {
    deck: bridgeDeck(T), wall: wall(T), roof: tiles(T),
    stone: courses(T, 'alley-stone-footing'),
    dampStone: courses(T, 'bridge-arch-waterline', true),
    path: dust(T), water: dust(T, true),
  };
}
