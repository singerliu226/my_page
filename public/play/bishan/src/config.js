// 可替换配置：改这里的数值即可重试镜头和比例（不用改别的代码）。也可以用网址参数临时覆盖：
//   ?pitch=30&yaw=45&proj=perspective&fov=30&viewH=10
import { params } from './onsolo.js';

const num = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : d);

export const CAMERA = {
  projection: params.proj === 'perspective' ? 'perspective' : 'orthographic', // 'orthographic' | 'perspective'
  pitchDeg: num(params.pitch, 25),        // 俯角（相机视线与地面的夹角）
  yawDeg: num(params.yaw, 45),            // 水平方位：相对房屋主轴（x 轴=东）转 45°，视线朝东南
  viewHeightMeters: num(params.viewH, 10), // 正交：画面竖直方向覆盖的世界高度（米）；越小越近
  fovDeg: num(params.fov, 30),            // 只在 perspective 时用
  distance: 40,                           // 相机到注视点的距离（正交只影响裁剪，不影响大小）
  panLimit: 5,                            // 轻推平移的最大偏移（米）
  panDeadzonePx: 12,
};

// 角色世界身高（米，头顶到脚底的可见高度）；图片怎么映射到这个高度见 engine/art-slots.json 的 footX/footY/headY
export const CHAR = {
  kidHeightM: 1.2,
  catHeightM: 0.78,   // 本轮试值：猫本体 0.78 m（不是靠缩角色或换镜头冒充）
  boyWalkMps: 0.90,  // 正常步行；疲倦时仍乘 0.65。
};

export const INPUT = {
  clickMaxMovePx: 8,
  longPressSec: 0.35,
  interactRadiusM: 1.2,
};

// 猫管家：真实/批量推进时都要用它走路的耗时，不能用"一快进就出餐"绕过可达性
export const CAT = {
  walkMps: 1.6,                                  // 走速（米/真实秒），和白模动画一致
  jobMinutesDefault: 8,                          // 彻底接管后收尾总时长（游戏分钟）
};

// 日常机位：固定斜侧、按活动区域跟随。建造总览单独一档。
// viewH 是正交视高（米）；25°/45°、5.5 m、13.5 m 都是本轮试值，未定稿。
export const FRAME_PRESETS = {
  farmCompost: {viewH:3.45,target:[9.4,-3.95],targetY:.45,label:'鸡窝旁的堆肥角'},
  farmSweep: {viewH:3.1,target:[4.45,-4.1],targetY:.12,label:'院门石板'},
  kitchen: { viewH: 5.5, target: [2.0, 5.8], label: '厨房' },
  hall: { viewH: 5.5, target: [2.8, 1.8], label: "堂屋和檐廊" },
  bedroom: { viewH: 5.5, target: [5.0, 5.8], label: "卧房" },
  storage: { viewH: 5.5, target: [7.4, 5.2], label: "工作角" },
  repair: { viewH: 4.5, target: [7.7, 6.9], targetY: .5, label: "修理台" },
  veranda: { viewH: 5.5, target: [4.4, -0.6], label: '檐廊' },
  garden: { viewH: 5.5, target: [-2.55, 1.1], label: '菜地' },
  backGarden: { viewH: 5.5, target: [-2.75, 5.6], label: '后院菜地' },
  fishing: { viewH: 5.5, target: [1.15, -.55], label: '溪边' },
  market: { viewH: 7.2, target: [1.75, .85], label: '村口集市' },
  exterior: { viewH: 14.0, target: [4.4, 2.6], label: '房屋外观' },
  villageEdge: { viewH: 7.6, target: [4.5, 14.7], targetY: 1.1, label: '院后邻屋' },
  overview: { viewH: 13.5, target: [4.0, 3.2], label: '总览' },
};
export const FRAME_ORDER = ['hall', 'kitchen', 'bedroom', 'storage', 'veranda', 'garden', 'overview'];
export const FRAMING = {
  presets: [13.5, 8.0, 6.5, 5.5],
  kidPxRange: [70, 100],
};
