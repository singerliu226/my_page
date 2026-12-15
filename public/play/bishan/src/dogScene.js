import { makeDogArtTrial } from './dogArtTrial.js';

// 两张原画负责趴下和抬头，程序骨架负责站立与迈步。
export function makeDogScene(THREE,{petTrial=false}={}) {
  const group = new THREE.Group();
  group.name = 'yard-dog-procedural';
  group.userData.internalTrial = true;
  const figure = new THREE.Group();
  group.add(figure);

  const finish = (color, roughness = .86) => new THREE.MeshStandardMaterial({ color, roughness });
  const fur = finish('#c68b49');
  const sunFur = finish('#dda45d');
  const saddleFur = finish('#ab6a3e');
  const earFur = finish('#8a522f');
  const earLining = finish('#bd8062');
  const fluff = finish('#f3d9a7');
  const eyeInk = finish('#513324', .62);
  const noseInk = finish('#442c22', .48);
  const glint = finish('#fff5db', .6);
  const ball = new THREE.SphereGeometry(1, 14, 10);
  const addBall = (parent, mat, x, y, z, w, h, d) => {
    const mesh = new THREE.Mesh(ball, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const curveMesh = (parent, points, radius, mat, steps = 10) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, steps, radius, 7, false), mat);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const trunk = new THREE.Group();
  figure.add(trunk);
  addBall(trunk, fur, 0, 0, -.13, .213, .164, .309);
  addBall(trunk, sunFur, 0, .009, .025, .179, .157, .181);
  addBall(trunk, fluff, 0, -.063, .124, .126, .099, .081);
  addBall(trunk, saddleFur, 0, .092, -.244, .169, .078, .145);

  const headPivot = new THREE.Group();
  headPivot.name = 'dog-head-hinge';
  figure.add(headPivot);
  const head = new THREE.Group();
  const jaw = new THREE.Group();
  jaw.position.set(0, -.022, .274);
  head.add(jaw);
  addBall(jaw, noseInk, 0, -.015, .032, .052, .025, .035);
  addBall(jaw, fluff, 0, -.035, .022, .059, .02, .042);
  jaw.visible = false;
  headPivot.add(head);
  addBall(head, sunFur, 0, .042, .122, .172, .132, .151);
  addBall(head, fluff, 0, -.009, .236, .117, .079, .088);
  addBall(head, fluff, -.055, .008, .236, .063, .061, .067);
  addBall(head, fluff, .055, .008, .236, .063, .061, .067);
  addBall(head, noseInk, 0, .029, .311, .042, .029, .028);
  addBall(head, earLining, -.012, .044, .332, .014, .007, .003);
  curveMesh(head, [[-.041, -.027, .296], [-.018, -.037, .309], [0, -.022, .315],
    [.018, -.037, .309], [.041, -.027, .296]], .0044, eyeInk);

  const ears = [];
  const eyes = [];
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.name = side < 0 ? 'dog-left-ear-hinge' : 'dog-right-ear-hinge';
    hinge.position.set(side * .125, .123, .111);
    const outer = addBall(hinge, earFur, side * .038, -.058, 0, .061, .107, .056);
    outer.rotation.z = side * .39;
    const inner = addBall(hinge, earLining, side * .048, -.068, .039, .033, .065, .015);
    inner.rotation.z = outer.rotation.z;
    head.add(hinge);
    ears.push(hinge);

    const eye = new THREE.Group();
    eye.position.set(side * .092, .078, .236);
    eye.rotation.y = side * .47;
    head.add(eye);
    const awake = new THREE.Group();
    eye.add(awake);
    addBall(awake, eyeInk, 0, 0, 0, .02, .026, .013);
    addBall(awake, glint, -.006, .008, .012, .006, .006, .003);
    const closed = curveMesh(eye, [[-.02, .002, .012], [-.005, -.005, .016], [.01, -.004, .016],
      [.022, .005, .012]], .0043, eyeInk, 7);
    eyes.push({ awake, closed });
    const brow = addBall(head, saddleFur, side * .089, .118, .22, .028, .008, .010);
    brow.rotation.z = side * -.22;
  }

  const tail = new THREE.Group();
  tail.name = 'dog-tail-hinge';
  figure.add(tail);
  curveMesh(tail, [[0, 0, 0], [-.009, .046, -.089], [-.024, .088, -.161], [-.04, .135, -.144]], .045, fur);
  addBall(tail, sunFur, -.043, .139, -.139, .044, .056, .041);
  addBall(tail, fluff, -.047, .162, -.131, .037, .039, .032);

  const feetFloor = .035;
  const legs = [
    { side: -1, front: true, phase: 0 },
    { side: 1, front: true, phase: .5 },
    { side: -1, front: false, phase: .68 },
    { side: 1, front: false, phase: .18 },
  ].map(leg => {
    const upper = addBall(figure, fur, 0, 0, 0, .059, .10, .057);
    const lower = addBall(figure, sunFur, 0, 0, 0, .042, .08, .043);
    const paw = new THREE.Group();
    addBall(paw, fluff, 0, 0, 0, .062, feetFloor, .082);
    for (const x of [-.024, .024]) addBall(paw, sunFur, x, -.007, .054, .015, .014, .024);
    figure.add(paw);
    return { ...leg, upper, lower, paw };
  });

  const pickTarget = new THREE.Group();
  pickTarget.name = 'dog-touch-area';
  pickTarget.userData.pickId = 'yard-dog';
  // 只包住小狗本身，避免点到后面的门或窝边时被抢走。
  const proxy = new THREE.Mesh(new THREE.BoxGeometry(.49, .47, .82), new THREE.MeshBasicMaterial({ visible: false }));
  proxy.position.set(0, .235, -.005);
  pickTarget.add(proxy);
  group.add(pickTarget);
  const dogArt = makeDogArtTrial(THREE,{petTrial});
  group.add(dogArt.group);

  const hip = new THREE.Vector3(), joint = new THREE.Vector3(), foot = new THREE.Vector3();
  const dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { const v = clamp(t); return v * v * (3 - 2 * v); };
  const fix = n => +n.toFixed(4);
  const stride = .41;
  const stance = .65;
  const travel = stride * stance;
  let initialized = false;
  let standing = 0;
  let state = { pose: 'resting', progress: 0, headLift: 0, eyesOpen: false, reduceMotion: false };

  function placeLimb(mesh, start, end, width, depth) {
    dir.subVectors(end, start);
    const length = dir.length();
    mesh.position.copy(start).lerp(end, .5);
    mesh.scale.set(width, length * .5 + .025, depth);
    mesh.quaternion.setFromUnitVectors(up, dir.normalize());
  }

  function update({ x = 0, y = 0, z = 0, yaw = 0, pose = 'resting', responseProgress = 0,
    walkDistance = 0, reduceMotion = false, dt = 0, lookYaw = 0, cameraYaw, tint = 1, bark = 0, petLift = null } = {}) {
    group.position.set(x, y, z);
    group.rotation.y = yaw;
    const progress = clamp(responseProgress);
    const walking = pose === 'walking';
    const standingOutdoors = pose === 'sniffing';
    const alert = pose === 'alert';
    const wake = alert ? smooth(progress / .13) * smooth((1 - progress) / .29) : 0;
    const phase = Math.max(0, walkDistance) / stride;
    const desiredStand = standingOutdoors ? 1 : walking ? smooth((walkDistance + .025) / .13) : 0;
    standing = !initialized || !dt ? desiredStand : mix(standing, desiredStand, 1 - Math.exp(-15 * Math.min(dt, .1)));
    initialized = true;

    const bob = walking && !reduceMotion ? .007 * Math.sin(phase * Math.PI * 4) : 0;
    const bodyY = mix(.174, .284, standing) + bob;
    trunk.position.y = bodyY;
    headPivot.position.set(0, bodyY + .073 + .082 * wake, .089);
    headPivot.rotation.set(mix(.29, -.10, standing) - .42 * wake,
      Math.max(-.65, Math.min(.65, lookYaw)) * wake, 0);
    const tailSwing = reduceMotion ? 0 : wake * Math.sin(progress * Math.PI * 10) * .48;
    tail.position.set(0, bodyY + .024, -.392);
    tail.rotation.set(mix(.43, -.20, standing) - wake * .36, .48 * (1 - standing) + tailSwing, 0);
    const eyesOpen = walking || standingOutdoors || (alert && wake >= .20);
    const call = Math.max(0,Math.min(1,bark));
    jaw.visible = standingOutdoors && call > .05;
    jaw.rotation.x = call * .47;
    if (jaw.visible) headPivot.rotation.x -= call * .14;
    else if (standingOutdoors && !reduceMotion) headPivot.rotation.x += .11 + .09 * Math.sin(walkDistance*2);
    for (const [i, hinge] of ears.entries()) {
      const side = i === 0 ? -1 : 1;
      const twitch = reduceMotion ? 0 : .12 * wake * Math.sin(progress * Math.PI * 6 + i);
      hinge.rotation.z = side * (.20 - .32 * wake + twitch);
      hinge.rotation.x = -.27 * wake + (walking && !reduceMotion ? .09 * Math.sin(phase * Math.PI * 4) : 0);
    }
    for (const { awake, closed } of eyes) {
      awake.visible = eyesOpen;
      closed.visible = !eyesOpen;
      awake.scale.y = alert ? Math.max(.35, wake) : 1;
    }

    for (const leg of legs) {
      const hipX = leg.side * (leg.front ? .121 : .137);
      const hipZ = leg.front ? .051 : -.280;
      const cycle = (phase + leg.phase) % 1;
      const swing = Math.max(0, cycle - stance) / (1 - stance);
      // 支撑相位中，爪在身体坐标里后移的距离等于狗向前走的距离。
      const longitudinal = cycle < stance ? travel / 2 - stride * cycle : mix(-travel / 2, travel / 2, smooth(swing));
      const stepHeight = walking && swing > 0 ? Math.sin(Math.PI * swing) * (reduceMotion ? .054 : .084) : 0;
      hip.set(hipX, bodyY + (leg.front ? -.015 : -.051), hipZ);
      const restX = leg.side * (leg.front ? .108 : .153);
      const restZ = leg.front ? .221 : -.218;
      foot.set(mix(restX, hipX * 1.04, standing), feetFloor + stepHeight * standing,
        mix(restZ, hipZ + (walking ? longitudinal : 0), standing));
      joint.copy(hip).lerp(foot, .53);
      joint.y += standing * .012;
      joint.z += leg.front ? -.045 * standing : mix(.046, .062, standing);
      placeLimb(leg.upper, hip, joint, leg.front ? .050 : .077, leg.front ? .056 : .086);
      placeLimb(leg.lower, joint, foot, .043, .045);
      leg.paw.position.copy(foot);
      leg.paw.rotation.y = leg.side * mix(.16, .035, standing);
      leg.paw.rotation.x = -stepHeight * 2;
    }
    figure.visible = !dogArt.update({ usable: (pose === 'resting' || alert) && standing < .15,
      headUp: petLift == null ? eyesOpen : petLift > .12, petLift,
      yawFromCamera: cameraYaw - yaw, tint });
    state = { pose, progress, barking:jaw.visible, headLift: .082 * wake, eyesOpen, reduceMotion };
  }

  function describe() {
    return {
      source: figure.visible ? 'procedural-placeholder' : 'dog-art-trial',
      trial: dogArt.describe(), pose: state.pose, responseProgress: fix(state.progress),
      headY: fix(headPivot.position.y), headLift: fix(state.headLift), headPitch: fix(headPivot.rotation.x),
      eyesOpen: state.eyesOpen, tailYaw: fix(tail.rotation.y), earTilt: ears.map(e => fix(e.rotation.z)),
      standing: fix(standing), barking:!!state.barking,reducedMotion: state.reduceMotion,
      paws: legs.map(({ paw }) => ({
        x: fix(paw.position.x), y: fix(paw.position.y - feetFloor), z: fix(paw.position.z),
      })),
    };
  }

  update();
  return { group, pickTarget, update, describe,
    crown: () => dogArt.crown() ?? headPivot.localToWorld(new THREE.Vector3(0,.157,.11)) };
}
