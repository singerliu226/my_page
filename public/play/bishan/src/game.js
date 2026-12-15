import { newFarmChores, restoreFarmChores, farmAction, settleDrying, CHORE_SPECS, SWEEP_SITE, COMPOST_SITE } from './farmChores.js';
import { mountFarmChores } from './farmChorePanel.js';
import { makeFarmChoreScene } from './farmChoreScene.js';
import {
  CAT_DUTIES, catMinute, catBedtime, restoreCatRoutine, tidyCatRoutine, currentCatMeal,
  advanceCatMeal, replyCatMeal, disableCatMeal, catMealCanStart, bindCatMeal, queueCatPlate,
  markCatMealServed, finishCatMealWithoutPlate,
} from './catRoutine.js';
import { makeCatRoutineProps } from './catRoutineProps.js';
import { createYardLight } from './yardLight.js';
import { makeYardSign, placeYardHints } from './yardWayfinding.js';
import { makeKitchenFridge } from './kitchenFridge.js';
import {
  newMealStorage, restoreMealStorage, rememberTableMeal, settleMealStorage,
  eatTablePortion, takeColdMeal, returnColdMeal, heatPhase, REHEAT_MINUTES,
} from './mealStorage.js';
import { publishBishanUIState } from './bishanSkin.js';
import { insetDoorWallCaps } from './doorWallCaps.js';
import { mountHomeTouch } from './homeTouch.js';
import { CHEST_ID, CHEST_ITEMS, restoreChest, moveChestItem } from './storageChest.js';
import { fillStorageChest } from './storageChestPanel.js';
import { DRYING_RACK_ID, ROPE_KEY, tieDryingRack } from './dryingRackRepair.js';
import { VISITOR_ID, RABBIT_ROUTE, newAnimalVisits, restoreAnimalVisits, claimDueVisit, visitorDaylight, visitWindowOpen, hopAt, WATCH_SECONDS, RESPONSE_SECONDS, routeIsSafe } from './animalVisitLife.js';
import { makeRabbitVisitor } from './rabbitVisitorScene.js';
// 场景、碰撞、寻路和日常活动使用同一份世界状态。
// 接口见起步模板说明（main.js 调 GAME / createGame）。
import {
  CELL, WALL_T, WALL_H, DOOR_H, EAVE_OUT, STREAM, MARKET, HOUSE_VERSION, DOOR, doorParts, doorWalkableW, operationPoints, opPoint,
  defaultYardWorld, wallSegments, wallVertices, eavePillars, footprint, houseCellSet, pointInHouse, FRIDGE_ID, installKitchenFridge,
  buildYardGrid, buildStreamGrid, buildMarketGrid, findPath, doorCells, checkPlacement, checkDoorMove, layoutHash,
  zoneAt, roomAt, connectivity, describeHouse, householdSites, shortPassagePlan, previewShortPassage, previewRoomBay, previewLattice,
} from './world.js';
import { createSaver, SCHEMA, backupRaw } from './save.js';
import { createRuralHouse, deriveRuralHouseSpec, huizhouPreviewEnabled } from './ruralHouse.js';
import { createRuralStove } from './ruralStove.js';
import { applyEntryStoneSample } from './entryStoneSample.js';
import { makeRuralTelevision } from './ruralTelevision.js';
import { mountTelevision, TV_ID, TV_SEAT } from './television.js';
import { ROOM_BAY, BAY_MODES, validBayMode } from './roomBay.js';
import { makeRoomBay } from './roomBayScene.js';
import { PART_SLOTS, HIGH_LATTICE, latticeMode, withLatticeMode } from './buildParts.js';
import { makeLatticeWindow, latticeWindowSpec } from './latticeWindow.js';
import { createFootstepTrack, spriteStepGait } from './footsteps.js';
import { createNightLighting } from './nightSceneLighting.js';
import { createPhaseTwoMusicLocator } from './phaseTwoScore.js';
import { CAMERA, CHAR, INPUT, CAT, FRAMING, FRAME_PRESETS, FRAME_ORDER } from './config.js';
import { loadArtSlots, slot, allSlots, placeholderBillboardCanvas, loadApproved, trialAssetsEnabled, walkTrialRequested, walkTrialSlot, boyFacingSlots } from './artSlots.js';
import { advanceAtlasFrame, availableFacing, facingForMotion, facingForFieldMotion, validBillboardAtlas, validWalkAtlas } from './characterAnimation.js';
import { attachIdleArtTrial, loadIdleArtTrial, updateIdleArtTrial } from './idleArtTrial.js';
import { makeGirlWalkLocal } from './girlWalkLocal.js';
import { loadGirlWalkVideo, makeGirlWalkVideo } from './girlWalkVideo.js';
import { loadTrialPoultry, makeYardNest } from './trialPoultry.js';
import { HEN_FEED_DISPLAY_SECONDS, FEED_GRAIN_OFFSETS, henPeckPose } from './henPeckTrial.js';
import { HEN_ROOST, HEN_NIGHT_PACES, newHenNight, observeHenNight } from './henNight.js';
import { newHenAttention, observeHenAttention } from './henAttention.js';
import { inPoultryYard, poultryYardGrid, createYardPoultryVoice } from './yardPoultry.js';
import { awakeDeadline, canSleep, lightAt, restPlan, restRequired, waitForMorning } from './restClock.js';
import { GARDEN_BEDS, REAR_GARDEN_BEDS, gardenRect, isGardenOpen } from './cropLayout.js';
import { TOOL_RACK, restoreTools, equipTool, returnTool, tillGarden, TILL_ENERGY } from './gardenTools.js';
import { makeGardenToolScene } from './gardenToolScene.js';
import { makeCropScene } from './cropScene.js';
import { CROPS, FARM_STOCK, newGarden, restoreGarden, cropState, plantCrop, waterCrop, harvestCrop } from './cropLife.js';
import { offlineBudget, applyOfflineLife } from './offlineLife.js';
import { makeCatWatering, restoreCatWatering, catWateringStatus, finishCatWatering } from './catWatering.js';
import { makeFishingScene } from './fishingScene.js';
import { fillRecipeBook, HEAT_STEPS, fillHeatStep } from './recipeBook.js';
import { RECIPES, COOK_STEP_COST, MEAL_TIERS, MEAL_STOCK, cookedMealKey, stirDirection, nextPanStroke, BITE_WINDOW_SECONDS, stepFishingCast } from './kitchenLife.js';
import { mountWorldNote } from './worldStories.js';
import { makeWaterWindGuest } from './waterWindGuest.js';
import { FORAGE_SPOTS as TRAIL_SPOTS, makeMountainForage } from './mountainForage.js';
import { MOUNTAIN, buildMountainGrid, makeMountainTrail, mountainGroundY, mountainGroundNormal, mountainGroundHit } from './mountainTrail.js';
import { FIELD_GATE, FIELD_YARD_APPROACH, FIELD_YARD_LANDING, FIELD_START, FIELD_END, FIELD_FALLEN_CUT, fieldZ, fieldY,
  FIELD_SLUICE_STOP, FIELD_BAMBOO_X, FIELD_FOOTBRIDGE_BANK, FIELD_FOOTBRIDGE_START, FIELD_FOOTBRIDGE_NORTH, FIELD_FOREST_X, FIELD_FALLEN_X, FIELD_CLEARING_X,
  fieldFrame, fieldLabel, fieldCamera, fieldStep,
  nextFieldStop, cleanFieldPos, createFieldRoute } from './fieldRoute.js';
import { newSupper, restoreSupper, recipeFor, keepView, recordMeal, packServing, eatPacked } from './supper.js';
import { createSupperBook } from './supperBook.js';
import { createGuidedWalk } from './guidedWalk.js';
import { CORRIDOR, SHORT, isSluiceMorning } from './villageGuide.js';
import { createWorldMap } from './worldMap.js';
import { roadTapGoal, roadSteerStep, pathMeters } from './roadTravel.js';
import { HOME_ROADS, homeRoadAt, homeRoadExit, projectHomeRoad } from './homeRoads.js';
import { WALK_LINKS, fieldLinksAt, linkPoint, linkY, projectLink, onFieldSpur, paddySpurs, restoreWalkLink, makeWorldWalkLinks } from './worldWalkLinks.js';
import { BACKROAD_PLACES, BACKROAD_PORTS, GARDEN_LANE, GARDEN_MOUTH, backroadY, gardenFences } from './backroadData.js';
import { createBackroadNetwork, distance } from './backroads.js';
import { terrainArtEnabled, terrainWeather } from './terrainArt.js';
import { approachMark, makeBackroadScenery } from './backroadScenery.js';
import { FISH_TABLE, EAVE_LAMP, fishLampHours, restoreFishLantern, workFishLantern, useEaveLamp } from './fishLantern.js';
import { makeFishLanternKit } from './fishLanternScene.js';
import { fillLanternWorkbench, fillEaveLantern } from './fishLanternPanel.js';
import { GALLERY, galleryFloorY } from './galleryView.js';
import { createInventoryView, gainItemChip } from './inventoryView.js';
import { makeItemIcon, ITEM_INFO } from './itemIcons.js';
import { applyActionIcon } from './actionIcons.js';
import { WALL_STONES, BRIDGE_THROW_X, MAX_STONES, restoreFieldPlay, makeFieldPlay } from './fieldPlay.js';
import { FIELD_SLUICE, SLUICE_VIEW, SLUICE_HELP_VIEW, makeFieldSluice } from './fieldSluice.js';
import { NIGHT_WALK, isNightWalkPanel, makeFieldNightActivities } from './fieldNightActivities.js';
import { createSluiceHelpScene } from './fieldSluiceHelp.js';
import { FIELD_LOOKOUT_X, FIELD_MOUNTAIN_X, FIELD_MOUNTAIN_LANDING, RIDGE_STOPS,
  RIDGE_YARD_MOUTH, RIDGE_YARD_OUT, RIDGE_YARD_INSIDE, RIDGE_BENCH_ENTRY, RIDGE_BENCH_GATE,
  RIDGE_MOUNTAIN_EXIT, LOOKOUT_CAMERA } from './fieldRidge.js';
import { RURAL, makeOutdoorKit, makeYardLandscape, makeCreekLandscape } from './ruralOutdoor.js';
import { REAR_PATH_SIGN, REAR_YARD_LANDING, REAR_MOUNTAIN_LANDING, pointsPastRearMouth, restoreRearYardFooting, constrainRearYard, makeRearYard, makeRearMountainLandmark } from './yardRidgeApproach.js';
import { makeYardFireflies } from './yardFireflies.js';
import { makeYardBirds } from './yardBirds.js';
import { FISHING_SPOT, FISH_STOCK, BITE_SECONDS, SET_MINUTES, FISH_REST, restoreFishing,
  setLinePhase, leaveLine, gatherSetLine, clearEmptyLine } from './fishingLife.js';
import { makeMarketScene } from './marketScene.js';
import { SHOP, SODA, ALLEY_MARKET_LANDING, shopHours, restoreSodaShop, shopQuote, finishShopQuote, drinkSoda } from './sodaShop.js';
import { makeShopScene } from './shopScene.js';
import { createSodaMotion } from './sodaMotion.js';
import { makeRepairStool } from './repairStool.js';
import { MARKET_STOCK, MARKET_ITEMS, REPAIR_COST, marketAt, restoreMarket,
  quoteMarket, confirmMarket, cancelMarketQuote, repairStool } from './marketLife.js';
import { DOG_ID, DOG_REST, newDog, restoreDog, preferredDogRest, petDog, dogResponse } from './dogLife.js';
import { DOG_REACH, DOG_SPEED, DEFAULT_DOG_SPOT, dogHabitat, canReachDog, routeForDog } from './dogRoutes.js';
import { makeDogScene } from './dogScene.js';
import { makeBoyDogPet, PET_CONTACT, PET_END } from './boyDogPet.js';
import { makeVillageBikeModel } from './villageBikeModel.js';
import { makeVillageBikeRider } from './villageBikeRider.js';
import { attachBoyBikeHead, loadBoyBikeHead } from './boyBikeHead.js';
import { buildFieldWalkGrid, buildFieldBikeGrid, fieldBikeSurface, BIKE_FIELD_END } from './bikeRoutes.js';
import { BIKE_ID, BIKE_SPEED, bikeMap, restoreBike, buildBikeGrid, bikePositionAt, bikeStandingPoint,
  findBikeRoute, startBikeMotion, bikeStep } from './villageBikeLife.js';
import { makeCatMotionTrial } from './catMotionTrial.js';
import { applyRoadsideCover } from './roadsideCover.js';
import { makeDogWander, barkAtListener } from './dogWander.js';
import { createDogVillageRoute, DOG_VILLAGE_DESTINATIONS } from './dogVillageRoutes.js';
import { dressKitchen, makeStoveWall } from './interiorKitchen.js';
import { makeIndoorObjectPlay } from './indoorObjectPlay.js';
import { makeCurtainPlay, makeSeatPadPlay, makePorchFan, makeLittleTablePlay } from './porchDetailsPlay.js';
import { householdPosition, householdReach, householdName } from './householdReach.js';
import { makeRuralHandPump } from './ruralHandPump.js';
import { makeRuralBroom, makeRuralDryingTools } from './ruralHousekeeping.js';
import { makeYardObjectPlay } from './yardObjectPlay.js';
import { createEaveChime, mountEaveChime } from './eaveChime.js';
import { PASSAGE_PART, savedShortPassage } from './shortPassage.js';
import { makeShortPassageScene, updateShortPassageScene } from './shortPassageScene.js';
import { dressRoomFurniture } from './interiorRooms.js';
import { dressFloor, dressWall, makeCurtain, makeRoomLight, makeBambooSieve, makeStovePatina, makeKitchenLamp } from './interiorHome.js';
import { NEST, HEN_ID, CHICK_SPOT, FEED_SPOT, FORAGE_SPOTS,
  newPoultry, settlePoultry, collectYardEgg, incubateYardEgg } from './poultryLife.js';
import { HEN_EAVE, HEN_EAVE_WAIT_SEC, HEN_EAVE_CUE_SEC, dueHenEaveVisit,
  henEaveRouteGrid, distanceToYardSegment } from './henEaveVisit.js';
import { TRIAL_WALL, TRIAL_BOARD, prepareTrialSurfaces, bindTrialWall, addTrialBoard, describeTrialSurface } from './trialSurfaces.js';
import { buildCatContext, describeContext, requestProposal, parseProposal, applyCatAction, validateCatAction, CAT_ACTIONS, SIMULATED } from './catAI.js';

export const GAME = {
  title: '碧山',
  subtitle: "在阿公家住几天",
  theme: { accent: '#e0b25a' },
  input: { actions: { interact: ['KeyE'], build: ['KeyQ'], undo: ['KeyZ'], calib: ['KeyG'] }, touchButtons: [] },
  pointerLock: false,
  shots: { overview: [-14, 14, -14, 2, 0, 2] },
  titleItems: null, // 下面 createGame 里赋值
};

const STAGES = ['未开始', '选材', '下锅', '翻炒', '出锅'];
const NEXT_LABEL = { 1: '下锅', 2: '翻炒', 3: '出锅' };
const NO_STREAM_FISH = "还缺一条溪鱼。去溪边下竿吧。";
const recipeOf = id => Object.hasOwn(RECIPES, id) ? RECIPES[id] : RECIPES.friedRice;
const stageName = (pot, stage = pot.stage) => (stage === 3 && recipeOf(pot.recipeId).cookingStep) || STAGES[stage];
const potRecipeId = pot => Object.hasOwn(RECIPES, pot.recipeId) ? pot.recipeId : 'friedRice';
const dishName = pot => MEAL_TIERS[cookedMealKey(pot)].name;
// 只认一期玩家明确发出的未开锅委托，不从饭点或备份推断授权。
const validRestoredCook = (order, time) => order?.recipeId === 'friedRice'
  && Number.isFinite(order.requestedAt) && order.requestedAt >= 0 && order.requestedAt <= time
  && !restRequired(order.requestedAt) && !restRequired(time) && time < awakeDeadline(order.requestedAt);
const ingredientText = ingredients => Object.entries(ingredients).map(([key, quantity]) => `${ITEM_INFO[key].label} ${quantity}`).join('、');
const TOD = {
  day: { name: '白天', sky: '#bfe0ef', fog: [24, 70], hemi: 1.1, sun: 2.2, sunColor: '#fff4e0', lamp: 0, tint: 1.0 },
  dusk: { name: '傍晚', sky: '#e7a56f', fog: [18, 55], hemi: 0.55, sun: 1.0, sunColor: '#ffb070', lamp: 6, tint: 0.8 },
  night: { name: '夜', sky: '#0e1830', fog: [14, 45], hemi: 0.20, sun: 0.16, sunColor: '#8aa0d0', lamp: 14, tint: 0.77 },
};
const TOD_ORDER = ['day', 'dusk', 'night'];
const wildlifePreview = globalThis.location?.hostname === '127.0.0.1' && location.port === '8877'
  && new URLSearchParams(location.search).get('wildlifePreview') === '1';
const TABLE_ID = 'table';
const RICE_JAR_ID = 'ricejar';
const BED_ID = 'bed';
const LATE_REST_ID = 'late-rest';
const VERANDA_NIGHT_ID = 'veranda-night';
const BENCH_ID = 'workbench';
const PLACE_LABELS = { yard: '小屋与院子', stream: '溪边', market: '村口集市', mountain: '村旁山路', field: '田里', backroads:'村里小路' };
const BED_REACH = 0.45;
const GARDEN_REACH = 0.85;
const gardenBed = (id) => GARDEN_BEDS.find(bed => bed.id === id);
const CROP_PHASE_TEXT = { sown: '刚种下', sprout: '发芽了', leaf: "长出叶子了", ready: '可以收了' };

const clone = (o) => JSON.parse(JSON.stringify(o));
const fmtTime = (t) => {
  const day = Math.floor(t / 1440) + 1;
  const m = Math.floor(t % 1440);
  return `第${day}天 ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
const hourMinute = t => fmtTime(t).slice(-5);

function defaultState(gender = 'boy') {
  const w0 = defaultYardWorld();
  return {
    gender,
    location: 'yard',
    homeRoadReturn: null,
    player: { x: w0.spawn.x, z: w0.spawn.z },
    cat: { x: w0.catSpot.x, z: w0.catSpot.z },
    world: defaultYardWorld(),
    timeOfDay: 'day',
    gameTime: 7 * 60,
    poultry: newPoultry(7 * 60),
    visitors: newAnimalVisits(7 * 60),
    dog: newDog(7 * 60, DEFAULT_DOG_SPOT),
    bike: restoreBike(),
    garden: newGarden(),
    tools: restoreTools(),
    farmChores: newFarmChores(),
    catWater: null,
    catCookRequest: null,
    trailHarvest: {},
    masteredRecipes: [],
    fishing: restoreFishing(),
    market: restoreMarket(),
    sodaShop: restoreSodaShop(),
    fieldPlay: restoreFieldPlay(),
    fishLantern: restoreFishLantern(),
    energy: 100,
    lastRest: null,
    inventory: { rice: 3, egg: 3, ...MEAL_STOCK, ...FARM_STOCK, ...FISH_STOCK, ...MARKET_STOCK, rope: 0 },
    storageChest: restoreChest(),
    dryingRackTied: false,
    money: 30,
    pot: {
      jobId: null, recipeId: null, stage: 0, owner: 'none', consumed: false, delivered: false, ingredients: null,
      progressMin: 0, qualityCap: '很好',
      // v2：托管的合法工作状态。phase: delegated | walking | working | blocked | done | idle
      phase: 'idle', walkMin: 0, blocked: false, blockedReason: null,
    },
    ledger: [],
    jobSeq: 0,
    lampOn: true,
    catRoutine: restoreCatRoutine(null,7*60),
    mealStorage: newMealStorage(),
    supper: newSupper(),
    settings: { audio: { music: true, musicVolume: .26, ambient: true, action: true }, calib: false },
  };
}

export function createGame(ctx) {
  const henParams = new URLSearchParams(location.search);
  const henPeckTrial = henParams.get('henRig') === '1' && henParams.get('henPeck') === '1';
  const entryStoneSample = new URLSearchParams(location.search).get('entryStone') === '1';
  const doorTrimTrial = new URLSearchParams(location.search).get('doorTrimTrial') === '1';
  const { THREE, scene, renderer, input, ui, vars } = ctx;
  // Game controls and projections use the renderer's logical viewport.
  let viewportWidth = window.innerWidth, viewportHeight = window.innerHeight;
  let S = defaultState();
  const HOUSEHOLD_PANEL = 'nearby-household';
  const householdEnabled = new URLSearchParams(location.search).get('household') !== '0';
  const homeActions = new Map(), homeVisualState = new Map();
  let curtainView = null, lastHomeAction = null, homeActionSeq = 0;
  const backroads=createBackroadNetwork();
  const backroadWhere=() => S.location==='backroads' ? backroads.position(S.backroad,S.player) : null;
  const travelLocked=()=>!!(bikeTransition || helpingSluice || player.goal?.bikeMount || cast || isLanternPanel());
  const worldMap=createWorldMap({ getState:()=>S, onTravel:(path,action)=>guide.start(path,action), onStop:()=>guide.cancel(), getPosition:()=>{
    const {location,player:p,walkLink}=S;
    const info={location,shopEnabled,homeRoadReturn:S.homeRoadReturn,riding:S.bike.riding,
      wait:travelLocked(),destination:guide.target};
    if(location==='backroads')return {...info,...backroadWhere()};
    const frame=location==='field'?fieldFrame(p.x):null;
    const atGardenGate=location==='yard'&&Math.abs(p.x-GARDEN_MOUTH.x)<.92&&Math.abs(p.z-GARDEN_MOUTH.z)<1.35;
    const spot=location==='yard'&&zoneOf(p.x,p.z)==null&&Math.hypot(p.x-FIELD_GATE.x,p.z-FIELD_GATE.z)<.95?'04'
      :atGardenGate?'02':location==='market'&&canUseShop()?'07a':null;
    const branch=walkLink?WALK_LINKS[walkLink.id]:null;
    const trail=branch?.edge;
    const progress=branch?walkLink.meters/branch.length*(branch.to==='backroads'?.54:1):null;
    return {...info,frame,x:p.x,z:p.z,spot,trail,progress,zone:location==='yard'?zoneOf(p.x,p.z):null,
      label:branch?'通'+branch.title+'的小路':location==='field'?fieldLabel(p.x):atGardenGate?'菜畦小门':undefined};
  }});
  const inventoryView=createInventoryView(()=>S,
    ()=>root.querySelector('.bgs-hud [aria-label="行囊"]')?.focus({preventScroll:true}),()=>supperBook.open('box'));
  function saveMealView(){
    keepView(S.supper.notes,()=>{
      renderer.render(scene,displayedCamera());
      return renderer.domElement;
    });
  }
  const supperBook=createSupperBook({
    state:()=>S,spots:TRAIL_SPOTS,position:worldMap.current,locked:travelLocked,
    maxEnergy:()=>vars.get('energy_max',100),
    choose(recipe){
      S.supper.choice=recipe;
      if(!saveFrozen) saver.flush('choose-supper');
      if(panelId==='stove') {recipeTab='all';refreshPanel();}
      updateTop();report();
    },
    go(id,action){
      if(action===MARKET.spot.id) marketTab='buy';
      if(!worldMap.travelTo(id,action)) message('先忙完手上的事，再打开饭单。','info');
    },
    eat(box){
      if(!canHandleMeal() || travelLocked())return false;
      const result=eatPacked(S,box,worldMap.current(),vars.get('energy_max',100));
      if(!result)return false;
      guide.cancel();
      saveMealView();
      const dish=MEAL_TIERS[box.output].name;
      message('在'+SHORT[result.note.place]+'吃了'+dish+(result.gain>0?'，'+mealGainText(result.gain):'')+'。','ok');
      if (mealReceipt?.packed) mealReceipt=null;
      saveMealAction('eat-outside');
      renderButtons();
      return true;
    },
  });
  const reading=()=>worldMap.isOpen() || inventoryView.isOpen() || supperBook.isOpen();
  function openSupper(){
    if(!started||ctx.mode!=='playing'||buildMode||sodaMotion?.active||reading()||isLanternPanel())return;
    closeTelevision();
    supperBook.open();
  }
  function openInventory(){
    if(!started||ctx.mode!=='playing'||buildMode||sodaMotion?.active||reading()||isLanternPanel())return;
    closeTelevision();
    inventoryView.open();
  }
  function openWorldMap(notices=false){
    if(!started||ctx.mode!=='playing'||buildMode||sodaMotion?.active||reading()||isLanternPanel())return;
    closeTelevision();
    worldMap.open(notices===true);
  }
  window.addEventListener('keydown',e=>{
    if(!['KeyM','KeyI','KeyB'].includes(e.code)||e.repeat||e.metaKey||e.ctrlKey||e.altKey||reading())return;
    if(e.target?.closest?.('input,textarea,[contenteditable=true]'))return;
    if(started&&ctx.mode==='playing'&&!buildMode){
      e.preventDefault();
      if(e.code==='KeyM')openWorldMap();else if(e.code==='KeyB')openSupper();else openInventory();
    }
  },true);
  const shopEnabled = new URLSearchParams(location.search).get('shop071') !== '0';
  let pendingShopQuote = null;
  const sodaMotion = shopEnabled && new URLSearchParams(location.search).get('sodaMotion') !== '0'
    ? createSodaMotion({
      onCap: () => sfx.play('sodaCap', { eventKey: `soda-cap:${S.sodaShop.bottle?.id}` }),
      onClose: reason => {
        if (reason === 'hidden' || ctx.mode !== 'playing' || panelId !== SHOP.id) return;
        message("拿到一瓶橘子汽水。", 'ok', [['sodaFull',1]]);
        (panel.querySelector('.bs-btn.on') || panel.querySelector('button'))?.focus({ preventScroll: true });
      },
    }) : null;
  const canPlaySodaMotion = () => S.gender === 'boy';
  let fieldGoal = null, fieldGoingHome = false, fieldGoingMarket = false, fieldLookingOnArrival = false;
  let fieldDayFrame = null, fieldReturning = false;
  let fieldActivity = null, aimingAtCreek = false;
  let branchGoal=null, queuedWalkLink=null, linkedReturnHome=false, queuedMainRoad=null;
  let helpingSluice = null, seenSluicePresence = false;
  const SLUICE_HELP_SECONDS = 4.8;
  let ridgeLooking = false, ridgeReturning = false;
  let lanternPreview=null, lanternChanging=false, lanternCue=null, lanternDrag=null, lanternNote='';
  let hangerPreview=false, eaveAnchors=[], eaveRender=null;
  const isLanternPanel=()=>panelId===FISH_TABLE.id||panelId===EAVE_LAMP;
  const atLanternArea=()=>S.location==='backroads'&&S.backroad==='village'
    &&backroadWhere()?.spot==='08';
  let gallerySitting=false, gallerySince=0;
  const atGallery=()=>S.location==='backroads'&&S.backroad==='village'&&backroadWhere()?.spot==='09';
  function backroadSurface(x,z){
    const y=backroadY(S.backroad,x,z);
    return S.backroad==='village'?galleryFloorY(x,z,y):y;
  }
  const fieldFacing = new THREE.Vector3(), fieldRight = new THREE.Vector3(), fieldViewDir = new THREE.Vector3();
  const visitorSeed = Number(ctx.params.visitSeed ?? ctx.rng.seed);
  S.visitors = newAnimalVisits(S.gameTime, visitorSeed);
  let rabbitRun = null, rabbitSavePending = false;
  let rabbitLastStatus = 'waiting';
  let started = false;
  let freshRequested = false;
  let fishingRearmAt = 0;
  let mealSelection = null, mealReceipt = null, panStroke = null;
  let recipeTab = 'all';
  let cast = null; // 亲自看漂只在岸边当前操作中；架竿进度另存进游戏存档。
  let marketQuote = null, marketTab = 'sell', marketWaitAt = null;
  let stoolStaged = false;
  let dogArea = null, dogTarget = null, dogPath = [], dogTravel = 0;
  let dogPose = 'resting', dogWasAlert = false, dogPlanKey = '';

  // ---------------- 相机（可替换配置 CAMERA） ----------------
  const pitch = THREE.MathUtils.degToRad(CAMERA.pitchDeg);
  const yaw = THREE.MathUtils.degToRad(CAMERA.yawDeg);
  const viewDir = new THREE.Vector3(Math.cos(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)).normalize();
  const camFwdH = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw));
  const camRightH = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
  let cam;
  // 正交视高（米）：默认取 CAMERA.viewHeightMeters（10 m），"取景"按钮/网址参数可换，不动俯角与方位
  let viewH = CAMERA.viewHeightMeters;
  const makeCamera = () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (CAMERA.projection === 'perspective') {
      cam = new THREE.PerspectiveCamera(CAMERA.fovDeg, w / h, 0.5, 200);
    } else {
      const vh = viewH;
      cam = new THREE.OrthographicCamera((-vh / 2) * (w / h), (vh / 2) * (w / h), vh / 2, -vh / 2, 0.5, 200);
    }
  };
  makeCamera();
  const lookoutCamera = new THREE.PerspectiveCamera(LOOKOUT_CAMERA.fov, window.innerWidth / window.innerHeight, .5, 260);
  lookoutCamera.position.set(...LOOKOUT_CAMERA.eye);
  lookoutCamera.lookAt(...LOOKOUT_CAMERA.target);
  lookoutCamera.updateMatrixWorld();
  const galleryCamera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,.045,165);
  const displayedCamera = () => ridgeLooking ? lookoutCamera : gallerySitting ? galleryCamera : cam;
  const camTarget = new THREE.Vector3(1, 0, 2);
  const pan = new THREE.Vector3();
  function updateNightScene(force=false) {
    const night=S.timeOfDay==='night', field=S.location==='field';
    const inYard = S.location==='yard' && !buildMode && (exteriorMode || !roomAt(S.world.house,S.player.x,S.player.z));
    const restore = !inYard && yardLight.apply(null, TOD[S.timeOfDay], force);
    nightLighting.apply({time:S.timeOfDay,location:S.location,
      frame:night&&field?fieldFrame(S.player.x):null,
      nearRoom:night&&S.location==='yard'&&!!roomAt(S.world.house,S.player.x,S.player.z),
      looking:ridgeLooking},force || restore);
    if (inYard) yardLight.apply(S.timeOfDay, TOD[S.timeOfDay], force);
  }
  function routeView(eye,focus,span,key) {
    if (key!==fieldDayFrame || viewH!==span) {
      fieldDayFrame=key;viewH=span;applyOrtho();
    }
    cam.position.set(...eye);
    cam.lookAt(...focus);
    cam.updateMatrixWorld();
    cam.getWorldDirection(fieldViewDir);
    fieldFacing.copy(fieldViewDir);
    fieldFacing.y=0;fieldFacing.normalize();
    fieldRight.set(-fieldFacing.z,0,fieldFacing.x);
  }
  const placeCamera = () => {
    updateNightScene();
    if (started && frameName === 'farmCompost') {
      // 把人和堆肥框摆在纸面外的空处，右边留给手上的操作。
      const portrait = innerWidth < innerHeight;
      const span = portrait ? Math.max(3.6, 2.85 * innerHeight / innerWidth) : 3.10;
      const x = (S.player.x + COMPOST_SITE.x) / 2;
      const z = (S.player.z + COMPOST_SITE.z) / 2;
      routeView([x + 2.45, 6.3, z + .35], [x, .44, z], span, 'farm-compost');
      if (portrait) cam.translateY(-span * .075);
      else cam.translateX(span * Math.min(.24 * innerWidth / innerHeight, .42));
      cam.updateMatrixWorld();
      return;
    }
    if(started&&frameName==='farmSweep'){
      const portrait=innerWidth<innerHeight,x=SWEEP_SITE.x+.15,z=SWEEP_SITE.z;
      const span=portrait?Math.max(3.2,3.45*innerHeight/innerWidth):3.4;
      routeView([x-.6,6.2,z-1.4],[x,.02,z],span,'farm-sweep');
      if (portrait) {
        cam.translateX(.15);
        cam.translateY(-span * .12);
      } else cam.translateX(span * innerWidth / innerHeight * .12);
      cam.updateMatrixWorld();return;
    }
    if(started&&isLanternPanel()){
      const hook=panelId===EAVE_LAMP?lanternHangerAnchor():null;
      const table=panelId===FISH_TABLE.id;
      if(table||hook){
        const [x,y,z]=table?backroadScene.lantern.focus:[hook.x,hook.y-.21,hook.z];
        const eye=table?[x+1.19,y+2.25,z+2.99]:[x+.86,y+.97,z-2.8];
        routeView(eye,[x,y,z],table?1.16:1.47,table?'lantern-table':'lantern-eave');
        // 窄屏上给低案和挂点留出画面，右侧只放手上这一步。
        if(innerWidth>innerHeight)cam.translateX(viewH*innerWidth/innerHeight*.168);
        else cam.translateY(-viewH*.17);
        cam.updateMatrixWorld();
        return;
      }
    }
    if(started&&gallerySitting){
      const ratio=innerWidth/innerHeight;
      const fov=ratio<1.0?57:46;
      if(galleryCamera.aspect!==ratio||galleryCamera.fov!==fov){
        galleryCamera.aspect=ratio;galleryCamera.fov=fov;galleryCamera.updateProjectionMatrix();
      }
      const elapsed=performance.now()-gallerySince;
      const phase=lessMotion.matches?1:THREE.MathUtils.smoothstep(elapsed,0,430);
      const y=GALLERY.eye[1]+.214*(1-phase);
      galleryCamera.position.set(GALLERY.eye[0]-.18*(1-phase),y,GALLERY.eye[2]);
      galleryCamera.lookAt(...GALLERY.target);
      galleryCamera.updateMatrixWorld();
      return;
    }
    if(started&&S.location==='backroads'){
      const x=camTarget.x,z=camTarget.z,y=backroadY(S.backroad,x,z);
      const view=S.backroad==='village'?[7.9,6.15,8.4,6.7]
        :S.backroad==='farms'?[7.6,5.9,8.5,7.4]:[6.5,6.5,7.2,6.25];
      const look=S.backroad==='farms'?Math.min(1,Math.max(0,(-x-15.2)/1.6)):0;
      // 石肩看得到隔着两道稻田的塔，回来仍沿可见的土埂走。
      const focus=[x-3.4*look,y+.36,z-1.8*look];
      routeView([focus[0]+view[0],y+view[1]-.7*look,focus[2]+view[2]],focus,view[3]+2.2*look,S.backroad);
      return;
    }
    if (started && S.location === 'field') {
      const looking = panelId === FIELD_SLUICE.id;
      const helpingView = looking && (helpingSluice || isZhouAtSluice() || S.fieldPlay.sluiceSecured);
      const activityView = isNightWalkPanel(panelId) ? nightWalk.view() : null;
      const branchView = S.walkLink ? branchCamera() : null;
      const { eye, focus, span } = looking ? (helpingView ? SLUICE_HELP_VIEW : SLUICE_VIEW) : activityView ?? branchView ?? fieldCamera(S.player.x);
      const key = looking ? FIELD_SLUICE.id : S.walkLink?.id ?? fieldFrame(S.player.x);
      // 进林后不让田口的远山挡住脚下；到望田坡再打开这一侧的视野。
      fieldRoute.showFarHills(S.player.x < FIELD_FALLEN_CUT);
      fieldRoute.setRidgeNightFill(S.timeOfDay==='night' && S.player.x>FIELD_CLEARING_X);
      nightDescent.visible = S.timeOfDay === 'night' && key === 'descent';
      fieldRoute.setVistaView(key, scene.background);
      fieldRoute.setNightFrame(key);
      // 窄横屏让巷两侧的土口露出操作栏，视线方向仍和原巷一致。
      const alleyRoom=key==='alley'&&innerHeight<=460 ? Math.max(0,Math.min(1,(S.player.x+5.3)/2.1)) : 0;
      if(alleyRoom){
        const shift=([x,y,z])=>[x+.84*alleyRoom,y,z+.98*alleyRoom];
        routeView(shift(eye),shift(focus),span+.6*alleyRoom,key);
      } else if (looking) {
        const portrait=innerWidth<innerHeight;
        const dx=eye[0]-focus[0],dz=eye[2]-focus[2],d=Math.hypot(dx,dz)||1;
        // 正面看清木板、双手和两人的落脚；手机的对白放在画面之外的一侧。
        const across=portrait?.17:Math.max(.19,.64-(innerWidth/innerHeight-1.40)*.45);
        const lift=portrait?-.24:.105;
        const shift=([x,y,z])=>[x-dz/d*across,y+lift,z+dx/d*across];
        const framing=portrait?Math.max(span,2.18*innerHeight/innerWidth):Math.max(2.61,span);
        routeView(shift(eye),shift(focus),framing,key);
      } else routeView(eye,focus,span,key);
      return;
    }
    fieldDayFrame=null;
    const t = camTarget.clone().add(pan);
    if (started && S.location === 'yard' && frameName === 'yard' && camMode === 'follow' && houseOutside()) {
      // 院中先看整栋屋子，人物仍在镜头里；走到檐下后由原来的区域机位接管。
      const [x0,z0,x1,z1] = S.world.house.footprint;
      const x = (x0+x1)/2, z = (z0+z1)/2;
      const near = (1 - THREE.MathUtils.smoothstep(Math.hypot(S.player.x-x,S.player.z-z),8,20))
        * THREE.MathUtils.smoothstep(S.player.z,-4.2,-2.8);
      let houseWeight = .6 * near;
      // 竖屏从菜畦拉远时，房子和人物横向相隔很远，给人物留出走动的余地。
      if (yardDefaultZoom && cam.isOrthographicCamera && S.player.x < x0 && innerWidth < innerHeight) {
        const across = Math.abs((x - S.player.x) * Math.sin(yaw) - (z - S.player.z) * Math.cos(yaw));
        const safeOffset = (cam.right - cam.left) * .28;
        if (across > 0) houseWeight = Math.min(houseWeight, safeOffset / across);
      }
      t.x = THREE.MathUtils.lerp(t.x,x,houseWeight);
      t.z = THREE.MathUtils.lerp(t.z,z,houseWeight);
      // 拉近时抬高取景中心，给马头墙和屋脊留边。
      if (yardDefaultZoom) t.y += (14 - viewH) * .74 * near;
    }
    const lane = WALK_LINKS[S.location];
    // 镜头给溪岸和晒场的来路留出一截，能直接点同一条路折返。
    if(started&&lane&&!buildMode){
      const p=S.player, gap=Math.hypot(p.x-lane.entry.x,p.z-lane.entry.z);
      const near=1-THREE.MathUtils.smoothstep(gap,.9,3.1);
      t.x=THREE.MathUtils.lerp(t.x,(p.x+lane.exit.x)*.5,near*.89);
      t.z=THREE.MathUtils.lerp(t.z,(p.z+lane.exit.z)*.5,near*.89);
    }
    // 白天和晚上沿干路靠近后屋时，都把取景转到瓦檐外侧。
    if(started && S.location==='yard' && frameName==='yard' && camMode==='follow' && !buildMode){
      if(yardDefaultZoom){
        const span=THREE.MathUtils.lerp(8.5,yardViewHeight(viewportWidth,viewportHeight),THREE.MathUtils.smoothstep(S.player.z,-5.2,-3.7));
        if(Math.abs(viewH-span)>.03){viewH=span;applyOrtho();}
      }
      const roadView=1-THREE.MathUtils.smoothstep(S.player.z,-5.7,-4.2);
      t.x=THREE.MathUtils.lerp(t.x,S.player.x,roadView);
      t.z=THREE.MathUtils.lerp(t.z,S.player.z-.82,roadView);
    }
    const rearView = started && S.location === 'yard' &&
      frameName === 'yard' && camMode === 'follow' && !buildMode
      ? THREE.MathUtils.smoothstep(S.player.z, 2.3, 8.4)
        * (1 - THREE.MathUtils.smoothstep(Math.abs(S.player.x - RIDGE_YARD_MOUTH.x), .65, 1.75))
      : 0;
    if (rearView > 0) {
      const rearPitch = Math.max(pitch,THREE.MathUtils.degToRad(45));
      const angle = THREE.MathUtils.lerp(pitch,rearPitch,rearView);
      const heading = THREE.MathUtils.lerp(yaw,THREE.MathUtils.degToRad(98),rearView);
      camFwdH.set(Math.cos(heading),0,Math.sin(heading));
      camRightH.set(-camFwdH.z,0,camFwdH.x);
      cam.position.copy(t).addScaledVector(camFwdH,-CAMERA.distance*Math.cos(angle));
      cam.position.y += CAMERA.distance*Math.sin(angle);
    } else {
      camFwdH.set(Math.cos(yaw),0,Math.sin(yaw));
      camRightH.set(-camFwdH.z,0,camFwdH.x);
      cam.position.copy(t).addScaledVector(viewDir, -CAMERA.distance);
    }
    cam.lookAt(t);
    cam.updateMatrixWorld();
  };

  // ---------------- 灯光与天空 ----------------
  const hemi = new THREE.HemisphereLight('#dfefff', '#6a5a40', 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2);
  sun.position.set(-6, 14, 4);
  sun.castShadow = ctx.quality.shadows;
  sun.shadow.mapSize.setScalar(ctx.quality.shadowMapSize || 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 40 });
  scene.add(sun);
  scene.background = new THREE.Color('#bfe0ef');
  scene.fog = new THREE.Fog('#bfe0ef', 40, 120);
  const nightLighting=createNightLighting({scene,hemi,sun});

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });

  const outdoorKit = makeOutdoorKit(THREE);
  function cacheStaticTransforms(root) {
    root.traverse(object => {
      object.updateMatrix();
      object.matrixAutoUpdate = false;
    });
  }

  // ---------------- 静态场景：地点 A ----------------
  const yardStatic = new THREE.Group();
  const farmScene = makeFarmChoreScene(THREE);
  yardStatic.add(farmScene.group);
  const yardDyn = new THREE.Group();
  const fireflies = makeYardFireflies(THREE);
  const yardBirds = makeYardBirds(THREE);
  yardStatic.add(fireflies.points, yardBirds.group);
  const rabbitScene = makeRabbitVisitor(THREE);
  yardStatic.add(rabbitScene.group);
  const indoorLight = makeRoomLight(THREE);
  yardStatic.add(indoorLight.group);
  const poultryGroup = new THREE.Group();
  const gardenScene = makeCropScene(THREE);
  const gardenToolsScene = makeGardenToolScene(THREE);
  yardStatic.add(gardenToolsScene.group);
  let poultry = null;
  let poultryState = 'loading';
  let henFigure = null, eggFigure = null, chickFigure = null;
  let henPause = 0.8;
  let henMotion = { distanceM: 0, dx: 0, dz: 0 };
  let henFeedRemaining = 0, henFeedQuiet = 0;
  let henNight = newHenNight();
  let henAttention = newHenAttention();
  let henEaveRun = null, henEaveReason = 'idle', henEaveCueCount = 0, henEaveSoundCount = 0;
  let henEaveDoor = null, henEaveWorldVersion = -1;
  let chickStepDt = 0;
  const nest = makeYardNest(THREE);
  nest.position.set(NEST.x, 0, NEST.z);
  nest.userData.pickId = NEST.id;
  const grain = new THREE.Group();
  const grainGeo = new THREE.IcosahedronGeometry(.019, 0);
  const grainMat = mat('#efd394');
  for (const [dx, dz] of henPeckTrial ? FEED_GRAIN_OFFSETS : [[-.08, -.04], [.04, -.08], [.07, .035], [-.025, .08], [0, 0]]) {
    const seed = new THREE.Mesh(grainGeo, grainMat);
    seed.position.set(FEED_SPOT.x + dx, .018, FEED_SPOT.z + dz);
    seed.scale.set(1.35, .49, .8);
    grain.add(seed);
  }
  poultryGroup.add(nest, grain);
  const roomLabels = new THREE.Group();   // 只在总览或标尺下显示，避免日常机位里盖住画面
  const streamGroup = new THREE.Group();
  const marketGroup = new THREE.Group();
  scene.add(yardStatic, yardDyn, streamGroup, marketGroup, roomLabels);
  yardStatic.add(poultryGroup);
  yardStatic.add(gardenScene.group);
  const playerFlags = new URLSearchParams(location.search);
  const dogPetTrial = playerFlags.get('dogPetTrial') !== '0';
  const dogScene = makeDogScene(THREE, { petTrial:dogPetTrial });
  const petVisual = dogPetTrial ? makeBoyDogPet(THREE) : null;
  let petRun = null, petStance = null, petHiddenSprite = null;
  if (petVisual) yardStatic.add(petVisual.mesh);
  const dogRoamEnabled = playerFlags.get('dogRoam') !== '0';
  const liveCat = playerFlags.get('catAppearance') !== 'legacy';
  const roadCoverEnabled = playerFlags.get('roadCover') !== '0';
  const roadCoverStatus = {};
  const decorateRoad = (place, parent, groundMesh) => {
    if (roadCoverEnabled) roadCoverStatus[place] = applyRoadsideCover(outdoorKit, parent, place, groundMesh);
  };
  let dogOuting=null, dogLastBark=null, dogSoundCursor=null, dogBarkImageAt=-Infinity, dogCompletedOuting=null;
  if(dogRoamEnabled) scene.add(dogScene.group);
  else yardStatic.add(dogScene.group);

  const W0 = S.world.bounds;
  const huizhouVillagePreview = huizhouPreviewEnabled();
  const yardBackdrop = huizhouVillagePreview ? 46 : 30;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W0.x1 - W0.x0 + yardBackdrop, W0.z1 - W0.z0 + yardBackdrop), mat(RURAL.grass));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((W0.x0 + W0.x1) / 2, 0, (W0.z0 + W0.z1) / 2);
  ground.receiveShadow = true;
  const yardLandscape = makeYardLandscape(outdoorKit, { huizhou: huizhouVillagePreview });
  // 院角俯视时只收起视线前的树冠和鸡舍瓦顶，退出还原各自原来的可见性。
  const cornerLayers = [
    nest.getObjectByName('sloping-tile-roof'),
    ...yardLandscape.children.filter(layer =>
      layer.userData.treeArt?.roots.some(site => site.x>8 && site.z<-5)
      || layer.name==='field-tree-crown'
    ),
  ].filter(Boolean);
  const cornerVisibility = new Map();
  function showCompostCorner(active) {
    if (active) {
      for (const layer of cornerLayers) {
        if (!cornerVisibility.has(layer)) cornerVisibility.set(layer,layer.visible);
        layer.visible=false;
      }
    } else {
      for (const [layer,visible] of cornerVisibility) layer.visible=visible;
      cornerVisibility.clear();
    }
  }
  const paintedLane = yardLandscape.getObjectByName('village-lane-beyond-yard');
  if(paintedLane)paintedLane.visible=false;
  decorateRoad('yard', yardLandscape, ground);
  cacheStaticTransforms(yardLandscape);
  const yardLight = createYardLight(THREE, yardStatic, ground, sun, hemi);
  yardStatic.add(ground, yardLandscape);
  const backPath = outdoorKit.painter(yardStatic,'老屋后踩出来的路');
  backPath.trail([[9.875,-2.125],[9.84,2.1],[9.86,7.8],[9.875,10.75],[9.875,11.65]],.48,'#b9a685',.014,.83);
  backPath.trail([[9.875,8.05],[9.875,10.75],[9.875,11.65]],.25,'#c8b497',.015,.62);
  backPath.finish();
  outdoorKit.batch(yardStatic,'屋后坡口青石',outdoorKit.stone,[
    [9.08,.076,10.74,.24,.10,.23,-.24,'#8d9787'],
    [9.16,.057,11.05,.18,.075,.17,.16,'#a6a08b'],
    [10.58,.079,10.82,.26,.105,.21,.11,'#8d9787'],
    [10.72,.048,11.12,.15,.063,.16,-.12,'#9a9e89'],
  ]);
  makeRearYard(outdoorKit, yardStatic, W0);

  // 文字标签：小屏时按每米像素数放大，保证屏上至少约 14 px 高
  const labelSprites = new Set();
  let labelK = 1;
  const computeLabelK = () => {
    const pxPerM = window.innerHeight / CAMERA.viewHeightMeters;
    labelK = Math.min(2.2, Math.max(1, 60 / pxPerM));
  };
  computeLabelK();
  const applyLabelScale = (sp) => { if (sp.userData.baseScale) sp.scale.copy(sp.userData.baseScale).multiplyScalar(labelK); };
  const textSprite = (text, { color = '#2b2118', bg = 'rgba(255,248,230,0.92)', scale = 0.32, font = 44 } = {}) => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    g.font = `bold ${font}px sans-serif`;
    const w = Math.ceil(g.measureText(text).width) + 28;
    c.width = w; c.height = font + 22;
    g.font = `bold ${font}px sans-serif`;
    g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 12); g.fill();
    g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(text, w / 2, c.height / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false }));
    sp.scale.set((c.width / c.height) * scale, scale, 1);
    sp.userData.baseScale = sp.scale.clone();
    sp.renderOrder = 5;
    labelSprites.add(sp);
    applyLabelScale(sp);
    return sp;
  };

  // 篱笆
  const fenceParts = [];
  for (const [x0, z0, x1, z1] of gardenFences(S.world.fences)) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    const angle = -Math.atan2(z1 - z0, x1 - x0);
    fenceParts.push([x, .7, z, len, .08, .06, angle, '#9a7a52']);
    // 院门右侧下横档空出一小截，由补篱笆的实际状态显示。
    if(z0===-5 && z1===-5 && x0<=6.25 && x1>=7.55){
      for(const [a,b]of [[x0,6.25],[7.55,x1]]){
        fenceParts.push([(a+b)/2, .35, z, b-a, .08, .06, angle, '#9a7a52']);
      }
    } else fenceParts.push([x, .35, z, len, .08, .06, angle, '#9a7a52']);
    for (let k = 0; k <= Math.round(len); k++) {
      const t = k / Math.round(len);
      fenceParts.push([x0+(x1-x0)*t, .45, z0+(z1-z0)*t, .1, .9, .1, 0, '#9a7a52']);
    }
  }
  outdoorKit.batch(yardStatic, '院边篱笆', outdoorKit.box, fenceParts, { material: mat('#ffffff') }).receiveShadow = false;

  // 路牌（交互物）
  const pickables = []; // {obj, id}
  for (const [chore,obj] of Object.entries(farmScene.targets)) {
    const id='farm:'+chore;
    obj.userData.pickId=id;
    pickables.push({obj,id,loc:'yard',canPick:()=>!buildMode && !exteriorMode && !bikeBusy()
      && !S.farmChores[chore].done && !(chore==='sweep' && S.farmChores.sweep.carrying)});
  }
  pickables.push({ obj: rabbitScene.pickTarget, id: VISITOR_ID, loc: 'yard',
    canPick: () => rabbitScene.group.visible && !!rabbitRun && rabbitRun.phase === 'watching' && playerOutsideForRabbit() && !buildMode && !exteriorMode });
  pickables.push({ obj: dogScene.pickTarget, id: DOG_ID, loc: 'yard', canPick: () => !buildMode && !exteriorMode && dogScene.group.visible && dogScene.pickTarget.visible });
  pickables.push({ obj: nest, id: NEST.id, loc: 'yard', canPick: () => !buildMode });
  pickables.push({ obj:gardenToolsScene.pickTarget, id:TOOL_RACK.id, loc:'yard', canPick:()=>!buildMode&&!exteriorMode });
  for (const bed of GARDEN_BEDS) {
    pickables.push({ obj: gardenScene.beds.get(bed.id), id: bed.id, loc: 'yard', canPick: () => !buildMode });
  }
  const outlines = []; // 夜里提亮的描边
  const makeOutline = (w, h, d, y = h / 2) => {
    const line = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.06, h + 0.06, d + 0.06)),
      new THREE.LineBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.35, toneMapped: false, fog: false }),
    );
    line.position.y = y;
    outlines.push(line);
    return line;
  };
  const makeSign = (s, text, { outlined = true, boardYaw = -Math.PI / 4 } = {}) => {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), mat('#7a5a3a'));
    post.position.y = 0.7;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.06), mat('#d9b77a'));
    board.position.y = 1.25;
    board.rotation.y = boardYaw;
    g.add(post, board);
    if (outlined) g.add(makeOutline(0.9, 1.45, 0.4));
    const label = textSprite(text, { scale: 0.34 });
    label.name = 'sign-caption';
    label.position.y = 1.85;
    g.add(label);
    g.position.set(s.x, 0, s.z);
    g.userData.pickId = s.id;
    return g;
  };
  const yardSigns = [];
  function addYardSign(site, text, scale) {
    const sign = makeYardSign(THREE, site, text, scale);
    yardStatic.add(sign);
    yardSigns.push(sign);
    pickables.push({ obj:sign, id:site.id, loc:'yard', canPick:()=>sign.visible && !buildMode });
    return sign;
  }
  for (const road of Object.values(HOME_ROADS)) {
    const site = road.id==='market' ? {...road.sign,x:road.sign.x+.35} : road.sign;
    addYardSign(site, road.label);
  }
  const signA = addYardSign(S.world.sign, '溪边', .88);

  // ---------------- 地点 B：溪边 ----------------
  const fishingScene = makeFishingScene(THREE, FISHING_SPOT);
  const waterWindGuest = makeWaterWindGuest(THREE);
  streamGroup.add(waterWindGuest.group);
  const signB = makeSign(STREAM.sign, '← 老墙巷');
  let signBCaption = signB.getObjectByName('sign-caption');
  {
    const b = STREAM.bounds;
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0 + 24, b.z1 - b.z0 + 24), mat(RURAL.grass));
    g2.rotation.x = -Math.PI / 2;
    g2.position.set(0, 0, 0);
    g2.receiveShadow = true;
    const creekLandscape = makeCreekLandscape(outdoorKit);
    decorateRoad('stream', creekLandscape, g2);
    streamGroup.add(g2, creekLandscape, signB, fishingScene.group);
    pickables.push({ obj: signB, id: STREAM.sign.id, loc: 'stream' });
    pickables.push({ obj: fishingScene.pickTarget, id: FISHING_SPOT.id, loc: 'stream' });
  }

  const marketScene = makeMarketScene(THREE, MARKET.spot, outdoorKit);
  const shopScene = shopEnabled ? makeShopScene(THREE, outdoorKit) : null;
  if(shopScene) marketGroup.add(shopScene.group);
  const marketSign = makeSign(MARKET.sign, '← 老墙巷', { outlined: false, boardYaw: Math.PI / 4 });
  let marketSignCaption = marketSign.getObjectByName('sign-caption');
  marketGroup.visible = false;
  marketGroup.add(marketScene.group, marketSign);
  pickables.push({ obj: marketScene.pickTarget, id: MARKET.spot.id, loc: 'market' });
  if(shopScene) pickables.push({ obj:shopScene.pick, id:SHOP.id, loc:'market' });
  pickables.push({ obj: marketSign, id: MARKET.sign.id, loc: 'market' });

  const mountainScene = makeMountainTrail(outdoorKit);
  const trailForage = makeMountainForage(outdoorKit);
  const harvestTaken = id => S.trailHarvest[id] === Math.floor(S.gameTime / 1440);
  mountainScene.group.add(trailForage.group);
  for (const obj of trailForage.pickTargets) {
    const id = obj.userData.pickId;
    pickables.push({ obj, id, loc:'mountain', canPick:() => !harvestTaken(id) });
  }
  decorateRoad('market', marketScene.group);
  decorateRoad('mountain', mountainScene.group);
  const mountainHome = makeSign(MOUNTAIN.home, '回小屋 →', { outlined: false });
  mountainHome.position.y=mountainGroundY(MOUNTAIN.home.x,MOUNTAIN.home.z);
  mountainScene.group.add(mountainHome);
  makeRearMountainLandmark(outdoorKit, mountainScene.group);
  mountainScene.group.visible = false;
  scene.add(mountainScene.group);
  const fieldVillageWorld = S.world;
  let fieldRoute;
  const fieldExtras = new THREE.Group();
  function updateMatricesWhenVisible(group) {
    const update = group.updateMatrixWorld;
    group.updateMatrixWorld = function (force) {
      if (this.visible) update.call(this, force);
    };
  }
  function prepareFieldScene() {
    if (!fieldRoute) {
      fieldRoute = createFieldRoute(THREE, { world: fieldVillageWorld, huizhou: huizhouVillagePreview,
        onSpur: onFieldSpur, farmSpurs: paddySpurs(), outdoorKit, market: marketScene.group, marketLink: WALK_LINKS.market });
      fieldRoute.group.visible = false;
      fieldRoute.group.add(worldWalk.group, fieldExtras);
      scene.add(fieldRoute.group);
      fieldRoute.group.updateMatrixWorld(true);
      updateMatricesWhenVisible(fieldRoute.group);
    }
    return fieldRoute;
  }
  const worldWalk = makeWorldWalkLinks(THREE,outdoorKit);
  for(const p of worldWalk.pickables)pickables.push({...p,loc:'field',
    canPick:()=> S.walkLink ? S.walkLink.id===p.link : fieldLinksAt(S.player.x).some(l=>l.id===p.link)});
  const fishLanternKit=makeFishLanternKit(THREE,outdoorKit);
  let backroadScene;
  function prepareBackroadScene(region) {
    if (!backroadScene) {
      backroadScene = makeBackroadScenery(THREE, outdoorKit, backroads, fishLanternKit, { deferRegions: true });
      backroadScene.root.visible = false;
      scene.add(backroadScene.root);
      updateMatricesWhenVisible(backroadScene.root);
    }
    const offset = backroadScene.pickables.length;
    const group = backroadScene.prepareRegion(region);
    if (group) {
      group.updateMatrixWorld(true);
      updateMatricesWhenVisible(group);
      for (const p of backroadScene.pickables.slice(offset)) {
        pickables.push({ ...p, loc: 'backroads', canPick: () => S.backroad === p.region });
      }
      if (region === 'village') {
        pickables.push({ obj: backroadScene.lantern.bench, id: FISH_TABLE.id, loc: 'backroads', canPick: atLanternArea },
          { obj: backroadScene.gallery.bench, id: GALLERY.id, loc: 'backroads', canPick: atGallery });
      }
    }
    return backroadScene;
  }
  function backroadBankDiagnostics() {
    for (const region of Object.keys(backroads.regions)) prepareBackroadScene(region);
    return backroadScene.describeBank();
  }
  const fishHanger=fishLanternKit.makeHanger(yardStatic);
  pickables.push({obj:fishHanger.hit,id:EAVE_LAMP,loc:'yard',
    canPick:()=>!buildMode&&S.fishLantern.phase==='claimed'&&!!lanternHangerAnchor()});
  for(const p of Object.values(BACKROAD_PORTS)){
    const source=p.source;
    if(source.location==='field')continue;
    const group=source.location==='market'?marketGroup:streamGroup;
    const id='road-gate:'+p.id;
    const obj=approachMark(THREE,outdoorKit,group,source.approach,id,BACKROAD_PLACES[p.to].name);
    pickables.push({id,obj,loc:source.location});
  }
  const gardenLaneSign=approachMark(THREE,outdoorKit,yardStatic,[...GARDEN_LANE.approach].reverse(),'garden-lane','老墙巷');
  pickables.push({obj:gardenLaneSign,id:'garden-lane',loc:'yard'});
  pickables.push({obj:worldWalk.destination(streamGroup,WALK_LINKS.stream),id:'walk-alley',loc:'stream'});
  pickables.push({obj:worldWalk.destination(marketGroup,WALK_LINKS.market),id:'walk-alley',loc:'market'});
  // 隐藏的地点在真正进场时再更新坐标。
  for (const group of [yardStatic, yardDyn, streamGroup, marketGroup, mountainScene.group]) {
    updateMatricesWhenVisible(group);
  }
  // 暗处只补干土和石沿上的反光，窗灯仍是整段最亮的参照。
  const nightBounce = (parent, name, sources) => {
    const group = new THREE.Group();
    group.name = name;
    group.visible = false;
    for (const [x,y,z,color,power,distance] of sources) {
      const light = new THREE.PointLight(color,power,distance,2);
      light.position.set(x,y,z);
      group.add(light);
    }
    parent.add(group);
    return group;
  };
  const nightDescent = nightBounce(fieldExtras, '下山石坎上的夜间反光', [
    [117.85,3.35,-20.31,'#b5c7df',8.5,6.7],
  ]);
  const nightMountain = nightBounce(mountainScene.group, '石坎出口的夜间反光', [
    [RIDGE_MOUNTAIN_EXIT.x+.64,2.25,RIDGE_MOUNTAIN_EXIT.z+.12,'#b9c9df',5.5,5.0],
  ]);
  const nightYard = nightBounce(yardStatic, '后院干路上的夜间反光', [
    [RIDGE_YARD_MOUTH.x-.12,2.30,RIDGE_YARD_MOUTH.z-.40,'#c1cfe3',11,6.1],
    [RIDGE_YARD_INSIDE.x+.30,2.60,4.4,'#c3cde0',8.5,8.4],
  ]);
  const nightWalk = makeFieldNightActivities(THREE);
  fieldExtras.add(nightWalk.group);
  const fieldPlay = makeFieldPlay(THREE);
  fieldExtras.add(fieldPlay.group);
  pickables.push({ obj: fieldPlay.pile, id: WALL_STONES.id, loc: 'field', canPick: () => fieldFrame(S.player.x)==='alley' });
  const fieldSluice = makeFieldSluice(THREE);
  fieldExtras.add(fieldSluice.group);
  const sluiceHelpScene = createSluiceHelpScene(THREE);
  fieldExtras.add(sluiceHelpScene.group);
  pickables.push({ obj: fieldSluice.board, id: FIELD_SLUICE.id, loc: 'field', canPick: () => atFieldSluice() });
  const fieldGateSign = addYardSign({id:'field-gate',x:.18,z:-4.7},'田里',.82);
  const rearPathSign=makeSign(REAR_PATH_SIGN,'山路・石坎',{outlined:false,boardYaw:-.68});
  rearPathSign.scale.setScalar(.76);
  yardStatic.add(rearPathSign);
  pickables.push({obj:rearPathSign,id:REAR_PATH_SIGN.id,loc:'yard',canPick:()=>!buildMode});
  pickables.push({ obj: mountainHome, id: MOUNTAIN.home.id, loc: 'mountain' });
  pickables.push({ obj: mountainScene.pickTarget, id: MOUNTAIN.rest.id, loc: 'mountain' });

  // ---------------- 由数据重建的部分（墙、门、檐、家具、灯） ----------------
  let wallMeshes = []; // {mesh, front}
  let furnitureObjs = {}; // id -> group
  let wallProxies = []; // 布置模式下点墙换门
  let doorProxies = {}; // doorId -> 拾取代理（稳定实例 ID）
  let doorLabels = [];
  let calibRooms = null;
  let brokenPairs = []; // 关键操作点之间断掉的连通对
  let lampLight = null;
  let lampBulb = null;
  let gridA = null;
  const gridB = buildStreamGrid();
  const gridMarket = buildMarketGrid({shop:shopEnabled});
  if(shopEnabled) gridMarket.blockRect(SHOP.bounds);
  const gridMountain = buildMountainGrid();
  let bikeYardGrid = null;
  const fieldWalkGrid = buildFieldWalkGrid();
  const bikeRoads = { stream:buildBikeGrid(gridB), market:buildBikeGrid(gridMarket),
    field:buildFieldBikeGrid(fieldWalkGrid) };
  const bikeBackroads = Object.fromEntries(Object.entries(backroads.regions).map(([id,area])=>[id,
    buildBikeGrid(area.grid,null,{clearance:.12})]));
  const roadForBike = (loc,region) => loc==='yard' ? bikeYardGrid : loc==='backroads' ? bikeBackroads[region] : bikeRoads[loc];
  const bikeHere = () => S.bike.location===S.location && (S.location!=='backroads' || S.bike.backroad===S.backroad);
  const bikeFloor = b => b.location==='field' ? fieldBikeSurface(b).y
    : b.location==='backroads' ? b.backroad===S.backroad ? backroadSurface(b.x,b.z) : backroadY(b.backroad,b.x,b.z) : 0;
  const bikeModel = makeVillageBikeModel(THREE);
  const bikeRiders = {};
  let boyBikeHeadEntries = null;
  const bikeProxy = new THREE.Mesh(new THREE.BoxGeometry(.68,1.0,1.54),
    new THREE.MeshBasicMaterial({ transparent:true, opacity:0, depthWrite:false }));
  bikeProxy.position.y = .51;
  bikeProxy.userData.pickId = BIKE_ID;
  bikeModel.group.add(bikeProxy);
  scene.add(bikeModel.group);
  for(const loc of ['yard','stream','market','field','backroads']) pickables.push({ obj:bikeProxy, id:BIKE_ID, loc,
    canPick:()=>bikeModel.group.visible && !S.bike.riding && !bikeTransition && !buildMode });
  const bikeMotion = startBikeMotion();
  let afterBikeDismount=null;
  let bikeTransition = null, bikeStandingSide = 1, bikeClock = 0, bikeFootDown = 1, bikeActionKey = '';
  const bikeRoad = () => roadForBike(S.location,S.backroad);
  const bikeBusy = () => S.bike.riding || !!bikeTransition;

  let walkHash = '';
  let worldVersion = 0;
  const camFacing = (nx, nz) => nx * -camFwdH.x + nz * -camFwdH.z > 0.01;

  const disposeGroup = (g) => {
    g.traverse((o) => {
      o.geometry?.dispose?.();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
    });
    while (g.children.length) g.remove(g.children[0]);
  };

  const fadeMat = (color) => mat(color, { transparent: true, opacity: 1 });
  let trialTextures = {}, trialWall = null, trialBoard = null;
  let ruralHouse = null, ruralHouseState = null, exteriorMode = false;
  let lastTrialInput = null;
  let insideWallProps = [];
  let hallTV = null;
  let indoorFloors = [];
  let outerPanes = [];
  let interiorClean = false;
  let roomBayGroup = null;
  let roomBayRoute = null;
  let latticeParts = null;
  let passageBuilt=null, passageVisualKey=null;
  const passagePlan=shortPassagePlan(), passageGhost=new THREE.Group();
  scene.add(passageGhost);

  function registerHomeAction(id,label,group,play,room,bounds=null,curtain=false,outdoor=false,position=null) {
    if(!householdEnabled || !play) return;
    if(homeVisualState.has(id)) {
      play.restore?.(homeVisualState.get(id));
      play.update?.(0,true);
    }
    homeActions.set(id,{id,label,group,play,room,bounds,curtain,position});
    if(curtain || outdoor) {
      group.userData.pickId=id;
      pickables.push({obj:group,id,loc:'yard',dyn:true,
        canPick:()=>!buildMode&&!exteriorMode&&group.visible&&(!curtain||zoneOf(S.player.x,S.player.z)===room)});
    }
  }

  function rebuildWorld() {
    homeActions.clear();
    curtainView=null;
    hallTV = null;
    disposeGroup(yardDyn);
    trialWall = trialBoard = null;
    for (let k = pickables.length - 1; k >= 0; k--) if (pickables[k].dyn) pickables.splice(k, 1);
    outlines.length = 0;
    for (const sign of [signB, marketSign]) sign.traverse((o) => { if (o.isLineSegments) outlines.push(o); });
    wallMeshes = [];
    roomBayGroup = null;
    latticeParts = null;
    insideWallProps = [];
    indoorFloors = [];
    outerPanes = [];
    wallProxies = [];
    furnitureObjs = {};
    doorProxies = {};
    doorLabels = [];
    while (roomLabels.children.length) roomLabels.remove(roomLabels.children[0]);
    const W = S.world;
    passageBuilt=savedShortPassage(W.shortPassage)?makeShortPassageScene(THREE,passagePlan):null;
    passageVisualKey=null;
    if(passageBuilt) yardDyn.add(passageBuilt);
    const segs = wallSegments(W.house);
    const doorByWall = new Map((W.doors || []).map((d) => [d.wallId, d.id]));
    const winByWall = new Map((W.house.windows || []).map((w) => [w.wallId, w.id]));

    // ---- 地板：每个房间一块（颜色略分，便于分辨房间边界） ----
    const floorColor = { hall: '#c2a176', kitchen: '#b7936a', bedroom: '#c8ab84', storage: '#b08f68' };
    for (const r of W.house.rooms) {
      const [x0, z0, x1, z1] = r.rect;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.04, z1 - z0 - 0.04), mat(floorColor[r.id] || '#b99a72'));
      f.rotation.x = -Math.PI / 2;
      f.position.set((x0 + x1) / 2, 0.01, (z0 + z1) / 2);
      f.receiveShadow = true;
      dressFloor(THREE, r, f);
      yardDyn.add(f);
      indoorFloors.push(f);
      const rl = textSprite(r.name, { scale: 0.26, color: '#5b4a33' });
      rl.position.set((x0 + x1) / 2, 0.9, z0 + 0.5);
      roomLabels.add(rl);
    }
    // ---- 檐廊地面 + 廊柱 + 廊沿 ----
    const vrect = W.house.veranda?.rect;
    if (vrect) {
      const [x0, z0, x1, z1] = vrect;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat('#a8875f'));
      f.rotation.x = -Math.PI / 2;
      f.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2);
      f.receiveShadow = true;
      yardDyn.add(f);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.12, 0.12), mat('#8a6b45'));
      edge.position.set((x0 + x1) / 2, 0.06, z0 + 0.06);
      yardDyn.add(edge);
    }

    // ---- 墙段：按 kind 画实墙 / 门洞 / 窗。每个网格登记 kind，剖切时分类处理 ----
    // kind: wall 实墙 | lintel 门楣/窗上墙 | frame 门框/窗框 | leaf 门扇 | sill 窗下墙 | post 墙角柱 | beam 梁 | eave 檐 | pillar 廊柱
    const wallColor = '#efe7d6', innerColor = '#e6dcc6', frameColor = '#6b4a30';
    const reg = (mesh, front, kind) => { mesh.userData.baseY = mesh.position.y; mesh.userData.baseH = mesh.geometry.parameters?.height ?? 1; wallMeshes.push({ mesh, front, kind }); return mesh; };
    const doorEnds = new Set();
    const doorWallSeams = { x: [], z: [] };
    for (const segment of segs) if (segment.kind === 'door') {
      doorWallSeams[segment.axis].push({ across: segment.axis === 'x' ? segment.z0 : segment.x0,
        edges: segment.axis === 'x' ? [segment.x0, segment.x1] : [segment.z0, segment.z1] });
    }
    for (const seg of segs) {
      const front = camFacing(seg.nx, seg.nz);
      const cx = (seg.x0 + seg.x1) / 2, cz = (seg.z0 + seg.z1) / 2;
      const along = seg.axis === 'x';
      const interior = seg.sides[0] && seg.sides[1];
      const box = (len, h, y, color, kind, sx = 0, sz = 0, thick = WALL_T) => {
        const geometry = new THREE.BoxGeometry(along ? len : thick, h, along ? thick : len);
        if (seg.kind !== 'door') insetDoorWallCaps(geometry, seg.axis,
          along ? cx + sx : cz + sz, doorWallSeams[seg.axis]
            .filter(seam => Math.abs(seam.across - (along ? cz + sz : cx + sx)) < .00001)
            .flatMap(seam => seam.edges));
        const m = new THREE.Mesh(geometry, fadeMat(color));
        m.position.set(cx + sx, y, cz + sz);
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.segId = seg.id;
        yardDyn.add(m);
        return reg(m, front, kind);
      };
      if (seg.bayMode) {
        roomBayGroup = makeRoomBay(THREE, { id:seg.id, mode:seg.bayMode, center:{x:cx,z:cz},
          along, width:ROOM_BAY.width, height:WALL_H, thickness:WALL_T }, trialTextures);
        yardDyn.add(roomBayGroup);
        for (const { mesh, kind } of roomBayGroup.userData.pieces) {
          mesh.userData.fittingSlot = ROOM_BAY.id;
          reg(mesh,front,kind);
        }
      } else if (seg.latticeMode === HIGH_LATTICE.kind) {
        const window = makeLatticeWindow(THREE,{id:seg.id,center:{x:cx,z:cz},along,width:HIGH_LATTICE.width,height:WALL_H,thickness:WALL_T},trialTextures);
        yardDyn.add(window);
        latticeParts = window.userData.pieces;
        for (const {mesh,kind} of latticeParts) { mesh.userData.fittingSlot = seg.id; reg(mesh,front,kind); }
      } else if (seg.kind === 'door') {
        const doorId = doorByWall.get(seg.id);
        const door = (W.doors || []).find((d) => d.id === doorId) || {};
        const parts = doorParts(seg, door);
        doorEnds.add(`${seg.x0},${seg.z0}`); doorEnds.add(`${seg.x1},${seg.z1}`);
        // 门楣（整段宽）+ 门槛（净宽，3 cm 高）
        box(1.0, WALL_H - DOOR_H, (WALL_H + DOOR_H) / 2, frameColor, 'lintel');
        const threshold = box(parts.clearW, DOOR.threshold, DOOR.threshold / 2, '#6b5a48', 'frame', 0, 0, WALL_T + 0.04);
        if (doorId === 'd_front' && ((entryStoneSample && seg.id === 'h_2_0')
            || (doorTrimTrial && seg.axis === 'x' && seg.sides.includes('veranda')))) {
          applyEntryStoneSample(THREE, threshold, 'threshold');
        }
        // 门框柱：放在净洞外侧，柱内侧之间 = 净宽
        for (const r of parts.posts) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(r.x1 - r.x0, DOOR_H, r.z1 - r.z0), fadeMat(frameColor));
          post.position.set((r.x0 + r.x1) / 2, DOOR_H / 2, (r.z0 + r.z1) / 2);
          post.castShadow = true;
          yardDyn.add(post);
          reg(post, front, 'frame');
        }
        // 段两端到门框柱之间的短墙（0.5-0.425-0.075 = 0 时不画）
        const stub = 0.5 - (parts.clearW / 2 + DOOR.frameW);
        if (stub > 0.005) for (const sg of [-1, 1]) {
          const o = sg * (0.5 - stub / 2);
          box(stub, DOOR_H, DOOR_H / 2, interior ? innerColor : wallColor, 'wall', along ? o : 0, along ? 0 : o);
        }
        // 门扇：绕铰链转 90°，贴在门框内侧，和可走格里挡住的位置一致
        const lr = parts.leaf.rect;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(lr.x1 - lr.x0, DOOR_H - 0.06, lr.z1 - lr.z0), fadeMat('#8b6239'));
        leaf.position.set((lr.x0 + lr.x1) / 2, (DOOR_H - 0.06) / 2 + DOOR.threshold, (lr.z0 + lr.z1) / 2);
        leaf.castShadow = true;
        yardDyn.add(leaf);
        reg(leaf, front, 'leaf');
        // 布置模式下选门用的代理（每个门一个，稳定实例 ID）
        // 拾取代理只是贴地的一小块门槛区：又厚又高的盒子会挡住门洞前方的桌凳
        const proxy = new THREE.Mesh(new THREE.BoxGeometry(along ? 1 : 0.18, 0.5, along ? 0.18 : 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        proxy.position.set(cx, 0.25, cz);
        proxy.userData.pickId = doorId;
        proxy.userData.doorId = doorId;
        yardDyn.add(proxy);
        doorProxies[doorId] = proxy;
        pickables.push({ obj: proxy, id: doorId, loc: 'yard', dyn: true, canPick: () => !houseOutside() || !interior });
        const dl = textSprite(doorId === 'd_front' ? '大门' : '门', { scale: 0.22 });
        dl.position.set(cx, DOOR_H + 0.5, cz);
        dl.visible = false;                    // 只在标尺/布置时出现
        doorLabels.push(dl);
        yardDyn.add(dl);
      } else if (seg.kind === 'window') {
        const firstWindowPiece=wallMeshes.length;
        // 窗下墙 + 窗台 + 窗框 + 窗纸 + 窗上墙；窗台有厚度，不可走
        const sillY = 0.95, winH = 1.1, winW = 0.86;
        box(1.0, WALL_H - (sillY + winH), (WALL_H + sillY + winH) / 2, interior ? innerColor : wallColor, 'lintel');
        box(1.0, sillY, sillY / 2, interior ? innerColor : wallColor, 'sill');
        for (const sg of [-1, 1]) box((1 - winW) / 2, winH, sillY + winH / 2, interior ? innerColor : wallColor, 'wall', along ? sg * (0.5 - (1 - winW) / 4) : 0, along ? 0 : sg * (0.5 - (1 - winW) / 4));
        const sill = new THREE.Mesh(new THREE.BoxGeometry(along ? 1.02 : WALL_T + 0.16, 0.06, along ? WALL_T + 0.16 : 1.02), mat('#c9b18a'));
        sill.position.set(cx, sillY + 0.03, cz);
        if (seg.windowId === 'w_hall_n' && seg.id === 'h_1_0' && entryStoneSample) applyEntryStoneSample(THREE, sill, 'sill');
        yardDyn.add(sill);
        reg(sill, front, 'window-frame');
        const pane = new THREE.Mesh(new THREE.BoxGeometry(along ? winW : 0.03, winH - 0.1, along ? 0.03 : winW),
          new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.45, roughness: 0.2 }));
        pane.position.set(cx, sillY + winH / 2, cz);
        yardDyn.add(pane);
        reg(pane, front, 'pane');
        if (!interior || seg.sides.includes('veranda')) {
          outerPanes.push({ pane, room: seg.sides.find(side => side && side !== 'veranda') });
        }
        for (const sgn of [-1, 1]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.05 : WALL_T + 0.08, winH, along ? WALL_T + 0.08 : 0.05), fadeMat(frameColor));
          bar.position.set(cx + (along ? sgn * winW / 2 : 0), sillY + winH / 2, cz + (along ? 0 : sgn * winW / 2));
          yardDyn.add(bar);
          reg(bar, front, 'window-frame');
        }
        const cross = new THREE.Mesh(new THREE.BoxGeometry(along ? winW : 0.04, 0.04, along ? 0.04 : winW), mat('#8b6239'));
        cross.position.set(cx, sillY + winH / 2, cz);
        yardDyn.add(cross);
        reg(cross, front, 'window-frame');
        const curtain = makeCurtain(THREE, seg, W, WALL_T);
        if (curtain) {
          yardDyn.add(curtain);
          const id='curtain-'+seg.windowId, room=roomAt(W.house,curtain.position.x,curtain.position.z);
          insideWallProps.push({ group: curtain, anchor: pane, front, curtainId:id });
          if(householdEnabled && room) {
            registerHomeAction(id,'窗帘',curtain,makeCurtainPlay(curtain),room,null,true);
            for(const w of wallMeshes.slice(firstWindowPiece))
              if(w.kind==='pane'||w.kind==='window-frame') w.curtainId=id;
          }
        }
        // 点墙换门用的拾取代理：完全透明，不遮窗
        const proxy = new THREE.Mesh(new THREE.BoxGeometry(along ? 1 : WALL_T + 0.4, WALL_H, along ? WALL_T + 0.4 : 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        proxy.position.set(cx, WALL_H / 2, cz);
        proxy.userData.segId = seg.id;
        wallProxies.push(proxy);
        yardDyn.add(proxy);
      } else {
        const m = box(1.0, WALL_H, WALL_H / 2, interior ? innerColor : wallColor, 'wall');
        wallProxies.push(m);
        if (seg.latticeMode === 'wall') {
          m.userData.fittingSlot = seg.id;
          m.name = 'high-window-original-plaster';
          latticeParts = [{mesh:m,kind:'wall'}];
        }
        dressWall(THREE, m, seg, W, trialTextures.wall, TRIAL_WALL.segment);
        if (seg.id === 'h_1_4' && seg.sides.includes('hall') && !seg.bayMode && seg.latticeMode !== HIGH_LATTICE.kind) {
          const tv = makeRuralTelevision(THREE);
          tv.name = TV_ID;
          tv.position.set(cx, 1.24, cz - WALL_T / 2 - .004);
          tv.rotation.y = Math.PI;
          tv.visible = false;
          yardDyn.add(tv);
          insideWallProps.push({ group: tv, anchor: m, front, roomOnly: 'hall' });
          hallTV = tv;
          const pick = new THREE.Mesh(new THREE.BoxGeometry(.69, .46, .07),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
          pick.position.set(0, .425, .28);
          pick.userData.pickId = TV_ID;
          tv.add(pick);
          pickables.push({ obj: pick, id: TV_ID, loc: 'yard', dyn: true, canPick: televisionReachable });
        }
        if (trialAssetsEnabled && seg.id === TRIAL_WALL.segment) trialWall = bindTrialWall(THREE, m, trialTextures.wall, WALL_T);
        const sieve = makeBambooSieve(THREE, seg, WALL_T);
        if (sieve) {
          yardDyn.add(sieve);
          insideWallProps.push({ group: sieve, anchor: m, front });
        }
      }
    }
    const stoveWall = makeStoveWall(THREE, W, trialTextures);
    if (stoveWall) {
      const host = wallMeshes.find(w => w.kind === 'wall' && w.mesh.userData.segId === stoveWall.userData.wallSegmentId);
      if (host) {
        const patina = makeStovePatina(THREE);
        const source = makeKitchenLamp(THREE);
        if (patina) stoveWall.add(patina);
        stoveWall.add(source.group);
        yardDyn.add(stoveWall);
        insideWallProps.push({ group: stoveWall, anchor: host.mesh, front: host.front, bulb: source.bulb });
      }
    }
    // ---- 墙角柱：门洞两端不放（门框柱替代），否则会把净宽挤窄 ----
    for (const v of wallVertices(segs)) {
      if (doorEnds.has(`${v.x},${v.z}`)) continue;
      const p = new THREE.Mesh(new THREE.BoxGeometry(WALL_T + 0.05, WALL_H + 0.02, WALL_T + 0.05), fadeMat('#cbbd9f'));
      p.position.set(v.x, WALL_H / 2, v.z);
      p.castShadow = true;
      if (roomBayGroup && v.x === ROOM_BAY.x && Math.abs(v.z - ROOM_BAY.z) === .5) p.userData.fittingSlot = ROOM_BAY.id;
      else if (latticeParts && v.z === HIGH_LATTICE.z && Math.abs(v.x - HIGH_LATTICE.x) === .5) p.userData.fittingSlot = HIGH_LATTICE.id;
      yardDyn.add(p);
      const front = segs.some((s) => camFacing(s.nx, s.nz) && ((s.x0 === v.x && s.z0 === v.z) || (s.x1 === v.x && s.z1 === v.z)));
      reg(p, front, 'post');
    }
    // 真实坡瓦屋面、檐柱与梁架，均从本屋数据派生。原旧薄檐/均匀梁柱显示由此替换。
    ruralHouse = createRuralHouse(THREE, W, { mode: exteriorMode || houseOutside() ? 'exterior' : 'cutaway' });
    ruralHouseState = ruralHouse.describe();
    yardDyn.add(ruralHouse.group);
    // 檐廊支承仍是真实碰撞；局部观察时只截显示，不让上梁挡住生活区域。
    ruralHouse.supports.traverse((m) => {
      if (!m.isMesh) return;
      const k = m.userData.structureKind;
      reg(m, true, k === 'support_post' || k === 'plinth' ? 'pillar' : 'beam');
    });
    const chime=mountEaveChime(THREE,ruralHouse.supports.getObjectByName('veranda_front_bearing_beam'));
    eaveChime.mount(chime);
    if(chime && householdEnabled) {
      const grip=new THREE.Mesh(new THREE.BoxGeometry(.25,.31,.19),
        new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
      grip.position.y=-.15;chime.group.add(grip);
      registerHomeAction('eave-chime','檐下风铃',chime.group,{
        actions:[{id:'ring',label:'拨响风铃'}],trigger:()=>eaveChime.touch({reduced:lessMotion.matches,action:S.settings.audio.action}),
        describe:()=>eaveChime.status(),
      },null,null,false,true,()=>eaveChime.status().anchor);
    }
    for(const site of householdSites(W)) {
      const group=site.id==='pump'?makeRuralHandPump(THREE):makeRuralDryingTools(THREE);
      group.position.set(site.x,site.id==='drying' ? .013 : .008,site.z);
      group.rotation.y=site.yaw;
      yardDyn.add(group);
      if (site.id === DRYING_RACK_ID) group.userData.setLashing(S.dryingRackTied);
      if(householdEnabled) registerHomeAction(site.id,site.id==='pump'?'手压水泵':'晾晒架',group,
        makeYardObjectPlay(THREE,site.id,group),zoneAt(W.house,site.x,site.z),site.rect,false,true);
    }
    if(segs.some(seg=>seg.id==='h_3_0' && seg.kind==='wall') && !W.furniture.some(f=>{
      const r=footprint(f);
      return r.x0<3.54 && r.x1>3.21 && r.z0<-.07 && r.z1>-.23;
    })) {
      const broom=makeRuralBroom(THREE);
      broom.position.set(3.38,.013,-WALL_T/2);broom.rotation.y=Math.PI;
      yardDyn.add(broom);
      if(householdEnabled) registerHomeAction('broom','门边笤帚',broom,makeYardObjectPlay(THREE,'broom',broom),
        'veranda',null,false,true);
    }
    // ---- 家具 ----
    for (const f of W.furniture) {
      const g = makeFurniture(f);
      g.position.set(f.x, 0, f.z);
      g.rotation.y = -THREE.MathUtils.degToRad(f.rot);
      g.userData.pickId = f.id;
      g.userData.enclosed = !!roomAt(W.house, f.x, f.z);
      yardDyn.add(g);
      furnitureObjs[f.id] = g;
      if(g.userData.homePlay) registerHomeAction(f.id,householdName(f),g,g.userData.homePlay,zoneAt(W.house,f.x,f.z),footprint(f));
      pickables.push({ obj: g, id: f.id, loc: 'yard', dyn: true,
        canPick: () => !g.userData.hiddenByCutaway && !(g.userData.enclosed && houseOutside()) });
      if (f.id === 'lamp') {
        lampLight = g.userData.lampLight || null;
        lampBulb = g.userData.lampBulb || null;
      }
    }
    if (trialAssetsEnabled) trialBoard = addTrialBoard(THREE, yardDyn, trialTextures.wood);
    // ---- 可行走格与寻路 ----
    rebuildGardenPaths();
    applyTimeOfDay();
    rebuildCalib();
  }

  function rebuildGardenPaths() {
    const W = S.world;
    gridA = constrainRearYard(buildYardGrid(W, {garden:S.garden}));
    bikeYardGrid = buildBikeGrid(gridA,W.house,{clearance:.35});
    eaveAnchors=readEaveAnchors(W);
    roomBayRoute = roomBayGroup ? findPath(gridA, ROOM_BAY.probes[0], ROOM_BAY.probes[1]) : null;
    dogArea = dogHabitat(W, gridA);
    if(dogRoamEnabled) constrainRearYard(dogArea.grid);
    dogPath = []; dogTarget = null; dogPlanKey = '';
    walkHash = gridA.hash();
    brokenPairs = connectivity(gridA, operationPoints(W));
    worldVersion += 1;
  }

  /**
   * 家具：每种都有能认出来的结构（桌腿、凳腿、柜层板、灶口、窗台…），
   * 不是同一种方盒复制。返回一个 Group，原点在底面中心。
   */
  function makeFurniture(f) {
    const g = new THREE.Group();
    const wood = '#a07848', dark = '#7a5a3a', clay = '#9b6b4a';
    const swap = Math.round(f.rot / 90) % 2 !== 0;
    const W = f.w, D = f.d;
    const box = (w, h, d, y, color, x = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    const dressed = dressKitchen(THREE, f, trialTextures, householdEnabled)
      ?? dressRoomFurniture(THREE, f, trialTextures, householdEnabled);
    if (!dressed?.userData.replaceBody) switch (f.kind) {
      case 'stove': {
        const stoveComponent = createRuralStove(THREE, f);
        g.add(stoveComponent.group);
        g.userData.componentSpec = stoveComponent.describe();
        break;
      }
      case 'fridge': {
        const fridge = makeKitchenFridge(THREE,f);
        g.add(fridge.group);
        g.userData.fridge = fridge;
        break;
      }
      case 'counter': {
        box(W, 0.08, D, f.h - 0.04, wood);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.07, f.h - 0.08, 0.07, (f.h - 0.08) / 2, dark, sx * (W / 2 - 0.06), sz * (D / 2 - 0.06));
        // 层板
        box(W - 0.16, 0.04, D - 0.1, 0.42, '#b58b5c');
        box(W - 0.16, 0.04, D - 0.1, 0.7, '#b58b5c');
        if (!dressed?.userData.replaceProps) {
          box(0.34, 0.03, 0.24, f.h + 0.015, '#c9a06a', 0.1, 0);
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.08, 14), mat('#e8e0cc'));
          bowl.position.set(-0.35, f.h + 0.05, 0.05);
          g.add(bowl);
        }
        break;
      }
      case 'sink': {
        box(W, 0.72, D, 0.36, '#9a9a92');
        const basin = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.16, D * 0.7), mat('#5f7f8a'));
        basin.position.y = 0.74;
        g.add(basin);
        box(0.05, 0.35, 0.05, 0.9, '#8b8b84', -W * 0.3); // 水龙头
        break;
      }
      case 'bowlrack': {
        box(W, 0.06, D, 1.2, wood);
        box(W, 0.06, D, 0.86, wood);
        for (const sx of [-1, 1]) box(0.06, 1.35, D, 0.675, dark, sx * (W / 2 - 0.03));
        for (let k = 0; k < 3; k++) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.06, 12), mat('#e8e0cc'));
          b.position.set(-0.22 + k * 0.22, 1.27, 0);
          g.add(b);
        }
        break;
      }
      case 'ricejar': {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(W / 2, W / 2 * 0.78, f.h, 18), mat('#7f6a52'));
        jar.position.y = f.h / 2;
        g.add(jar);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(W / 2 + 0.03, W / 2 + 0.03, 0.05, 18), mat('#5d4c3a'));
        lid.position.y = f.h + 0.02;
        g.add(lid);
        break;
      }
      case 'table': {
        box(W, 0.06, D, f.h - 0.03, wood);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, f.h - 0.06, 0.06, (f.h - 0.06) / 2, dark, sx * (W / 2 - 0.05), sz * (D / 2 - 0.05));
        box(W - 0.2, 0.04, 0.04, f.h - 0.12, dark); // 横撑
        if (f.room === 'veranda') {
          // 檐下小桌上的西瓜与蒲扇（细节，不可交互）
          const melon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.6), mat('#3f7a3a'));
          melon.scale.set(1, 0.62, 1);
          melon.position.set(0.16, f.h + 0.07, -0.05);
          g.add(melon);
          const fan = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), new THREE.MeshStandardMaterial({ color: '#e0c98a', side: THREE.DoubleSide }));
          fan.rotation.x = -Math.PI / 2.4;
          fan.position.set(-0.18, f.h + 0.05, 0.1);
          g.add(fan);
          if(householdEnabled && f.id==='vtable') g.userData.homePlay=makeLittleTablePlay(THREE,f,g,fan,melon);
        }
        break;
      }
      case 'stool': {
        box(W, 0.05, D, f.h - 0.025, wood);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, f.h - 0.05, 0.04, (f.h - 0.05) / 2, dark, sx * (W / 2 - 0.04), sz * (D / 2 - 0.04));
        break;
      }
      case 'bed': {
        const frameH = 0.28;
        box(W, frameH, D, frameH / 2, dark);
        box(W - 0.1, 0.12, D - 0.1, frameH + 0.06, '#c9c07a');   // 凉席
        box(W - 0.16, 0.06, D * 0.42, frameH + 0.16, '#dcd2b4');  // 薄被
        box(W, 0.5, 0.08, 0.4, wood, 0, -D / 2 + 0.04);            // 床头板
        for (const sx of [-1, 1]) box(0.06, frameH, D, frameH / 2, wood, sx * (W / 2 - 0.03)); // 床帮
        break;
      }
      case 'sidetable': {
        box(W, 0.04, D, f.h - 0.02, wood);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.03, f.h - 0.04, 0.03, (f.h - 0.04) / 2, dark, sx * (W / 2 - 0.03), sz * (D / 2 - 0.03));
        box(0.16, 0.1, 0.16, 0.32, '#a88a5a'); // 抽屉
        break;
      }
      case 'workbench': {
        box(W, 0.07, D, f.h - 0.035, wood);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.08, f.h - 0.07, 0.08, (f.h - 0.07) / 2, dark, sx * (W / 2 - 0.06), sz * (D / 2 - 0.06));
        box(W - 0.2, 0.04, D - 0.12, 0.34, '#b58b5c');             // 下层放工具
        // 台钳和待修的小凳共用台面；移动工作台时一并移动。
        box(0.16, 0.12, 0.12, f.h + 0.06, '#5c5c5c', -W * 0.3, 0);
        const repair = makeRepairStool(THREE, { x: W * .2, y: f.h, z: 0 });
        g.add(repair.group);
        g.userData.repairStool = repair;
        repair.update(S.market.stoolFixed, stoolStaged);
        break;
      }
      case 'chest': {
        box(W, f.h - 0.08, D, (f.h - 0.08) / 2, '#9a7648');
        box(W + 0.04, 0.08, D + 0.04, f.h - 0.04, '#7d5c33');      // 箱盖
        for (const sx of [-0.32, 0.32]) box(0.06, f.h - 0.1, 0.02, (f.h - 0.1) / 2, '#4e3a22', sx * W, D / 2 + 0.01); // 铁箍
        break;
      }
      case 'baskets': {
        for (let k = 0; k < 2; k++) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 12), mat('#c2a06a'));
          b.position.set(k ? 0.13 : -0.13, 0.13 + (k ? 0.26 : 0), k ? 0.06 : -0.06);
          g.add(b);
        }
        break;
      }
      case 'toolbox': {
        box(W, f.h, D, f.h / 2, '#6d5233');
        box(W * 0.5, 0.04, 0.06, f.h + 0.02, '#3f3a33');           // 提手
        break;
      }
      case 'fan': {
        if(householdEnabled) { g.userData.homePlay=makePorchFan(THREE,f,g); break; }
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.07, 14), mat('#4a4a48'));
        base.position.y = 0.035;
        box(0.06, f.h - 0.35, 0.06, (f.h - 0.35) / 2, '#6d6d68');
        const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#cfcfc8', transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
        cage.rotation.z = Math.PI / 2;
        cage.position.set(0, f.h - 0.18, 0.12);
        g.add(base, cage);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.1), mat('#d8d3c4'));
        blade.position.set(0, f.h - 0.18, 0.1);
        g.add(blade);
        break;
      }
      case 'dogbed': {
        box(W, 0.1, D, 0.05, '#b08a5a');
        const rim = new THREE.Mesh(new THREE.TorusGeometry(W * 0.42, 0.05, 8, 20), mat('#9a7648'));
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.1;
        g.add(rim);
        break;
      }
      case 'lamp': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), mat('#444'));
        base.position.y = 0.04;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, f.h - 0.1, 8), mat('#555'));
        pole.position.y = f.h / 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff2c0', emissive: '#ffcc66', emissiveIntensity: 1 }));
        bulb.position.y = f.h - 0.08;
        const light = new THREE.PointLight('#ffcf80', 0, 9, 1.6);
        light.position.y = f.h - 0.1;
        g.add(base, pole, bulb, light);
        g.userData.lampLight = light;
        g.userData.lampBulb = bulb;
        break;
      }
      default: {
        box(W, f.h, D, f.h / 2, '#9b9b8a');
      }
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (dressed) g.add(dressed);
    if(householdEnabled) {
      g.userData.homePlay ??= makeIndoorObjectPlay(THREE,f,g);
      if(f.kind==='stool') g.userData.homePlay ??= makeSeatPadPlay(THREE,f,g);
    }
    const outline = makeOutline(swap ? D : W, f.h, swap ? W : D);
    g.add(outline);
    const label = textSprite(f.name, { scale: 0.2 });
    label.position.y = f.h + 0.4;
    labelSprites.add(label);
    applyLabelScale(label);
    g.add(label);
    g.userData.caption = label;
    g.userData.outline = outline;
    return g;
  }

  // ---------------- 角色（可替换 2D 面片） ----------------
  const billboardTextures = {};
  const portraitParams = new URLSearchParams(location.search);
  const idleArtRequested = portraitParams.get('girlCatTrial') === '1';
  const girlWalkVideo = portraitParams.get('girlWalkVideo') !== '0';
  const girlWalkLocal = portraitParams.get('girlWalkLocal') !== '0';
  let girlVideoPrepared = null, girlVideoRig = null, girlLocalRig = null, girlVideoLoading;
  let girlFacingLeft = false, girlFacingPosition = null;
  let idleArt = { entries: {}, status: {} };
  const canLoadGirlVideo = art => girlWalkVideo && art.entries.char_girl && renderer.capabilities.maxTextureSize >= 3360;
  const prepareGirlWalk = () => {
    if (S.gender === 'girl' && !girlVideoPrepared && canLoadGirlVideo(idleArt)) {
      girlVideoLoading ??= loadGirlWalkVideo(THREE).then(art => { girlVideoPrepared = art; });
    }
  };
  const boyFacings = new Map();
  const boyModels = new Map();
  let requestedBoyFacing = 'image_front_right';
  let boyMoveSpeed = 0, fieldMoveSpeed = 0;
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  async function prepareBillboard(id) {
    let s = slot(id), tex = null, strideM = null;
    const walk = id === 'char_boy' && walkTrialSlot();
    if (walk) {
      const atlas = await loadApproved(THREE, walk);
      if (validWalkAtlas(walk, atlas)) {
        s = walk;
        tex = atlas;
        strideM = walk.strideM_trial;
      } else atlas?.dispose();
    }
    tex ??= await loadApproved(THREE, s);
    const src = tex ? 'file' : 'placeholder';
    if (!tex) {
      tex = new THREE.CanvasTexture(placeholderBillboardCanvas(s));
      tex.colorSpace = THREE.SRGBColorSpace;
      s = { ...s, atlas: { ...s.atlas, cols: 1, rows: 1, anims: { idle: { from: 0, to: 0, fps: 1 } } } };
    }
    billboardTextures[id] = { tex, slot: s, src, strideM };
    if (id === 'char_boy' && strideM) boyFacings.set('image_front_right', billboardTextures[id]);
  }
  let boyDetails;
  function prepareBoyDetails() {
    if (!boyFacings.has('image_front_right')) return;
    boyDetails ??= Promise.all(boyFacingSlots().map(async angle => {
      let candidate = angle;
      let texture = await loadApproved(THREE, candidate);
      const usable = () => validBillboardAtlas(candidate, texture) && candidate.footContactsPx?.length
        && (!candidate.atlas.anims.walk || validWalkAtlas(candidate, texture));
      if (!usable() && angle.idleFallback) {
        texture?.dispose();
        candidate = { ...angle.idleFallback, status: 'internal_trial', user_style_adopted: false };
        texture = await loadApproved(THREE, candidate);
      }
      if (!usable()) { texture?.dispose(); return; }
      boyFacings.set(angle.direction, { tex: texture, slot: candidate, src: 'file', strideM: candidate.strideM_trial || null });
    })).then(() => loadBoyBikeHead(THREE, boyFacings)).then(heads => { boyBikeHeadEntries = heads; });
    return boyDetails;
  }
  /** 一张竖直平面，只绕 Y 朝向相机；脚底接地中点 (footX, footY) 对齐到原点；尺寸按 heightM/(footY-headY) 换算 */
  function makeBillboard(id, heightOverride, entry = billboardTextures[id]) {
    const { tex, slot: s, strideM } = entry;
    const a = s.atlas;
    const heightM = heightOverride ?? s.heightM;
    const mpp = heightM / (s.footY - s.headY);
    const wM = a.frameW * mpp, hM = a.frameH * mpp;
    const geo = new THREE.PlaneGeometry(wM, hM);
    // 平面中心 → 让 (footX, footY) 落在原点
    geo.translate(wM / 2 - s.footX * mpp, hM / 2 - (a.frameH - s.footY) * mpp, 0);
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(1 / a.cols, 1 / a.rows);
    t.offset.set(0, 1 - 1 / a.rows);
    const internal = entry.idleArt || (id === 'char_boy' && s.status === 'internal_trial' && entry.src === 'file');
    // 不透明本体写深度；半透明边缘单独混合且不写深度，透明画布不会挡住后景。
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: internal ? 0.95 : 0.5, transparent: false, side: THREE.DoubleSide, toneMapped: !internal }));
    let edge = null;
    if (internal) {
      const edgeMat = new THREE.MeshBasicMaterial({ map: t, alphaTest: 1 / 255, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      edgeMat.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (diffuseColor.a >= 0.95) discard;');
      };
      edgeMat.customProgramCacheKey = () => 'boy-trial-soft-fringe-v1';
      edge = new THREE.Mesh(geo, edgeMat);
      m.add(edge);
    }
    const root = new THREE.Group();
    root.add(m);
    const shadows = [];
    if (internal) {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
      const g = canvas.getContext('2d'), fade = g.createRadialGradient(32, 32, 3, 32, 32, 31);
      fade.addColorStop(0, 'rgba(0,0,0,0.36)'); fade.addColorStop(0.48, 'rgba(0,0,0,0.17)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fade; g.fillRect(0, 0, 64, 64);
      const shadowTex = new THREE.CanvasTexture(canvas);
      for (const contact of s.footContactsPx) {
        const size = entry.idleArt ? heightM / CHAR.kidHeightM : 1;
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.25 * size, 0.17 * size), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
        shadow.rotation.x = -Math.PI / 2; shadow.userData.contactPx = contact;
        root.add(shadow); shadows.push(shadow);
      }
    } else {
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(Math.min(0.3, wM * 0.45), 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; root.add(shadow);
    }
    const stanceFrames = (s.frameContactsPx || [])
      .filter(v => v.frame >= a.anims.walk?.from && v.frame <= a.anims.walk?.to && v.contacts?.filter(f => f.support_inferred).length === 2)
      .map(v => v.frame);
    const visualPace = id === 'char_boy' && strideM ? { stanceFrames: s.stanceFrames || stanceFrames, entryFrame: s.entryFrame ?? stanceFrames[0] } : null;
    root.userData = { sprite: m, edge, shadows, internal, mpp, renderOffsetY: internal ? s.renderOffsetY : 0, heightM, slotId: id, slot: s,
      face: s.direction || null, anim: 'idle', frameT: 0, strideM, visualPace,
      frameContacts: new Map((s.frameContactsPx || []).map(v => [v.frame, v.contacts])) };
    setFrame(root, 0, 0);
    return root;
  }
  function setFrame(bb, dt, distance) {
    if (!bb) return;
    const { sprite, slot: s, strideM, visualPace, frameContacts } = bb.userData;
    const a = s.atlas;
    // 正右原环长用于院内；田埂正常走时给完整两步更多路程，避免在原地碎迈。
    const isFieldBoy = S.location === 'field' && bb.userData.slotId === 'char_boy' && !!strideM;
    const paceCycle = isFieldBoy && s.direction === 'image_front_right' ? .78 : strideM;
    if (bb.userData.activeCycle && paceCycle && bb.userData.activeCycle !== paceCycle && bb.userData.anim === 'walk') {
      bb.userData.distanceInCycle *= paceCycle / bb.userData.activeCycle;
    }
    bb.userData.activeCycle = paceCycle;
    const f = advanceAtlasFrame(bb.userData, a, dt, distance, paceCycle,
      lessMotion.matches && visualPace ? { ...visualPace, stanceFrames: [] } : visualPace);
    if (bb.userData.frameIndex === f) return;
    bb.userData.frameIndex = f;
    const col = f % a.cols, row = Math.floor(f / a.cols);
    sprite.material.map.offset.set(col / a.cols, 1 - (row + 1) / a.rows);
    const contacts = frameContacts.get(f);
    bb.userData.shadows?.forEach((shadow, i) => {
      const c = contacts?.[i];
      const single = !contacts && s.naturalContactShadows === false && bb.userData.anim !== 'idle';
      shadow.userData.contactPx = single ? [s.footX, s.visibleSoleY?.[f] ?? s.footY] : c?.point_runtime_px || s.footContactsPx[i];
      shadow.material.opacity = single ? (i ? 0 : .7) : +(!c || c.support_inferred);
    });
  }

  let playerObj = null;
  let catObj = null;
  const catRoutineProps = makeCatRoutineProps(THREE);
  scene.add(catRoutineProps.world);
  const catMotionRig = liveCat ? makeCatMotionTrial(THREE, { unified:true,duties:catRoutineProps }) : null;
  if (catMotionRig) scene.add(catMotionRig.group);
  const catStep = { dx:0, dz:0, distanceM:0 };

  function addIdleArt(base, id, height) {
    const entry = idleArt.entries[id];
    if (entry) attachIdleArtTrial(base, makeBillboard(id, height, entry));
  }

  function boyModel(face) {
    if (!boyModels.has(face)) boyModels.set(face, makeBillboard('char_boy', CHAR.kidHeightM, boyFacings.get(face)));
    return boyModels.get(face);
  }
  function turnBoy(dx, dz) {
    if (!boyWalkReady() || Math.hypot(dx, dz) < 0.001) return;
    // 田埂主路和各条村路支路都用当前路段镜头来解释移动方向。
    // 支路仍沿这套坐标移动；如果朝向判断退回院子镜头，角色会出现倒着走。
    const routeScene = S.location === 'field' || S.location === 'backroads';
    const rightward = routeScene ? fieldRight : camRightH;
    const forward = routeScene ? fieldFacing : camFwdH;
    const right = dx * rightward.x + dz * rightward.z;
    const away = dx * forward.x + dz * forward.z;
    const up = routeScene
      ? -fieldViewDir.y * away + Math.hypot(fieldViewDir.x, fieldViewDir.z)
        * (playerGroundY() - playerGroundY(S.player.x - dx, S.player.z - dz))
      : away;
    const directions = [...boyFacings.keys()];
    requestedBoyFacing = (routeScene ? facingForFieldMotion : facingForMotion)(right, up, requestedBoyFacing, directions);
    const face = availableFacing(requestedBoyFacing, directions, right, up);
    if (!face || playerObj?.userData.face === face) return;
    const old = playerObj?.userData;
    const next = boyModel(face);
    if (playerObj) scene.remove(playerObj);
    playerObj = next;
    const u = next.userData;
    u.stillFor = 0; u.frameT = 0; u.anim = 'idle'; u.distanceInCycle = 0;
    u.incomingPhase = old?.anim === 'walk' && old.activeCycle ? old.distanceInCycle / old.activeCycle : null;
    const tint = TOD[S.timeOfDay].tint;
    u.sprite.material.color.setScalar(tint);
    u.edge?.material.color.setScalar(tint);
    scene.add(next);
  }

  // ---------------- 移动代理（A* 路径跟随） ----------------
  function makeAgent(name) {
    return {
      name,
      path: [], // 剩余格子
      plan: [], // 本次规划的完整格子序列（报给检测）
      goal: null, // {x, z, radius, onArrive}
      reached: true,
      lastStepAt: 0,
    };
  }
  const player = makeAgent('player');
  const cat = makeAgent('cat');
  const hen = makeAgent('hen');
  let poultryVoice = createYardPoultryVoice();
  const posOf = (a) => (a === player ? S.player : a === hen ? S.poultry.hen : S.cat);
  const chickenYard = () => poultryYardGrid(S.world, gridA);
  const poultryPoint = (x, z) => inPoultryYard(S.world, x, z) && !!gridA && chickenYard().walkable(...gridA.cellOf(x, z));
  const gridOf = (a) => (a === hen ? (a.goal?.henEave ? eaveGrid() : chickenYard()) : a !== player || S.location === 'yard' ? gridA : S.location === 'market' ? gridMarket
    : S.location === 'mountain' ? gridMountain : S.location==='field' ? fieldWalkGrid : S.location==='backroads' ? backroads.regions[S.backroad].grid : gridB);
  const henYardReaches = (point) => poultryPoint(point.x, point.z) && findPath(chickenYard(), S.poultry.hen, point).reached;
  const playerGroundY=(x=S.player.x,z=S.player.z) => S.location==='mountain' ? mountainGroundY(x,z)
    : S.location==='backroads' ? backroadSurface(x,z)
    : S.location==='field' ? S.walkLink ? linkY(WALK_LINKS[S.walkLink.id],S.walkLink.meters) : fieldY(x) : 0;

  function plan(agent, prepared) {
    if (!agent.goal) { agent.path = []; agent.plan = []; return; }
    const p = posOf(agent);
    const res = prepared ?? (agent.goal.homeExit
      ? walkExitPath(p, agent.goal.homeExit)
      : findPath(gridOf(agent), p, agent.goal));
    agent.plan = res.cells.map(([i, j]) => [i, j]);
    agent.path = res.cells.slice(1);
    agent.reached = res.reached;
    agent.replans = (agent.replans || 0) + 1;
    return res;
  }
  function setGoal(agent, goal, prepared) {
    agent.goal = goal;
    const res = plan(agent,prepared);
    if (agent === player && res && !res.reached) message("前面过不去，先走到这儿。", 'warn');
    if (res && res.cells.length <= 1 && res.reached) {
      // 格心合格时，脚下的位置仍可能在操作范围外，先走完这一步再打开面板。
      if (goal.stepToCellCenter && res.cells.length === 1) agent.path = res.cells.slice();
      else arrive(agent);
    }
  }
  function arrive(agent) {
    const g = agent.goal;
    agent.goal = null;
    agent.path = [];
    if (g?.onArrive && agent.reached) g.onArrive();
    if (agent === player) { commit('arrive'); hideMarker(); }
  }
  function stepAgent(agent, dt, speed) {
    if (!agent.path.length) return false;
    const grid = gridOf(agent);
    const p = posOf(agent);
    let remaining = speed * dt;
    let moved = 0;
    while (remaining > 0 && agent.path.length) {
      const [i, j] = agent.path[0];
      const c = grid.center(i, j);
      const dx = c.x - p.x, dz = c.z - p.z;
      const dy = agent === player && (S.location==='mountain'||S.location==='backroads') ? playerGroundY(c.x,c.z)-playerGroundY(p.x,p.z) : 0;
      const d = Math.hypot(dx, dy, dz);
      if (d <= remaining) {
        p.x = c.x; p.z = c.z;
        remaining -= d; moved += d;
        agent.path.shift();
      } else {
        p.x += (dx / d) * remaining; p.z += (dz / d) * remaining;
        moved += remaining; remaining = 0;
      }
    }
    if (!agent.path.length) arrive(agent);
    return moved;
  }
  /** 世界数据变了：正在走的角色立即重新寻路 */
  function invalidatePaths() {
    // 预览中的墙和家具不能挪动正式存档里的角色。
    if (buildMode) return;
    for (const a of [player, cat, hen]) {
      if (a === player && S.location !== 'yard') continue;
      if (a === cat && S.catWater) continue; // 浇水路线按新格网重算，不把猫挪到附近格。
      if (a.goal) {
        const r = plan(a);
        if (a === hen && !r?.reached) {
          if (a.goal?.henEave) endHenEave('route-blocked');
          else { a.goal = null; a.path = []; }
        }
      }
      else {
        if (a === hen) continue; // 鸡留在原地，不吸附到屋内或院外。
        // 站在被封住的格子上（比如原来的门洞）：挪到最近的可走格
        const p = posOf(a);
        const [i, j] = gridA.cellOf(p.x, p.z);
        if (!gridA.walkable(i, j)) {
          const n = gridA.nearestWalkable(i, j);
          if (n) { const c = gridA.center(...n); p.x = c.x; p.z = c.z; }
        }
      }
    }
  }

  function feedReached() {
    if (!S.poultry.feedPending) return;
    S.poultry.feedPending = false;
    S.poultry.fedCount += 1;
    henFeedQuiet = henPause = 2.5;
    if (henPeckTrial && henFigure) henFeedRemaining = HEN_FEED_DISPLAY_SECONDS;
    if (S.location === 'yard') message("母鸡凑过来，啄了两口米。", 'ok');
    savePoultry('hen-fed');
  }

  function eavePointSafe(x, z) {
    if (!inPoultryYard(S.world, x, z) || zoneAt(S.world.house, x, z) != null) return false;
    if (henEaveWorldVersion !== worldVersion) {
      const door = S.world.doors.find(d => d.id === 'd_front');
      const segment = door && wallSegments(S.world.house).find(s => s.id === door.wallId);
      henEaveDoor = segment && { x: (segment.x0 + segment.x1) / 2, z: (segment.z0 + segment.z1) / 2, axis: segment.axis };
      henEaveWorldVersion = worldVersion;
    }
    if (henEaveDoor) {
      const dx = Math.abs(x - henEaveDoor.x), dz = Math.abs(z - henEaveDoor.z);
      const along = henEaveDoor.axis === 'x' ? dx : dz;
      const across = henEaveDoor.axis === 'x' ? dz : dx;
      if (along < 1.05 && across < 2.15) return false;
    }
    if (distanceToYardSegment(x, z, RABBIT_ROUTE.entry, RABBIT_ROUTE.stop) < 1.15) return false;
    if (rabbitRun && distanceToYardSegment(x, z, rabbitRun.position) < 1.05) return false;
    if ([dogArea?.sites?.[DOG_REST.bed], dogArea?.sites?.[DOG_REST.veranda], (!dogOuting || dogOuting.loc === 'yard') ? S.dog : null]
        .some(p => p && distanceToYardSegment(x, z, p) < 1.05)) return false;
    return distanceToYardSegment(x, z, S.cat) >= .65 && distanceToYardSegment(x, z, S.world.catSpot) >= .85;
  }

  const eaveGrid = () => henEaveRouteGrid(chickenYard(), eavePointSafe);
  const eaveAudience = () => started && ctx.mode === 'playing' && !document.hidden && !buildMode && !exteriorMode
    && S.location === 'yard' && !roomAt(S.world.house, S.player.x, S.player.z)
    && S.timeOfDay === 'day' && lightAt(S.gameTime) === 'day';

  function endHenEave(reason) {
    if (!henEaveRun) return;
    henEaveRun = null;
    henEaveReason = reason;
    if (hen.goal?.henEave) { hen.goal = null; hen.path = []; }
  }

  function exactEaveRoute(point) {
    const grid = eaveGrid();
    return grid.walkable(...grid.cellOf(point.x, point.z)) && findPath(grid, S.poultry.hen, point).reached;
  }

  function leaveHenEave(reason) {
    const r = henEaveRun;
    if (!r || r.phase === 'leaving') return;
    if (hen.goal?.henEave) { hen.goal = null; hen.path = []; }
    if (!exactEaveRoute(r.home)) { endHenEave('route-blocked'); return; }
    r.phase = 'leaving'; henEaveReason = reason;
    setGoal(hen, { ...r.home, henEave: true, stepToCellCenter: true, onArrive: () => {
      if (henEaveRun === r) { endHenEave(reason === 'waited' ? 'finished' : reason); henPause = 1.1; }
    } });
  }

  function beginHenEave(due) {
    const flock = S.poultry;
    const [i, j] = gridA.cellOf(flock.hen.x, flock.hen.z);
    const home = gridA.center(i, j);
    const r = { day: due.day, phase: 'claiming', home, remaining: HEN_EAVE_WAIT_SEC, cueDone: false, cueUntil: 0 };
    henEaveRun = r;
    henEaveReason = 'claiming';
    // Claim the day before moving or making a sound. Reload restores only this mark, never the event.
    flock.lastEaveVisitDay = due.day;
    saver.flush('hen-eave-claimed').then(saved => {
      if (henEaveRun !== r || S.poultry !== flock) return;
      if (!saved) { endHenEave('save-failed'); return; }
      if (!eaveAudience() || flock.feedPending || !exactEaveRoute(HEN_EAVE)) { endHenEave('skipped'); return; }
      r.phase = 'approaching'; henEaveReason = 'approaching';
      setGoal(hen, { ...HEN_EAVE, henEave: true, stepToCellCenter: true, onArrive: () => {
        if (henEaveRun !== r) return;
        if (!eaveAudience() || !eavePointSafe(HEN_EAVE.x, HEN_EAVE.z)) { leaveHenEave('left-quietly'); return; }
        r.phase = 'waiting'; henEaveReason = 'waiting';
      } });
    }, () => { if (henEaveRun === r) endHenEave('save-failed'); });
  }

  function keepHenEave(dt) {
    const r = henEaveRun;
    if (!r) return;
    if (S.poultry.feedPending) { endHenEave('fed'); return; }
    if (r.phase === 'claiming') {
      if (!eaveAudience()) endHenEave('left-quietly');
      return;
    }
    if (hen.goal?.henEave && !eaveGrid().walkable(...(hen.path[0] || gridA.cellOf(hen.goal.x, hen.goal.z)))) {
      endHenEave('route-blocked'); return;
    }
    if (r.phase === 'leaving') return;
    if (!eaveAudience() || !eaveGrid().walkable(...gridA.cellOf(HEN_EAVE.x, HEN_EAVE.z))) {
      leaveHenEave('left-quietly'); return;
    }
    if (r.phase === 'waiting') {
      r.remaining -= dt;
      if (r.remaining <= 0) leaveHenEave('waited');
    }
  }

  function henNightPointSafe(x,z) {
    return inPoultryYard(S.world, x, z) && Math.hypot(x-NEST.x,z-NEST.z)>=.49
      && ((dogOuting && dogOuting.loc !== 'yard') || Math.hypot(x-S.dog.x,z-S.dog.z)>.45)
      && (!S.poultry.chick || Math.hypot(x-(chickFigure?.position.x ?? CHICK_SPOT.x),z-(chickFigure?.position.z ?? CHICK_SPOT.z))>.32)
      && Math.hypot(x-S.cat.x,z-S.cat.z)>.35;
  }
  function nightHenRoute(point, arrived) {
    const from=S.poultry.hen;
    // 鸡舍有独立矮门通路，夜间再查窝沿与实际动物。
    const clear=henNightPointSafe;
    const route=findPath(chickenYard(),from,point);
    if (!poultryPoint(from.x,from.z) || !poultryPoint(point.x,point.z) || !route.reached) return false;
    let prev=from;
    for (const cell of route.cells) {
      const next=gridA.center(...cell),n=Math.max(1,Math.ceil(Math.hypot(next.x-prev.x,next.z-prev.z)/.04));
      for(let i=0;i<=n;i++)if(!clear(prev.x+(next.x-prev.x)*i/n,prev.z+(next.z-prev.z)*i/n))return false;
      prev=next;
    }
    setGoal(hen,{...point,henNight:true,onArrive:arrived});return true;
  }

  function stepHenNight(dt) {
    const night=lightAt(S.gameTime)==='night';
    const outside=S.location==='yard' && !roomAt(S.world.house,S.player.x,S.player.z);
    const before=henNight.phase;
    const isNight=observeHenNight(henNight,{night,outside,player:S.player,
      near:Math.hypot(S.player.x-S.poultry.hen.x,S.player.z-S.poultry.hen.z)<2.2,
      feed:S.poultry.feedPending,approached:henAttention.triggered,dt});
    if (S.location !== 'yard') {
      // 跨场坐标不能算作从堂屋出门，也不能累加成院内脚步。
      henNight.wasOutside = henNight.lastPlayer = null;
      henNight.movedBefore = 0;
    }
    if(!isNight){
      if(hen.goal?.henNight){hen.goal=null;hen.path=[];henPause=.3;}
      return false;
    }
    endHenEave('night');
    if(before==='day' && hen.goal){hen.goal=null;hen.path=[];}
    // 主动撒米沿原路径和原结算；醒来站稳后才出发。
    if(S.poultry.feedPending || henFeedRemaining>0){
      if(henNight.phase==='waking' && henNight.wait>0)return true;
      henNight.phase='feeding';return false;
    }
    if(henNight.phase==='feeding')henNight.phase='returning';
    if(henNight.phase==='settling'){
      henNight.phase='sleeping';henNight.reason='quiet';henNight.movedBefore=0;return true;
    }
    if(henNight.phase==='sleeping')return true;
    if(henNight.phase==='waking'){
      if(henNight.wait>0)return true;
      henNight.phase=outside?'pacing':'returning';henNight.wait=0;
    }
    if(henNight.phase==='pacing' && !outside){
      if(hen.goal?.henNight){hen.goal=null;hen.path=[];}
      henNight.phase='returning';
    }
    if(hen.goal?.henNight){
      const p=S.poultry.hen,x=p.x,z=p.z;
      const next=hen.path[0]?gridA.center(...hen.path[0]):hen.goal;
      const length=Math.hypot(next.x-x,next.z-z),step=Math.min(length,.12*dt);
      const tx=length?x+(next.x-x)*step/length:x,tz=length?z+(next.z-z)*step/length:z;
      if(!poultryPoint(tx,tz)||!henNightPointSafe(tx,tz)){
        hen.goal=null;hen.path=[];henNight.phase='sleeping';henNight.reason='path-blocked';return true;
      }
      const distanceM=stepAgent(hen,dt,.12)||0;
      henMotion={distanceM,dx:p.x-x,dz:p.z-z};return true;
    }
    if(henNight.wait>0)return true;
    if(henNight.phase==='pacing'){
      if(henNight.paceIndex>=HEN_NIGHT_PACES.length){henNight.phase='returning';}
      else{
        const target=HEN_NIGHT_PACES[henNight.paceIndex++];
        if(nightHenRoute(target,()=>{henNight.wait=1;}))return true;
        henNight.wait=1;return true;
      }
    }
    if(henNight.phase==='returning'){
      if(Math.hypot(S.poultry.hen.x-HEN_ROOST.x,S.poultry.hen.z-HEN_ROOST.z)<.06){
        henNight.phase='sleeping';henNight.reason='quiet';henNight.movedBefore=0;return true;
      }
      if(!nightHenRoute(HEN_ROOST,()=>{henNight.phase='settling';henNight.reason='quiet';henNight.movedBefore=0;})){
        // 布局临时阻路就安静停在可站处，保持真实坐标，不吸附进鸡窝。
        henNight.phase='sleeping';henNight.reason='roost-blocked';
      }
      return true;
    }
    return true;
  }

  function stepHen(dt) {
    henFeedQuiet = Math.max(0, henFeedQuiet - dt);
    const outside=S.location==='yard'&&!roomAt(S.world.house,S.player.x,S.player.z);
    observeHenAttention(henAttention,{dt,active:started&&ctx.mode==='playing'&&!document.hidden,
      outside,player:S.player,hen:S.poultry.hen,
      quiet:!!henEaveRun||S.poultry.feedPending||henFeedQuiet>0||henFeedRemaining>0
        ||(lightAt(S.gameTime)==='night'&&henNight.phase!=='sleeping')});
    if (S.location !== 'yard') henAttention.lastPlayer = henAttention.lastDistance = null;
    if(henAttention.triggered&&S.timeOfDay!=='night'&&lightAt(S.gameTime)!=='night')sfxRaw.play('henYardCall','action');
    if(stepHenNight(dt))return;
    // 留下原目标和路径，短暂停步看人后接着原来的路走。
    if(henAttention.phase==='watching')return;
    keepHenEave(dt);
    const beforeX = S.poultry.hen.x, beforeZ = S.poultry.hen.z;
    const distanceM = hen.goal ? (stepAgent(hen, dt, .12) || 0) : 0;
    henMotion = { distanceM, dx: S.poultry.hen.x - beforeX, dz: S.poultry.hen.z - beforeZ };
    if (hen.goal || henEaveRun) return;
    henPause -= dt;
    if (henFeedRemaining > 0) henFeedRemaining = Math.max(0, henFeedRemaining - dt);
    if (henPause > 0) return;
    const flock = S.poultry;
    if (flock.feedPending) {
      const start = gridA.cellOf(flock.hen.x, flock.hen.z);
      const target = gridA.cellOf(FEED_SPOT.x, FEED_SPOT.z);
      if (start[0] === target[0] && start[1] === target[1]) {
        feedReached();
        // 同一格再次撒米时也留足三啄；.9 秒是原寻路的重试等待。
        if (henFeedRemaining > 0) return;
      } else if (henYardReaches(FEED_SPOT)) {
        setGoal(hen, { ...FEED_SPOT, onArrive: feedReached });
      }
      henPause = .9;
      return;
    }
    const due = !saveFrozen && eaveAudience() && poultry?.describeHen(HEN_ID)?.status === 'ready'
      ? dueHenEaveVisit(S.gameTime, flock.lastEaveVisitDay) : null;
    if (due && exactEaveRoute(HEN_EAVE)) { beginHenEave(due); return; }
    const next = FORAGE_SPOTS[flock.forageIndex % FORAGE_SPOTS.length];
    flock.forageIndex = (flock.forageIndex + 1) % FORAGE_SPOTS.length;
    henPause = 1.6 + flock.forageIndex * .35;
    if (henYardReaches(next)) setGoal(hen, next);
  }

  function canTouchDogAt(x = S.player.x, z = S.player.z) {
    return S.location === 'yard' && !dogOuting && !buildMode && canReachDog(S.world, gridA, dogArea?.grid, { x, z }, S.dog);
  }

  const dogTours = makeDogWander(DOG_VILLAGE_DESTINATIONS, trip=>createDogVillageRoute(trip,{
    habitat:dogArea,world:S.world,zone:zoneOf,grids:{stream:gridB,market:gridMarket,mountain:gridMountain},backroads:backroads.regions,
  }));
  function postponeDogOuting(id,time) {
    const today=Math.floor(time/1440)+':';
    S.dog.outingNotBefore=Object.fromEntries(Object.entries(S.dog.outingNotBefore??{}).filter(([key])=>key.startsWith(today)));
    S.dog.outingNotBefore[id]=time+3;
    S.dog.skippedOuting=null;
    if(!saveFrozen)saver.flush('dog-outing-wait');
  }
  function stepDogOuting(dt) {
    if (!dogRoamEnabled || !dogArea) return false;
    const dog=S.dog, time=S.gameTime;
    let candidate=dogTours.observe(dog.outingSeed,time,worldVersion,dog.outingNotBefore);
    const opening = candidate && dogOuting?.id!==candidate.id;
    // 看完或摸完再出门；旧档里已取消的这一趟也改为等待，不整趟作废。
    if (opening && (buildMode || panelId===DOG_ID || player.goal?.dog || petRun || dogResponse(dog,time).alert
        || candidate.id===dog.skippedOuting)) {
      postponeDogOuting(candidate.id,time);candidate=null;
    }
    const here=candidate?.id===dogCompletedOuting ? null:candidate;
    if (!here && dogOuting) {
      // 终点落回真实狗窝或檐下。大步快进不会补播跨过的叫声。
      const last=dogTours.timetable(dog.outingSeed,Math.floor(dogOuting.startedAt/1440),worldVersion,dog.outingNotBefore)
        .find(x=>x.id===dogOuting.id)?.stages.at(-1);
      if (last?.loc==='yard') {
        const spot=Object.values(dogArea.sites).filter(Boolean).find(p=>Math.hypot(p.x-last.last.x,p.z-last.last.z)<.025);
        if (spot) Object.assign(dog,spot);
      }
      dogCompletedOuting=dogOuting.id;dogPlanKey='';dogPath=[];dogTarget=null;
    }
    if (here && opening && here.loc==='yard' && time-here.startedAt<.36 && Math.hypot(dog.x-here.x,dog.z-here.z)>.68) {
      postponeDogOuting(here.id,time);
      dogOuting=null;dogSoundCursor=time;return false;
    }
    if(here) {
      if (opening && !saveFrozen) saver.flush('dog-outing');
      if(panelId===DOG_ID)closePanel();
      dogPath=[];dogTarget=null;
      if(here.loc==='yard') {
        // 仅院内路径同步旧位置，外景坐标与旧院内档位分开。
        const old=dogOuting;
        const yaw=old?.loc==='yard' && old.id===here.id ? dog.yaw : here.yaw;
        const d=Math.atan2(Math.sin(here.yaw-yaw),Math.cos(here.yaw-yaw));
        const next=Math.max(-dt*10,Math.min(dt*10,d));
        Object.assign(dog,{x:here.x,z:here.z,yaw:yaw+next,site:null});
      }
      dogPose=here.walking?'walking':'sniffing';
    }
    const before=dogSoundCursor;
    dogSoundCursor=time;dogOuting=here;
    const calling=here && here.barkAt!=null && before!=null && before<here.barkAt && time>=here.barkAt && time-before<=.24;
    if(calling)dogBarkImageAt=time;
    const volume=before==null?0:barkAtListener(here,before,time,{ ...S.player,loc:S.location,area:S.backroad,
      indoor:S.location==='yard'&&!!roomAt(S.world.house,S.player.x,S.player.z),
      hidden:document.hidden||ctx.mode!=='playing'||buildMode||exteriorMode });
    if(volume && dogLastBark?.id!==here.id) {
      const played=sfxRaw.play('dogBark','action',{ eventKey:here.id,volume });
      dogLastBark={id:here.id,at:time,loc:here.loc,volume,played};
    }
    return !!here;
  }

  function useBoyPet() {
    return !!petVisual?.ready() && boyWalkReady() && S.gender === 'boy';
  }
  function samePetStance(point, x = S.player.x, z = S.player.z) {
    return !!point && Math.hypot(point.x - x, point.z - z) < .025;
  }
  function findBoyPetStance() {
    const dog = S.dog;
    const [ix, iz] = gridA.cellOf(dog.x, dog.z);
    const choices = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const p = gridA.center(ix + i, iz + j);
      const x = p.x - dog.x, z = p.z - dog.z;
      const r = x * camRightH.x + z * camRightH.z;
      const d = x * camFwdH.x + z * camFwdH.z;
      if (r < .49 || r > .61 || d < -.19 || d > .44 || !canTouchDogAt(p.x, p.z)) continue;
      choices.push({ ...p, cost: Math.abs(r - .53) + .65 * Math.abs(d - .16) });
    }
    choices.sort((a, b) => a.cost - b.cost);
    return choices.find(p => findPath(gridA, S.player, p).reached) ?? null;
  }
  function showStandingBoy() {
    petVisual?.showStand();
    if (petHiddenSprite) petHiddenSprite.visible = true;
    petHiddenSprite = null;
  }
  function cancelBoyPet() {
    petRun = null;
    showStandingBoy();
  }
  function petStillPossible() {
    return started && ctx.mode === 'playing' && !document.hidden && !bikeBusy() && !exteriorMode
      && !worldMap.isOpen() && !inventoryView.isOpen() && panelId === DOG_ID && petRun?.dog === S.dog && petStance === petRun.stance && samePetStance(petStance)
      && !player.path.length && !restRequired(S.gameTime) && canTouchDogAt();
  }
  function advanceBoyPet(dt) {
    if (!petRun) return;
    if (!petStillPossible()) { closePanel(); return; }
    // 给伸出的手至少一帧与狗头实际对上，再记为摸到。仅计时到点还不能让狗醒。
    petRun.t = Math.min(petRun.t + dt, petRun.touched ? PET_END : PET_CONTACT);
    if (petRun.t >= PET_END) { cancelBoyPet(); refreshPanel(); }
  }
  function respondToTouch() {
    if (!petDog(S.dog, S.gameTime)) return false;
    dogPose = 'alert'; dogWasAlert = true;
    if (!saveFrozen) saver.flush('pet-dog');
    return true;
  }
  function stepDog(dt) {
    if (!dogArea || stepDogOuting(dt)) return;
    const dog = S.dog, late = restRequired(S.gameTime);
    if (late && dog.awakeUntil != null) dog.awakeSince = dog.awakeUntil = null;
    const alert = dogResponse(dog, S.gameTime).alert;
    if (alert !== dogWasAlert) {
      dogWasAlert = alert;
      if (panelId === DOG_ID) refreshPanel();
    }
    dogPose = alert ? 'alert' : 'resting';
    if (alert || buildMode || player.goal?.dog || petRun) return;
    const desired = preferredDogRest(S.gameTime);
    const sites = dogArea.sites;
    if (panelId === DOG_ID) {
      if (dog.site === desired || !dog.site || !sites[desired]) return;
      closePanel();
    }
    if (dogPlanKey !== desired) {
      dogPlanKey = desired;
      dogPath = []; dogTarget = null;
      for (const name of [desired, desired === DOG_REST.bed ? DOG_REST.veranda : DOG_REST.bed]) {
        const target = sites[name];
        const route = routeForDog(dogArea.grid, S.world, dog, target);
        if (route == null) continue;
        dogTarget = target;
        dogPath = route;
        if (!route.length) dog.site = target.site;
        break;
      }
    }
    if (!dogTarget) return;
    if (!dogPath.length) {
      const delta = Math.atan2(Math.sin(dogTarget.yaw - dog.yaw), Math.cos(dogTarget.yaw - dog.yaw));
      if (Math.abs(delta) > .04) {
        const turn = THREE.MathUtils.clamp(delta, -dt * 9, dt * 9);
        dog.yaw += turn;
        dogTravel += Math.abs(turn) * .12;
        dogPose = 'walking';
      } else {
        dog.yaw = dogTarget.yaw;
        if (dog.site !== dogTarget.site) { dog.site = dogTarget.site; if (!saveFrozen) saver.flush('dog-rest'); }
      }
      return;
    }
    const next = dogPath[0], dx = next.x - dog.x, dz = next.z - dog.z;
    const len = Math.hypot(dx, dz);
    if (len < .001) { dogPath.shift(); return; }
    const forward = Math.atan2(dx, dz);
    const delta = Math.atan2(Math.sin(forward - dog.yaw), Math.cos(forward - dog.yaw));
    const turn = THREE.MathUtils.clamp(delta, -dt * 10, dt * 10);
    dogPose = 'walking';
    dog.yaw += turn;
    if (Math.abs(delta) > .4) { dogTravel += Math.abs(turn) * .12; return; }
    const step = Math.min(len, dt * DOG_SPEED);
    dog.site = null;
    dog.x += dx * step / len;
    dog.z += dz * step / len;
    dogTravel += step;
    if (step === len) dogPath.shift();
  }

  function touchDog() {
    if (!started || ctx.mode !== 'playing' || document.hidden || bikeBusy() || panelId !== DOG_ID
      || worldMap.isOpen() || inventoryView.isOpen() || restRequired(S.gameTime) || !canTouchDogAt() || petRun) return;
    if (!useBoyPet()) {
      if (respondToTouch()) { refreshPanel(); report(); }
      return;
    }
    if (!samePetStance(petStance) || !petStance || dogPose === 'walking' || dogResponse(S.dog, S.gameTime).alert) return;
    haltWalking();
    turnBoy(-camRightH.x, -camRightH.z);
    setFrame(playerObj, 0, 0);
    petRun = { t: 0, touched: false, dog: S.dog, stance: petStance };
    refreshPanel();
  }

  // ---------------- 猫管家：巡游 + 接手做饭 ----------------
  const stove = () => S.world.furniture.find((f) => f.id === 'stove');
  /** 区域：房间 id / 'veranda' / null（屋外）。交互要求"同一个区域"，不是只分屋内屋外 */
  const zoneOf = (x, z) => zoneAt(S.world.house, x, z);
  /** 交互范围：1.2 m 内，而且目标与角色在同一个区域（隔墙、隔房间都不算） */
  const inReachPos = (px, pz, ox, oz) => Math.hypot(px - ox, pz - oz) <= INPUT.interactRadiusM && zoneOf(px, pz) === zoneOf(ox, oz);
  const reachGoalFor = (ox, oz, extra = {}) => ({ x: ox, z: oz, radius: INPUT.interactRadiusM, accept: (x, z) => zoneOf(x, z) === zoneOf(ox, oz), ...extra });
  /** 玩家侧：脚在哪个区域就只认那个区域的物件（去溪边时院子里的东西点不到） */
  const inReach = (px, pz, ox, oz) => inReachPos(px, pz, ox, oz);
  const reachGoal = (ox, oz, extra = {}) => reachGoalFor(ox, oz, extra);
  let catRehearsal = false, catWaterWork = null, mealRouteCheck = null;
  let catWaterLast = null;
  let catDuty=null, catTaskText='歇一会儿', catWorkClock=null, catRouteBlocked=null;
  const catSweepSpot={x:3.125,z:-.625};
  const catLitterSpot={x:3.02,z:-1.15,y:.013};
  let catIdleSleep=0;
  function catRestRoute(){
    for(const p of [{x:1.625,z:-.875},{x:1.625,z:-.625},{x:2.125,z:-1.125}]){
      const accept=(x,z)=>catPointOK(x,z)&&zoneOf(x,z)==='veranda'&&Math.hypot(x-p.x,z-p.z)<.14;
      if(!accept(p.x,p.z)||![-.24,0,.24].every(dx=>[-.24,0,.24].every(dz=>catPointOK(p.x+dx,p.z+dz))))continue;
      if(accept(S.cat.x,S.cat.z)||findPath(gridA,S.cat,p).reached)return {...p,radius:.14,accept,stepToCellCenter:true};
    }
    return null;
  }
  const diningTable=()=>S.world.furniture.find(f=>f.id===TABLE_ID);
  const diningFridge=()=>S.world.furniture.find(f=>f.id===FRIDGE_ID);
  const plateHeating=()=>heatPhase(S.mealStorage,S.gameTime)==='warming';
  const potOccupied=()=>!!S.pot.jobId&&!S.pot.delivered;
  function updateMealStorage() {
    if (S.supper.box && S.gameTime>=S.supper.box.until) {
      S.supper.box=null;
      if (started && panelId===TABLE_ID) {mealReceipt=null;refreshPanel();}
    }
    const changes = settleMealStorage(S.mealStorage,S.inventory,S.gameTime,!!diningFridge());
    const plate = S.catRoutine.table;
    if (plate && (changes.moved.some(m=>m.id===plate.jobId) || changes.discarded.some(m=>m.id===plate.jobId))) {
      S.catRoutine.table = null;
    }
    return changes;
  }
  const playerAtHome=()=>S.location==='yard'&&(!!zoneOf(S.player.x,S.player.z)
    || inPoultryYard(S.world,S.player.x,S.player.z));
  const catSaveDay=reason=>{ if(!saveFrozen)saver.flush('cat-day-'+reason); };
  function clearCatRoutinePath() {
    if(!cat.goal?.routine) return;
    cat.goal=null;cat.path=[];cat.plan=[];
  }
  function catPointOK(x,z){return gridA.walkable(...gridA.cellOf(x,z));}
  function catLocalPoint(f,x,z,y=0){
    const yaw=-Math.PI*f.rot/180,co=Math.cos(yaw),si=Math.sin(yaw);
    return {x:f.x+co*x+si*z,z:f.z-si*x+co*z,y,yaw};
  }
  const catTablePoint=f=>catLocalPoint(f,0,-Math.min(.21,f.d*.23),f.h+.003);
  function catSurfaceRoute(f,stoveWork=false) {
    if(!f)return null;
    const corners=footprint(f),origin=stoveWork ? catLocalPoint(f,0,-f.d/2-.18) : catTablePoint(f);
    const target=stoveWork ? catLocalPoint(f,0,-.12,f.h-.024) : catTablePoint(f);
    const accept=(x,z)=>{
      if(!catPointOK(x,z)||zoneOf(x,z)!==zoneOf(f.x,f.z))return false;
      const outside=Math.max(corners.x0-x,0,x-corners.x1,corners.z0-z,z-corners.z1);
      if(outside<.075)return false;
      return Math.hypot(x-origin.x,z-origin.z)<(stoveWork?.25:.59);
    };
    return {x:origin.x,z:origin.z,radius:stoveWork?.25:.60,accept,stepToCellCenter:true,target};
  }
  function catBedRoute(){
    const bed=S.world.furniture.find(f=>f.id===BED_ID);
    if(!bed)return null;
    const side=catLocalPoint(bed,0,-bed.d/2-.44);
    const accept=(x,z)=>catPointOK(x,z)&&roomAt(S.world.house,x,z)==='bedroom'&&Math.hypot(x-side.x,z-side.z)<.34;
    return {x:side.x,z:side.z,radius:.34,accept,stepToCellCenter:true};
  }
  function catMoveFor(key,route,dt){
    if(!route){clearCatRoutinePath();return {blocked:true,moved:0};}
    if(route.accept(S.cat.x,S.cat.z)){
      clearCatRoutinePath();return {arrived:true,moved:0};
    }
    if(cat.goal?.routine!==key||cat.goal.layoutVersion!==worldVersion){
      if(catRouteBlocked?.key===key&&catRouteBlocked.version===worldVersion&&catRouteBlocked.until>S.gameTime)
        return {blocked:true,moved:0};
      clearCatRoutinePath();setGoal(cat,{...route,routine:key,layoutVersion:worldVersion});
      if(!cat.reached){
        clearCatRoutinePath();catRouteBlocked={key,version:worldVersion,until:S.gameTime+2};
        return {blocked:true,moved:0};
      }
    }
    const moved=stepAgent(cat,dt,CAT.walkMps)||0;
    return {moved,arrived:route.accept(S.cat.x,S.cat.z)};
  }
  function catWorkFor(key,seconds,dt){
    if(catWorkClock?.key!==key)catWorkClock={key,elapsed:0};
    catWorkClock.elapsed+=dt;
    return Math.min(1,catWorkClock.elapsed/seconds);
  }
  function catWaterTip(bed) {
    const dx=S.cat.x-bed.x,dz=S.cat.z-bed.z;
    const x=bed.x+Math.max(-bed.w/2+.09,Math.min(bed.w/2-.09,dx));
    const z=bed.z+Math.max(-bed.d/2+.09,Math.min(bed.d/2-.09,dz));
    return {x,y:.09,z};
  }

  const autoMealsOn = () => S.settings.catAutoMeals !== false;
  function refreshCatPanels() {
    if (panelId === 'cat' || panelId === TABLE_ID || gardenBed(panelId)) refreshPanel();
  }
  function answerCatMeal(key, yes) {
    if (!started || ctx.mode !== 'playing' || buildMode || document.hidden || !allowRestoredCook
        || saveFrozen || saveError || !autoMealsOn()
        || !replyCatMeal(S.catRoutine,key,S.gameTime,yes,playerAtHome())) return;
    if (yes) message('阿粟：好，我来准备。','info');
    catSaveDay('meal-answer');
    refreshCatPanels();
    syncCatMealCard();
  }
  function stepCatDay(dt, canWork) {
    if (!canWork || document.hidden) return 0;
    if(catDuty&&catDuty.kind!=='sleep'||catHasPot()||S.catWater||S.catRoutine.carry)catIdleSleep=0;
    catDuty = null;
    const routine = S.catRoutine;
    if (catRehearsal) return stepAgent(cat,dt,CAT.walkMps)||0;
    // 先处理玩家交来的锅和派单，再做日常。未开锅的待办可以取消。
    if (catHasPot()) {
      const st = stove(), work = catWorkState();
      if (work.phase === 'working') {
        clearCatRoutinePath();
        catTaskText = '正在灶边做饭';
        catDuty = {kind:'cook',target:catSurfaceRoute(st,true)?.target};
        return 0;
      }
      if (work.phase === 'walking') {
        catTaskText = '正往灶台走';
        const route = mealStoveRoute();
        return catMoveFor('assigned-pot',route,dt).moved;
      }
      if (!catBedtime(S.gameTime)) { catTaskText = '灶台过不去，这锅先等等'; return 0; }
    }
    if (S.catWater && !catBedtime(S.gameTime) && !restRequired(S.gameTime)) {
      catTaskText = '去菜畦浇水';
      return stepCatWater(dt);
    }
    const restored = stepRestoredCook(dt);
    if (restored !== null) {
      catTaskText = '去做你托我做的蛋炒饭';
      return restored;
    }
    if (routine.carry) {
      const plate = routine.carry;
      const key = 'serve:'+plate.jobId;
      const route = catSurfaceRoute(diningTable());
      const travel = catMoveFor(key,route,dt);
      if (!travel.blocked) {
        catTaskText = '正端菜去饭桌';
        catDuty = {kind:'carry',dish:plate.output};
        if (travel.arrived && travel.moved <= 1e-7) {
          const progress = catWorkFor(key,.95,dt);
          catDuty = {kind:'serve',target:route.target,dish:plate.output,progress};
          if (progress >= 1 && markCatMealServed(routine,plate.jobId)) {
            const once = plate.jobId+':table';
            if (!ledgerHas(once)) {
              S.inventory[plate.output] += 1;
              rememberTableMeal(S.mealStorage,plate.jobId,plate.output,S.gameTime);
              S.ledger.push(once);
            }
            catWorkClock = null;
            catDuty = null;
            catTaskText = '饭已经上桌';
            if (playerAtHome()) message('阿粟：饭端上桌了。','ok',[[plate.output,1]]);
            catSaveDay('meal-served');
            refreshCatPanels();
          }
        }
        return travel.moved;
      }
      if (!catBedtime(S.gameTime)) { catTaskText = '饭做好了，桌边过不去'; return 0; }
    }
    if (catBedtime(S.gameTime)) {
      let travel = catMoveFor('bed',catRestRoute()??catBedRoute(),dt);
      if (travel.blocked) {
        const p = {x:1.625,z:2.875};
        travel = catMoveFor('bed-fallback',{...p,radius:.48,stepToCellCenter:true,
          accept:(x,z)=>catPointOK(x,z)&&roomAt(S.world.house,x,z)==='hall'&&Math.hypot(x-p.x,z-p.z)<.48},dt);
      }
      catTaskText = travel.arrived ? '在垫子上睡觉' : travel.blocked ? '睡觉的地方过不去，先歇一会儿' : '正去垫子上睡觉';
      if (travel.arrived && travel.moved <= 1e-7 || travel.blocked && roomAt(S.world.house,S.cat.x,S.cat.z)) {
        catDuty = {kind:'sleep',target:{x:S.cat.x-.45,z:S.cat.z-.85}};
      }
      return travel.moved;
    }
    const active = currentCatMeal(routine,S.gameTime);
    if (autoMealsOn() && allowRestoredCook && !saveFrozen && !saveError && !routine.carry
        && !S.catCookRequest && !potOccupied() && !plateHeating() && active
        && catMealCanStart(routine,active.slot.key,S.gameTime,playerAtHome())) {
      const recipe = active.slot.recipes.find(id=>hasRecipe(id));
      if (!recipe) {
        if (active.plan.reason !== 'ingredients') {
          active.plan.reason = 'ingredients';
          catSaveDay('ingredients');
          refreshCatPanels();
        }
      } else {
        const route = catSurfaceRoute(stove(),true), tableRoute = catSurfaceRoute(diningTable());
        if (route && tableRoute && canCarryFromStove(route,tableRoute)) {
          const travel = catMoveFor('meal:'+active.slot.key,route,dt);
          if (!travel.blocked) {
            catTaskText = '去灶台准备'+active.slot.title;
            if (travel.arrived && travel.moved <= 1e-7) cook.start(recipe,true,null,active.slot.key);
            return travel.moved;
          }
        }
      }
    }
    const chore = CAT_DUTIES.find(d=>catMinute(S.gameTime)>=d.at&&!routine.chores[d.id]);
    if (chore) {
      let route,target,job;
      if (chore.id === 'sweep') {
        route={...catSweepSpot,radius:.23,stepToCellCenter:true,
          accept:(x,z)=>catPointOK(x,z)&&zoneOf(x,z)==='veranda'&&Math.hypot(x-catSweepSpot.x,z-catSweepSpot.z)<.23};
        target=catLitterSpot;
      } else if (chore.id === 'water') {
        for (const bed of GARDEN_BEDS) {
          const order=makeCatWatering(S.garden,bed.id,S.gameTime);
          if (!order.ok) continue;
          const candidate=catWaterRoute(bed);
          if (!candidate || (!candidate.accept(S.cat.x,S.cat.z) && !findPath(gridA,S.cat,candidate).reached)) continue;
          route=candidate;job=order.job;target=bed;break;
        }
      } else {
        route=catSurfaceRoute(diningTable());target=route?.target;
      }
      const key='chore:'+routine.choreDay+':'+chore.id+':'+(job ? job.bedId+':'+job.plantedAt+':'+job.stage : '');
      const travel=catMoveFor(key,route,dt);
      if (travel.blocked) {
        routine.chores[chore.id]='skipped';catWorkClock=null;catSaveDay('chore-skipped');return 0;
      }
      catTaskText=(travel.arrived?'正在':'准备')+chore.title;
      if (travel.arrived && travel.moved<=1e-7) {
        const progress=catWorkFor(key,chore.seconds,dt);
        catDuty={kind:chore.id,progress,target:chore.id==='water'?catWaterTip(target):target};
        if (progress>=1) {
          const ok=!job||finishCatWatering(job,S.garden,S.gameTime).ok;
          routine.chores[chore.id]=ok?'done':'skipped';
          catWorkClock=null;catDuty=null;catSaveDay('chore-done');
          if (job && panelId === job.bedId) refreshPanel();
        }
      }
      return travel.moved;
    }
    // 收工后从桌边走开；新锅、浇菜与饭点在上面优先接手。
    const restRoute=catRestRoute();
    const resting=restRoute&&catMoveFor('idle-rest',restRoute,dt);
    catIdleSleep=resting?.arrived&&resting.moved<=1e-7?catIdleSleep+dt:0;
    if(catIdleSleep>5)catDuty={kind:'sleep',target:{x:S.cat.x-.45,z:S.cat.z-.85}};
    catTaskText = active?.plan.answer === 'asking' && active.plan.status === 'scheduled' ? '在等你回话'
      : active?.plan.status === 'scheduled' && active.plan.reason === 'ingredients' ? '这顿还缺食材'
      : catDuty?.kind==='sleep' ? '在檐下打盹' : resting?.arrived ? '歇一会儿' : resting?.blocked || !resting ? '在这里歇一会儿' : '收拾好了，回去歇脚';
    return resting?.moved || 0;
  }
  function canCarryFromStove(from,to) {
    const cell=gridA.cellOf(S.cat.x,S.cat.z).join(':');
    if (mealRouteCheck?.version !== worldVersion || !mealRouteCheck.ok && mealRouteCheck.cell !== cell) {
      const center = {x:from.x,z:from.z,radius:from.radius,accept:from.accept};
      const entry = findPath(gridA,S.cat,center);
      const last = entry.cells.at(-1);
      mealRouteCheck = {version:worldVersion,cell,ok:!!(entry.reached && last && findPath(gridA,gridA.center(...last),to).reached)};
    }
    return mealRouteCheck.ok;
  }
  const hasRecipe = id => Object.entries(RECIPES[id].ingredients).every(([key,count])=>S.inventory[key]>=count);
  function mealStoveRoute() {
    const st = stove();
    if (S.pot.routineMeal) return catSurfaceRoute(st,true);
    return st ? reachGoal(st.x,st.z,{stepToCellCenter:true,accept:(x,z)=>catPointOK(x,z)&&inReach(x,z,st.x,st.z)}) : null;
  }
  function requestCatPanelCook() {
    if (panelId !== 'cat' || ctx.mode !== 'playing' || buildMode || S.location !== 'yard' || catBedtime(S.gameTime)
        || !allowRestoredCook || saveFrozen || saveError || !restoredKitchenFree() || S.catCookRequest || !hasRecipe('friedRice')) return;
    clearCatRoutinePath();
    S.catCookRequest = {recipeId:'friedRice',requestedAt:S.gameTime};
    catSaveDay('requested');
    refreshPanel();
  }
  function resetCatDayRuntime() {
    catDuty=null;catWorkClock=null;catRouteBlocked=null;catWaterWork=null;mealRouteCheck=null;catRehearsal=false;
    catTaskText='歇一会儿';cat.goal=null;cat.path=[];cat.plan=[];
  }
  let allowRestoredCook = false;
  const catAtRestoredStove = st => !!st && gridA.walkable(...gridA.cellOf(S.cat.x,S.cat.z))
    && inReach(S.cat.x,S.cat.z,st.x,st.z);
  const restoredKitchenFree = () => !S.catWater && !potOccupied() && !plateHeating();
  function stopRestoredCookPath() {
    if (cat.goal?.restoredCook) { cat.goal = null; cat.path = []; cat.plan = []; }
  }
  function clearRestoredCook() {
    S.catCookRequest = null;
    stopRestoredCookPath();
  }
  function stepRestoredCook(dt) {
    const order = S.catCookRequest;
    if (!order || !allowRestoredCook || saveFrozen || saveError || document.hidden
        || S.location !== 'yard' || !restoredKitchenFree()) {
      stopRestoredCookPath();
      return null;
    }
    if (!validRestoredCook(order,S.gameTime)) return null;
    if (S.inventory.rice < 1 || S.inventory.egg < 1) { stopRestoredCookPath(); return null; }
    const st = stove();
    if (catAtRestoredStove(st)) { cook.start('friedRice', true, order); return 0; }
    if (!st || !gridA.walkable(...gridA.cellOf(S.cat.x,S.cat.z))) return 0;
    if (cat.goal?.restoredCook !== order || cat.goal.layoutVersion !== worldVersion) {
      setGoal(cat, reachGoal(st.x,st.z,{stepToCellCenter:true,restoredCook:order,layoutVersion:worldVersion}));
    }
    if (!cat.reached) return 0;  // 不走未到灶边的替代路径，等布置变化或玩家取消。
    const moved = stepAgent(cat,dt,CAT.walkMps) || 0;
    if (catAtRestoredStove(st)) cook.start('friedRice', true, order);
    return moved;
  }
  const catHasPot = () => S.pot.owner === 'cat' && !!S.pot.jobId && !S.pot.delivered && S.pot.stage < 4;
  function stopCatWaterPath() {
    if (!cat.goal?.waterJob) return;
    cat.goal = null; cat.path = []; cat.plan = [];
  }
  function clearCatWater(outcome, details = {}) {
    const job = S.catWater;
    if (!job) return false;
    catWaterLast = { bedId:job.bedId, stage:job.stage, outcome, time:S.gameTime, ...details };
    S.catWater = null;
    catWaterWork = null;
    stopCatWaterPath();
    return true;
  }
  function saveCatWater(reason) {
    if (gardenBed(panelId)) refreshPanel();
    report();
    if (!saveFrozen) saver.flush(`cat-water-${reason}`).then(saved => {
      if (saved || !saveError) return;
      message("浇水没存上。点「重试保存」。", 'bad');
      renderButtons();
    });
  }
  function catWaterRoute(bed) {
    const accept = gardenApproach(bed);
    return accept && { x:bed.x, z:bed.z, radius:Math.hypot(bed.w,bed.d)/2+GARDEN_REACH, accept, stepToCellCenter:true };
  }
  function stepCatWater(dt) {
    const job = S.catWater;
    if (catBedtime(S.gameTime) || restRequired(S.gameTime) || document.hidden) { stopCatWaterPath(); return 0; }
    const bed = gardenBed(job.bedId);
    const route = bed && catWaterRoute(bed);
    const failRoute = () => {
      clearCatWater('blocked');
      if (panelId === job.bedId) message("阿粟绕不过去，这畦没浇。", 'info');
      saveCatWater('blocked');
      return 0;
    };
    if (!route || !gridA.walkable(...gridA.cellOf(S.cat.x,S.cat.z))) return failRoute();
    const catStart = { ...(cat.goal?.waterStart ?? S.cat) };
    let distance = 0;
    if (!route.accept(S.cat.x,S.cat.z)) {
      if (cat.goal?.waterJob !== job || cat.goal.layoutVersion !== worldVersion) {
        setGoal(cat, { ...route, waterJob:job, waterStart:catStart, layoutVersion:worldVersion });
        if (!cat.reached) return failRoute();
      }
      distance = stepAgent(cat,dt,CAT.walkMps) || 0;
      if (!route.accept(S.cat.x,S.cat.z)) return distance;
    }
    if (distance > 1e-7) return distance;
    if (catWaterWork?.job !== job) catWaterWork={job,elapsed:0};
    catWaterWork.elapsed+=dt;
    catTaskText='正在给菜浇水';
    catDuty={kind:'water',target:catWaterTip(bed)};
    if (catWaterWork.elapsed < 2.4) return 0;
    const result = finishCatWatering(job,S.garden,S.gameTime);
    clearCatWater(result.ok ? 'cat' : 'expired', result.ok ? {
      savedMinutes:result.savedMinutes, arrival:{...S.cat}, catStart,
    } : {});
    if (result.ok && panelId === bed.id) message("阿粟浇过这畦了。", 'ok');
    saveCatWater(result.ok ? 'done' : 'expired');
    return distance;
  }
  function rabbitSpaceSafe() {
    const fixed = [NEST, ...FORAGE_SPOTS, FEED_SPOT, CHICK_SPOT, S.poultry.hen, (!dogOuting || dogOuting.loc==='yard') ? S.dog : null, S.cat].filter(Boolean);
    return routeIsSafe(RABBIT_ROUTE, { bounds: S.world.bounds,
      walkable: (x,z) => !!gridA?.walkable(...gridA.cellOf(x,z)),
      animals: fixed,
      blocked: (x,z,radius) => {
        if (S.world.furniture.some(f => {const b=footprint(f);return x>b.x0-radius&&x<b.x1+radius&&z>b.z0-radius&&z<b.z1+radius;})) return true;
        if (GARDEN_BEDS.some(bed => {const b=gardenRect(bed);return x>b.x0-radius&&x<b.x1+radius&&z>b.z0-radius&&z<b.z1+radius;})) return true;
        return S.world.fences.some(([ax,az,bx,bz]) => {
          const dx=bx-ax,dz=bz-az,t=THREE.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
          return Math.hypot(x-ax-t*dx,z-az-t*dz)<radius+.12;
        });
      },
    });
  }
  function playerOutsideForRabbit() {
    return S.location === 'yard' && !roomAt(S.world.house, S.player.x, S.player.z);
  }
  function rabbitPosition() {
    return rabbitRun?.position || RABBIT_ROUTE.stop;
  }
  function canWatchRabbit() {
    const p=rabbitPosition();
    return !!rabbitRun && rabbitRun.phase === 'watching' && playerOutsideForRabbit()
      && !buildMode && !exteriorMode && Math.hypot(S.player.x-p.x,S.player.z-p.z)<=2.5;
  }
  function reactRabbit() {
    if (!canWatchRabbit()) return false;
    rabbitRun.phase='responding';rabbitRun.phaseTime=0;rabbitRun.responseCount++;
    rabbitLastStatus='responding';
    return true;
  }
  function approachRabbit() {
    if (!rabbitRun || rabbitRun.phase!=='watching' || !playerOutsideForRabbit() || buildMode || exteriorMode) return {ok:false};
    if (canWatchRabbit()) { player.goal=null;player.path=[];return {ok:reactRabbit(),immediate:true}; }
    const point={x:7.125,z:-4.125};
    if (!gridA.walkable(...gridA.cellOf(point.x,point.z))) return {ok:false,reason:'no_viewing_spot'};
    const path=findPath(gridA,S.player,point);
    if (!path.reached) return {ok:false,reason:'unreachable'};
    closePanel();
    setGoal(player,{...point,stepToCellCenter:true,onArrive:()=>{
      if (!rabbitRun) return;
      setCameraFrame('yard',{quiet:true});setViewHeight(5.5,true);reactRabbit();
    }});
    return {ok:player.reached,cells:player.path.length};
  }
  function endRabbit(reason) {
    if (!rabbitRun) return;
    rabbitLastStatus=reason;rabbitRun=null;S.visitors.pending=null;
    if (!saveFrozen) saver.flush('rabbit-ended');
  }
  function stepRabbit(dt) {
    const outside=playerOutsideForRabbit()&&!buildMode&&!exteriorMode;
    if (rabbitRun && S.gameTime>=rabbitRun.expiresAt) endRabbit('expired');
    const next=!rabbitRun&&!rabbitSavePending?S.visitors.next:null;
    const dueNow=next && S.gameTime>=next.at;
    const windowOpen=dueNow && visitWindowOpen(next,S.gameTime);
    const eligible=windowOpen&&outside&&S.timeOfDay==='day'
      &&Math.hypot(S.player.x-RABBIT_ROUTE.stop.x,S.player.z-RABBIT_ROUTE.stop.z)>=1.2&&rabbitSpaceSafe();
    // 玩家回到院里或路线腾空后才消费当天计划；过了窗口不补来访。
    if (windowOpen&&!eligible) rabbitLastStatus='waiting-for-yard';
    const due=dueNow&&(!windowOpen||eligible)?claimDueVisit(S.visitors,S.gameTime):null;
    if (due) {
      const claimedState=S.visitors;
      rabbitLastStatus=eligible?'saving':'missed';rabbitSavePending=true;
      // 来访ID和下次计划先持久化。未写成功，不展示可重放的事件。
      saver.flush('rabbit-claimed').then(saved=>{
        if (S.visitors!==claimedState) return;
        rabbitSavePending=false;
        if (!saved) {rabbitLastStatus='save-failed';S.visitors.pending=null;return;}
        if (S.visitors.lastVisitId!==due.id || !eligible || !playerOutsideForRabbit()
            || Math.hypot(S.player.x-RABBIT_ROUTE.stop.x,S.player.z-RABBIT_ROUTE.stop.z)<1.2
            || buildMode || exteriorMode || S.timeOfDay!=='day' || !visitWindowOpen(due,S.gameTime) || !rabbitSpaceSafe()) {
          rabbitLastStatus='missed';
          S.visitors.pending=null;return;
        }
        rabbitRun={id:due.id,lastClock:S.gameTime,rate:gameMinPerRealSec(),startAt:S.gameTime,expiresAt:S.gameTime+70*gameMinPerRealSec(),phase:'arriving',phaseTime:0,ageMin:0,responseCount:0,position:{...RABBIT_ROUTE.entry},
          yaw:Math.atan2(RABBIT_ROUTE.stop.x-RABBIT_ROUTE.entry.x,RABBIT_ROUTE.stop.z-RABBIT_ROUTE.entry.z),pose:null};
        rabbitLastStatus='arriving';
      });
    }
    if (!rabbitRun) return;
    if (!outside || S.timeOfDay!=='day' || !visitorDaylight(S.gameTime)) {endRabbit('left-unseen');return;}
    const r=rabbitRun,elapsedMin=Math.max(0,S.gameTime-r.lastClock);r.lastClock=S.gameTime;
    const seconds=elapsedMin/r.rate;
    if(seconds>1){endRabbit('time-skipped');return;}
    r.phaseTime+=seconds;r.ageMin+=elapsedMin;
    const incoming=Math.atan2(RABBIT_ROUTE.stop.x-RABBIT_ROUTE.entry.x,RABBIT_ROUTE.stop.z-RABBIT_ROUTE.entry.z);
    if (!rabbitSpaceSafe()) {endRabbit('route-blocked');return;}
    if (r.phase==='arriving'||r.phase==='leaving') {
      const returning=r.phase==='leaving';
      const pose=hopAt(r.phaseTime,returning?RABBIT_ROUTE.stop:RABBIT_ROUTE.entry,returning?RABBIT_ROUTE.entry:RABBIT_ROUTE.stop,{reduceMotion:lessMotion.matches});
      r.position={x:pose.x,z:pose.z};r.pose=pose;r.yaw=incoming+(returning?Math.PI:0);
      if (pose.done) {
        if(returning){endRabbit('departed');return;}
        r.phase='watching';r.phaseTime=0;r.position={...RABBIT_ROUTE.stop};rabbitLastStatus='watching';
      }
    } else if(r.phase==='watching') {
      r.pose={lift:0,phase:0,flight:0,airborne:false};
      if(r.phaseTime>=WATCH_SECONDS || Math.hypot(S.player.x-r.position.x,S.player.z-r.position.z)<1.0) {
        r.phase='turning';r.phaseTime=0;rabbitLastStatus='leaving';
      }
    } else if(r.phase==='responding') {
      r.pose={lift:0,phase:0,flight:0,airborne:false,response:Math.min(1,r.phaseTime/RESPONSE_SECONDS)};
      if(r.phaseTime>=RESPONSE_SECONDS){r.phase='turning';r.phaseTime=0;}
    } else if(r.phase==='turning') {
      const pose=hopAt(r.phaseTime,RABBIT_ROUTE.stop,RABBIT_ROUTE.stop,{turn:true,reduceMotion:lessMotion.matches});
      r.pose=pose;r.yaw=incoming+pose.turnProgress*Math.PI;
      if(pose.done){r.phase='leaving';r.phaseTime=0;}
    }
  }

  // ---------------- 时钟 / 推进（集中在这里） ----------------
  const gameMinPerRealSec = () => (17 * 60) / (vars.get('day_minutes', 24) * 60);
  const walkMinPerM = () => 1 / (CAT.walkMps / gameMinPerRealSec()); // 走 1 米要多少游戏分钟
  const clock = {
    tick(realDt) { this.advance(realDt * gameMinPerRealSec(), 'tick'); },
    advance(min, mode = 'tick', finishingRest = null, quiet = false) {
      if (!Number.isFinite(min) || !(min > 0)) return 0;
      const before = S.gameTime;
      const openBed = gardenBed(panelId);
      const openCropPhase = openBed ? cropState(S.garden, openBed.id, before).phase : null;
      const nearFishingPanel = panelId === FISHING_SPOT.id;
      const beforeSetLine = nearFishingPanel ? setLinePhase(S.fishing, before) : null;
      const after = finishingRest?.endedAt ?? before + min;
      if (after <= before) return 0;
      const priorMarket = panelId === MARKET.spot.id && marketAt(before);
      const nextMarket = priorMarket && marketAt(after);
      const marketChanged = priorMarket && (priorMarket.open !== nextMarket.open || priorMarket.nextOpenAt !== nextMarket.nextOpenAt);
      const wasHeating = plateHeating();
      S.gameTime = after;
      if (Math.floor(before / 1440) !== Math.floor(after / 1440)) {
        trailForage.update(harvestTaken);
        if (panelId === 'trail-basket') refreshPanel();
      }
      const hadBox=!!S.supper.box;
      const {moved:coldMeals,discarded:spoiledMeals} = updateMealStorage();
      if (hadBox && !S.supper.box && started && !quiet && !finishingRest) {
        message('饭盒里的菜放太久，已经不能吃了。','info');
        if (!saveFrozen) saver.flush('lunch-expired');
      }
      const heated = wasHeating && heatPhase(S.mealStorage,after)==='warm';
      if (S.catCookRequest && !validRestoredCook(S.catCookRequest,after)) {
        clearRestoredCook();
        if (panelId === 'cat') refreshPanel();
      }
      const expiredWater = S.catWater && !catWateringStatus(S.catWater,S.garden,after).ok && clearCatWater('expired');
      updateSceneMusic();
      updateAmbient();
      const lightingChanged = setClockLight(!!finishingRest || lightAt(before) !== lightAt(after));
      progressJobs(after - before, mode, !!finishingRest || quiet);
      const events = settlePoultry(S.poultry, S.gameTime);
      if (events.length && !finishingRest && !quiet) {
        savePoultry('yard-' + events.at(-1));
        if (started && S.location === 'yard' && events.includes('hatch')) {
          message("小鸡出壳了，在窝边。", 'ok');
        }
      }
      const deepNightChanged = restRequired(before) !== restRequired(after);
      const bedtimeChanged = canSleep(before) !== canSleep(after);
      if (started && !finishingRest && !quiet) {
        if (coldMeals.length || spoiledMeals.length || heated) {
          if (spoiledMeals.length) message(`冰箱里的剩菜放太久了，扔掉了 ${spoiledMeals.length} 份。`,'info');
          else if (coldMeals.length && playerAtHome()) message(`阿粟把 ${coldMeals.length} 份剩菜收进了冰箱。`,'info');
          if (!saveFrozen) saver.flush('meal-storage-clock');
          if (panelId === FRIDGE_ID || panelId === TABLE_ID || panelId === 'stove') {
            if (mealSelection && mealStock(mealSelection.key) < 1) mealSelection=null;
            const moveFocus = heated && panelId==='stove' && panel.contains(document.activeElement);
            refreshPanel();
            if (moveFocus) panel.querySelector('[data-eat-reheated]:not([disabled])')?.focus({preventScroll:true});
          }
        }
        if (deepNightChanged && restRequired(after)) {
          message("还可以出门。想睡了就回床边。", 'info');
          if (!saveFrozen) saver.flush('deep-night');
        }
        if (deepNightChanged || bedtimeChanged || lightingChanged) renderButtons();
        if (((panelId === BED_ID || panelId === LATE_REST_ID) && bedtimeChanged)
            || (deepNightChanged && (panelId === BED_ID || panelId === 'stove' || openBed))
            || (panelId === VERANDA_NIGHT_ID && (lightingChanged || deepNightChanged))
            || (openBed && openCropPhase !== cropState(S.garden, openBed.id, after).phase)
            || marketChanged
            || (panelId === MOUNTAIN.rest.id && Math.floor(before) !== Math.floor(after))
            || (deepNightChanged && (panelId === BENCH_ID || panelId === DOG_ID))
            || (nearFishingPanel && (lightingChanged || deepNightChanged || beforeSetLine !== setLinePhase(S.fishing, after)))) refreshPanel();
      }
      const dayChanged = tidyCatRoutine(S.catRoutine,after);
      if (started && allowRestoredCook && !saveFrozen && !saveError && !quiet && autoMealsOn()
          && mode === 'tick' && !document.hidden && !buildMode && !catRehearsal) {
        const meal = advanceCatMeal(S.catRoutine,before,after,playerAtHome());
        if (meal?.changed || dayChanged) {
          catSaveDay('meal-window');
          if (panelId === 'cat') refreshPanel();
        }
      }
      // 时间、鸡窝和锅结算完再保存同一个时刻，不能把过期托管单独存到一份半更新的档。
      if (expiredWater && !finishingRest && !quiet) saveCatWater('expired');
      return after - before;
    },
  };

  /** 猫去灶台的路线：可达性、距离、格子。不移动任何东西。 */
  function catRouteToStove() {
    const st = stove();
    if (!st) return { reachable: false, distM: 0, cells: [], atStove: false };
    const goal=mealStoveRoute();
    if (!goal) return { reachable:false,distM:0,cells:[],atStove:false };
    const atStove=goal.accept(S.cat.x,S.cat.z);
    const res=findPath(gridA,S.cat,goal);
    const cells = res.cells || [];
    let dist = 0;
    let prev = { x: S.cat.x, z: S.cat.z };
    for (const [i, j] of cells) {
      const c = gridA.center(i, j);
      dist += Math.hypot(c.x - prev.x, c.z - prev.z);
      prev = c;
    }
    return { reachable: res.reached || atStove, distM: atStove ? 0 : dist, cells, atStove };
  }

  /** 批量推进时让猫真的沿路走掉一段，返回剩下的时间（游戏分钟） */
  function walkCatAlong(cells, budgetMin) {
    let budget = budgetMin;
    const wpm = walkMinPerM();
    for (const [i, j] of cells) {
      const c = gridA.center(i, j);
      const d = Math.hypot(c.x - S.cat.x, c.z - S.cat.z);
      if (d <= 1e-6) continue;
      const t = d * wpm;
      if (t <= budget) { S.cat.x = c.x; S.cat.z = c.z; budget -= t; }
      else {
        const k = budget / t;
        S.cat.x += (c.x - S.cat.x) * k;
        S.cat.z += (c.z - S.cat.z) * k;
        budget = 0;
        break;
      }
    }
    return budget;
  }

  /** 托管此刻到底在做什么：已委托 / 走向灶台 / 实际工作 / 堵住 / 完成 */
  function catWorkState() {
    const pot = S.pot;
    if (!pot.jobId || pot.delivered || pot.stage >= 4) return { phase: 'idle' };
    if (pot.owner !== 'cat') return { phase: 'player' };
    const st = stove();
    if (!st) return { phase: 'blocked', reason: '这里没有灶台' };
    const route = catRouteToStove();
    if (!route.reachable) return { phase: 'blocked', reason: "阿粟过不去，灶前挡着东西", route };
    if (!route.atStove) return { phase: 'walking', distM: +route.distM.toFixed(2), route };
    return { phase: 'working', route };
  }

  function progressJobs(min, mode = 'tick', quiet = false) {
    const pot = S.pot;
    if (pot.owner !== 'cat' || !pot.jobId || pot.delivered || pot.stage >= 4) return;
    const st = stove();
    if (!st) { pot.phase = 'blocked'; pot.blocked = true; pot.blockedReason = '这里没有灶台'; return; }
    const route = catRouteToStove();
    if (!route.reachable) {
      // 路堵住了：一分钟都不推进，也不假装猫在干活
      pot.phase = 'blocked'; pot.blocked = true; pot.blockedReason = "阿粟过不去，灶前挡着东西";
      return;
    }
    pot.blocked = false; pot.blockedReason = null;
    let budget = min;
    if (!route.atStove) {
      pot.phase = 'walking';
      if (mode !== 'bulk') return;                       // 逐帧：等它真的走到再说
      // 快进已按路线移动过猫，让下一帧从新位置重新计算路，不倒回旧路径。
      cat.goal = null; cat.path = []; cat.plan = [];
      budget = walkCatAlong(route.cells, budget);        // 走掉的这段路不算做饭
      if (budget <= 0) return;
      if (!mealStoveRoute()?.accept(S.cat.x,S.cat.z)) { pot.phase = 'walking'; return; }
    }
    pot.phase = 'working';
    const perStage = vars.get('cat_job_minutes', CAT.jobMinutesDefault) / 3;
    pot.progressMin += budget;
    let changed = false;
    while (pot.progressMin >= perStage && pot.stage < 4) {
      pot.progressMin -= perStage;
      pot.stage += 1;
      changed = true;
    }
    if (pot.stage >= 4) { pot.progressMin = 0; deliver(quiet); }
    else if (changed && !quiet) saveCook('cat-stage');
  }
  const ledgerHas = (k) => S.ledger.includes(k);
  const cookedItemKey = cookedMealKey;
  function deliver(quiet = false) {
    const pot = S.pot;
    const key = `${pot.jobId}:4:deliver`;
    if (ledgerHas(key) || pot.delivered) { pot.delivered = true; pot.phase = 'done'; return; }
    const output = cookedItemKey(pot);
    if (output.startsWith('hand') && !S.masteredRecipes.includes(pot.recipeId)) {
      S.masteredRecipes.push(pot.recipeId);
    }
    const carry = pot.routineMeal && pot.owner === 'cat'
      && queueCatPlate(S.catRoutine,pot.routineMeal,pot.jobId,output);
    if (!carry) {
      S.inventory[output] += 1;
      rememberTableMeal(S.mealStorage,pot.jobId,output,S.gameTime);
      if (pot.routineMeal) finishCatMealWithoutPlate(S.catRoutine,pot.routineMeal,pot.jobId);
    }
    S.ledger.push(key);
    pot.delivered = true;
    pot.phase = 'done';
    if (!quiet) {
      if (carry) {
        if (playerAtHome()) message('阿粟把饭盛好了，正往饭桌走。','info');
      } else message(`${dishName(pot)}出锅了，可以去饭桌吃。`, 'ok', [[output,1]]);
      if (S.location === 'yard') sfx.play('pot', {eventKey:`${pot.jobId}:stage:${pot.stage}`});
      saveCook('deliver');
    }
  }

  // ---------------- 做饭 ----------------
  const actKey = (jobId, actionId) => `${jobId}:act:${actionId}`;
  // 不同种类的动作必须有不同的 actionId；同一毫秒内先接回再交猫不能被误判成重复动作
  let uiActSeq = 0;
  const uiAct = (type) => `ui:${type}:${Date.now().toString(36)}:${++uiActSeq}`;
  const cook = {
    start(recipeId = 'friedRice', delegated = false, restoredOrder = null, routineMeal = null) {
      if (plateHeating()) return;
      if (routineMeal && (!delegated || restoredOrder || !allowRestoredCook || saveFrozen || saveError
          || !autoMealsOn() || document.hidden || buildMode || !restoredKitchenFree() || S.catCookRequest || S.catRoutine.carry
          || !catMealCanStart(S.catRoutine,routineMeal,S.gameTime,playerAtHome())
          || !catSurfaceRoute(stove(),true)?.accept(S.cat.x,S.cat.z))) return;
      if (restoredOrder && (restoredOrder !== S.catCookRequest || recipeId !== 'friedRice' || !delegated
          || !allowRestoredCook || saveFrozen || saveError || document.hidden || S.location !== 'yard'
          || !restoredKitchenFree() || !validRestoredCook(restoredOrder,S.gameTime) || !catAtRestoredStove(stove()))) return;
      const pot = S.pot;
      if (pot.jobId && !pot.delivered) return message("先把锅里这道做完。", 'warn');
      if (restRequired(S.gameTime)) return message("太晚了，明早再开锅。", 'info');
      if (!Object.hasOwn(RECIPES, recipeId)) return;
      const recipe = RECIPES[recipeId], ingredients = Object.entries(recipe.ingredients);
      const missing = ingredients.find(([key, quantity]) => !Number.isSafeInteger(S.inventory[key]) || S.inventory[key] < quantity);
      if (missing) return message(missing[0] === 'rice' ? '米缸空了，去集市买米。'
        : missing[0] === 'streamFish' ? NO_STREAM_FISH : `没有${ITEM_INFO[missing[0]].label}了。`, 'warn');
      // 旧待办与新锅一起写进 handToCat 的原存档；没有先删待办的独立写入。
      if (restoredOrder) clearRestoredCook();
      const jobId = `job${S.jobSeq+1}-${Date.now().toString(36)}`;
      if (routineMeal && !bindCatMeal(S.catRoutine,routineMeal,jobId,S.gameTime,playerAtHome())) return;
      S.jobSeq += 1;
      const key = `${jobId}:1:consume`;
      if (!ledgerHas(key)) {
        for (const [item, quantity] of ingredients) S.inventory[item] -= quantity;
        S.ledger.push(key);
      }
      panStroke = null;
      S.pot = {
        jobId, recipeId, stage: 1, owner: 'player', consumed: true, delivered: false,
        ...(routineMeal ? {routineMeal} : {}),
        ingredients: { ...recipe.ingredients }, progressMin: 0, qualityCap: '很好', catTouched: false,
        phase: 'player', walkMin: 0, blocked: false, blockedReason: null, actSeq: 0,
      };
      if (delegated) { cook.handToCat(); return; }
      spendEnergy(COOK_STEP_COST);
      sfx.play('pot', { eventKey: `${S.pot.jobId}:stage:${S.pot.stage}` });
      message(`${ingredientText(recipe.ingredients)}备好了。`, 'ok');
      saveCook('cook-start');
    },
    next(pot = S.pot, tended = false) {
      if (pot !== S.pot || !pot.jobId || pot.delivered || pot.owner !== 'player' || pot.stage >= 4) return;
      if (pot.stage === 2) pot.handTended = tended;
      panStroke = null;
      pot.stage += 1;
      pot.progressMin = 0;                       // 换到下一阶段：本阶段工作量从头算
      spendEnergy(COOK_STEP_COST);
      sfx.play('pot', { eventKey: `${S.pot.jobId}:stage:${S.pot.stage}` });
      if (pot.stage >= 4) deliver();
      else saveCook('cook-step');
    },
    /**
     * 交给猫。幂等：
     * - 同一 actionId 重复调用 → 什么都不改（不重置 progressMin、不重复扣料）
     * - 已经归猫（不管是哪个 actionId）→ 只记一条执行记录，进度、阶段、工作量都不动
     */
    handToCat(actionId = uiAct('handover')) {
      const pot = S.pot;
      if (!pot.jobId || pot.delivered || pot.stage >= 4) {
        message("锅是空的。", 'warn');
        return { ok: false, reason: 'no_job' };
      }
      const key = actKey(pot.jobId, actionId);
      if (ledgerHas(key)) return { ok: true, deduped: true, reason: 'already_applied', pot: clone(pot) };
      if (pot.owner === 'cat') {
        S.ledger.push(key);                      // 记录这次重复请求，但不改状态
        return { ok: true, deduped: true, already: 'cat', pot: clone(pot) };
      }
      const stoppedWater = clearCatWater('cooking');
      S.ledger.push(key);
      pot.owner = 'cat';
      pot.catTouched = true;
      pot.qualityCap = '不错';
      panStroke = null;
      pot.phase = 'delegated';
      pot.blocked = false;
      pot.blockedReason = null;
      // 不清零 progressMin：玩家接回再交猫时，猫已经做的工作量要保住

      pot.actSeq = (pot.actSeq || 0) + 1;
      cat.goal = null; cat.path = []; cat.plan = [];
      const route = mealStoveRoute();
      if (route && !route.accept(S.cat.x,S.cat.z)) setGoal(cat,route);
      if (!pot.routineMeal || playerAtHome()) message(stoppedWater ? "阿粟过来看锅了。那畦还没浇。"
        : pot.routineMeal ? '阿粟到灶边开锅了。' : `这锅交给阿粟了。它从「${stageName(pot)}」接着做。`, 'ok');
      saveCook('handover');
      return { ok: true, pot: clone(pot) };
    },
    takeBack(actionId = uiAct('takeback')) {
      const pot = S.pot;
      if (pot.owner !== 'cat' || pot.delivered) return { ok: false, reason: 'not_cat' };
      const key = actKey(pot.jobId, actionId);
      if (ledgerHas(key)) return { ok: true, deduped: true, pot: clone(pot) };
      S.ledger.push(key);
      pot.owner = 'player';
      pot.qualityCap = '不错';
      pot.phase = 'player';
      pot.actSeq = (pot.actSeq || 0) + 1;
      message("这锅你接着做。", 'ok');
      saveCook('takeback');
      return { ok: true, pot: clone(pot) };
    },
  };

  // ---------------- 精力 ----------------
  function spendEnergy(n) {
    S.energy = Math.max(0, S.energy - n * vars.get('labor_mult', 1));
  }
  const boyWalkReady = () => S.gender !== 'girl' && !!billboardTextures.char_boy?.strideM;
  // The yard scene includes outdoor space beyond the gates. Stop at the actual fence line.
  const girlGaitYard = () => S.location === 'yard' && S.player.z > FIELD_GATE.z && S.player.z < Math.min(10, RIDGE_YARD_MOUTH.z)
    && S.player.x > -5 && S.player.x < 11 && !roomAt(S.world.house, S.player.x, S.player.z);
  const girlGaitReady = () => S.gender === 'girl' && !!(girlVideoRig || girlLocalRig)
    && girlGaitYard() && cam.isOrthographicCamera && !lessMotion.matches;
  function walkSpeed() {
    const normal = boyWalkReady() ? CHAR.boyWalkMps : girlGaitReady() ? .98 : vars.get('walk_speed', 2.0);
    const onFieldRoad = S.location === 'field' || (S.location === 'backroads' && S.backroad === 'farms');
    const terrainFactor = onFieldRoad ? 1.2 : 1;
    const energyFactor = S.energy < 25 ? .65 : 1;
    return normal * terrainFactor * energyFactor;
  }
  function paceForMovement(dt, manual) {
    const normal = walkSpeed();
    if (!boyWalkReady() && !girlGaitReady()) return normal;
    if (!manual && !player.path.length) { boyMoveSpeed = 0; return 0; }
    const response = lessMotion.matches ? 1 : 1 - Math.exp(-dt / 0.065);
    boyMoveSpeed += (normal - boyMoveSpeed) * response;
    if (manual || player.path.length > 3) return boyMoveSpeed;
    const grid = gridOf(player);
    let remaining = 0, past = S.player;
    for (const cell of player.path) {
      const next = grid.center(...cell);
      const rise=S.location === 'mountain' ? mountainGroundY(next.x,next.z)-mountainGroundY(past.x,past.z) : 0;
      remaining += Math.hypot(next.x - past.x, rise, next.z - past.z);
      past = next;
    }
    // 只在路径末段收步：不插入停顿，也不让触控停止后继续漂移。
    return Math.min(boyMoveSpeed, Math.max(0.14, Math.sqrt(2.4 * remaining)));
  }

  // ---------------- 存档 ----------------
  function serialize() {
    // 页面离开或自动存档只见已确认的布局；预览仍在同一个 S.world 上算真碰撞。
    const world = buildSnapshot ?? S.world;
    return {
      edition: 'unified-village',
      bike: {...S.bike,x:+S.bike.x.toFixed(3),z:+S.bike.z.toFixed(3)},
      gender: S.gender, location: S.location, backroad:S.backroad??null,
      homeRoadReturn: S.homeRoadReturn,
      player: { x: +S.player.x.toFixed(3), z: +S.player.z.toFixed(3) },
      cat: { x: +S.cat.x.toFixed(3), z: +S.cat.z.toFixed(3) },
      world, timeOfDay: S.timeOfDay, gameTime: S.gameTime, energy: S.energy,
      lastRest: S.lastRest,
      poultry: S.poultry,
      visitors: S.visitors,
      dog: { ...S.dog, x: +S.dog.x.toFixed(4), z: +S.dog.z.toFixed(4) },
      garden: S.garden,
      tools: S.tools,
      farmChores: S.farmChores,
      catWater: S.catWater,
      ...(S.catCookRequest ? { catCookRequest: S.catCookRequest } : {}),
      trailHarvest: S.trailHarvest,
      masteredRecipes: S.masteredRecipes,
      fishing: S.fishing,
      market: S.market, sodaShop: S.sodaShop, fieldPlay: S.fieldPlay, walkLink: S.walkLink ?? null,
      fishLantern:S.fishLantern,
      storageChest: S.storageChest,
      dryingRackTied: S.dryingRackTied,
      inventory: S.inventory, money: S.money, pot: S.pot, ledger: S.ledger, jobSeq: S.jobSeq,
      catRoutine: S.catRoutine,
      mealStorage: S.mealStorage,
      supper: S.supper,
      lampOn: S.lampOn, settings: S.settings,
      houseVersion: world?.house?.version ?? null, migration: S.migration || null,
    };
  }
  let commitCount = 0;
  let lastPersist = null;
  let saveError = null;         // 最近一次写入失败的状态（null 表示没有失败）
  const saver = createSaver({
    serialize,
    onPersist: (info) => { lastPersist = info; saveError = null; },
    onError: (st) => {
      saveError = st;
      message("没存上。点「重试保存」，先别刷新。", 'bad');
      renderButtons();
    },
  });
  async function retrySave() {
    const r = await saver.retry('manual-retry');
    if (r) { saveError = null; message("存好了。", 'ok'); }
    else message("还是没存上。看看浏览器是否允许保存数据。", 'bad');
    renderButtons();
    refreshPanel();
    return r;
  }
  /** 清档失败时保留当前进度；调用方只在两份存储都删成功后重开。 */
  async function clearSaveChecked() {
    const result = await saver.clear();
    if (!result?.ok) {
      saveError = { ...saver.status, error: saver.status?.error || '清空存档失败' };
      const text = "没能清空存档，当前进度还在。可以再试一次。";
      ui.toast(text, 6000);
      message(text, 'bad');
      return result;
    }
    lastPersist = null;
    saveError = null;
    ui.toast('存档已清空', 1600);
    message('存档已清空', 'ok');
    return result;
  }

  function commit(reason) {
    commitCount += 1;
    saver.commit(reason);
    if (panelId && reason !== 'auto' && reason !== 'arrive') refreshPanel();
  }
  function saveCook(reason) {
    commitCount += 1;
    if (!saveFrozen) {
      const pot = S.pot;
      saver.flush(reason).then(saved => {
        if (saved || pot !== S.pot || !saveError) return;
        message("这锅没存上。点「重试保存」。", 'bad');
        renderButtons();
      });
    }
    if (panelId) refreshPanel();
    updateTop();
  }
  function savePoultry(reason) {
    if (panelId === NEST.id) refreshPanel();
    return saver.flush(reason);
  }
  let saveFrozen = false; // 只给自检用：模拟离线期间不再写
  let saveMigratedPending = null;
  document.addEventListener('visibilitychange', () => {
    if(document.hidden && pendingShopQuote) {
      pendingShopQuote = null;
      if(panelId === SHOP.id) refreshPanel();
    }
    if(document.hidden&&isLanternPanel())closePanel();
    if (!started || saveFrozen) return;
    if (document.hidden) {
      hiddenAt ??= Date.now();
      saver.flush('hidden');
    } else if (hiddenAt !== null) {
      const since = hiddenAt;
      hiddenAt = null;
      beginOfflineWindow(since);
      if (applyOfflineCatchup()) {
        if (panelId) refreshPanel();
        updateTop(); report();
        showOfflineLifeNotice();
        saver.flush('offline-living');
      }
    }
  });
  window.addEventListener('pagehide', () => {
    if (started && !saveFrozen && hiddenAt === null) saver.flush('pagehide');
  });

  let offlineInfo = null, hiddenAt = null;
  let migrationInfo = null;

  /**
   * 旧档迁移：换房型时保留能保留的（库存、钱、任务、锅、账本、设置、家具/门的实例 ID），
   * 家具位置只有在"落在同类房间且放得下"时才沿用，否则回到新户型的默认位置。
   */
  function migrateSave(raw) {
    const next = clone(raw);
    const oldWorld = raw.world || {};
    const world = defaultYardWorld();
    const oldFurn = oldWorld.furniture || [];
    const keptFurn = [], resetFurn = [];
    for (const f of world.furniture) {
      const of = oldFurn.find((x) => x.id === f.id);
      if (!of) continue;
      const zone = zoneAt(world.house, of.x, of.z);
      const sameZone = f.room === 'veranda' ? zone === 'veranda' : zone === f.room;
      const rot = of.rot ?? 0;
      if (sameZone && !checkPlacement(world, f.id, of.x, of.z, rot)) {
        f.x = of.x; f.z = of.z; f.rot = rot; keptFurn.push(f.id);
      } else if (sameZone && !checkPlacement(world, f.id, of.x, of.z, 0)) {
        f.x = of.x; f.z = of.z; f.rot = 0; keptFurn.push(f.id);
      } else resetFurn.push(f.id);
    }
    // 门：按 id 保留；位置在新户型里仍然成立（是门洞段）就沿用
    const oldDoors = oldWorld.doors || [];
    const segs = wallSegments(world.house);
    for (const d of world.doors) {
      const od = oldDoors.find((x) => x.id === d.id);
      if (!od) continue;
      const target = segs.find((s) => s.id === od.wallId);
      if (target && target.kind !== 'window' && !segs.some((s) => s.kind === 'door' && s.id === od.wallId && s.doorId !== d.id)) {
        // 只在不会和别的门抢同一段墙时沿用
        if (!world.doors.some((o) => o.id !== d.id && o.wallId === od.wallId)) {
          d.wallId = od.wallId;
          const sd = (world.house.doors || []).find((x) => x.id === d.id);
          if (sd) sd.wallId = od.wallId;
        }
      }
    }
    for (const d of world.doors) { const sd = (world.house.doors || []).find((x) => x.id === d.id); if (sd) sd.wallId = d.wallId; }
    next.schema = SCHEMA;
    next.world = world;
    next.houseVersion = world.house.version;
    next.location = 'yard';
    next.player = { ...world.spawn };
    next.cat = { ...world.catSpot };
    next.migration = { from: raw.schema ?? 1, to: SCHEMA, at: new Date().toISOString(), keptFurniture: keptFurn, resetFurniture: resetFurn, backedUp: false, persisted: false };
    return next;
  }

  /**
   * 读档后的元数据归一：位置/朝向/门所在墙段来自存档，名称/尺寸/房间/操作点等静态元数据来自当前默认表。
   * 也处理改名：room 'store' → 'storage'，窗 w_hall_s → w_hall_n；house.doors 按 world.doors 同步。
   */
  function normalizeWorld(world, def) {
    if (!world || !def) return;
    const defById = new Map(def.furniture.map((f) => [f.id, f]));
    for (const f of world.furniture || []) {
      const d = defById.get(f.id);
      if (d) {
        const { x, z, rot } = f;
        for (const k of ['kind', 'name', 'w', 'd', 'h', 'movable', 'room', 'op']) { if (d[k] !== undefined) f[k] = clone(d[k]); else delete f[k]; }
        Object.assign(f, { x, z, rot });
      } else if (f.room === 'store') f.room = 'storage';
    }
    for (const w of world.house?.windows || []) if (w.id === 'w_hall_s') w.id = 'w_hall_n';
    const defDoor = new Map(def.doors.map((d) => [d.id, d]));
    for (const d of world.doors || []) {
      const dd = defDoor.get(d.id);
      if (dd) { if (d.hinge === undefined) d.hinge = dd.hinge; if (d.swing === undefined) d.swing = dd.swing; }
      delete d.open;
    }
    if (world.house) {
      world.house.doors = (world.doors || []).map((d) => ({ ...d }));
      if (!validBayMode(world.house.roomBay) || world.house.roomBay === 'wall' || !wallSegments(world.house).some(s => s.bayMode)) delete world.house.roomBay;
      if (latticeMode(world.house) === 'wall' || !wallSegments(world.house).some(s=>s.latticeMode)) world.house = withLatticeMode(world,'wall').house;
    }
    delete world.points;
    const passage=savedShortPassage(world.shortPassage);
    if(passage && previewShortPassage(world,passage).ok)world.shortPassage=passage;
    else delete world.shortPassage;
  }

  function restore(data) {
    const base = defaultState(data.gender);
    S = { ...base, ...clone(data) };
    delete S.saveVersion; delete S.savedAt; delete S.schema; delete S.reason;
    // 老存档可能没有 v2 的字段：补齐，别让后续逻辑读 undefined
    S.pot = { ...base.pot, ...(S.pot || {}) };
    if (S.pot.jobId) S.pot.recipeId = potRecipeId(S.pot);
    // 旧存档从读入时的游戏时钟开始养鸡，保留原库存与屋子。
    S.poultry = data.poultry ? clone(data.poultry)
      : newPoultry(S.gameTime, S.ledger.includes('pickup:trial_egg_01'));
    henEaveRun = null;
    S.visitors = restoreAnimalVisits(data.visitors, S.gameTime, visitorSeed);
    rabbitRun = null; rabbitSavePending = false;
    S.garden = restoreGarden(data.garden);
    S.tools = restoreTools(data.tools);
    S.farmChores = restoreFarmChores(data.farmChores);
    if(!data.farmChores && isGardenOpen(S.garden,'garden-5')){S.farmChores.soil.done=true;S.farmChores.soil.inherited=true;}
    S.catWater = catHasPot() ? null : restoreCatWatering(data.catWater,S.garden,S.gameTime);
    S.fishing = restoreFishing(data.fishing);
    S.market = restoreMarket(data.market);
    const priorDishes = Array.isArray(data.masteredRecipes) ? data.masteredRecipes : [];
    S.masteredRecipes = Object.keys(RECIPES).filter(key => {
      const handKey = cookedMealKey({recipeId:key, owner:'player', handTended:true, qualityCap:'很好'});
      return priorDishes.includes(key) || data.inventory?.[handKey] > 0;
    });
    S.trailHarvest = {};
    for (const {id} of TRAIL_SPOTS) {
      const day = data.trailHarvest?.[id];
      if (day === Math.floor(S.gameTime / 1440)) S.trailHarvest[id] = day;
    }
    S.sodaShop = restoreSodaShop(data.sodaShop);
    S.fieldPlay = restoreFieldPlay(data.fieldPlay);
    S.fishLantern=restoreFishLantern(data.fishLantern);
    pendingShopQuote = null;
    if (!Object.hasOwn(PLACE_LABELS, S.location)) S.location = 'yard';
    S.homeRoadReturn = ['stream','market'].includes(data.homeRoadReturn) && data.homeRoadReturn===S.location ? data.homeRoadReturn : null;
    S.walkLink = S.location==='field' ? restoreWalkLink(data.walkLink) : null;
    if(S.location==='backroads'){
      const safe=backroads.restore(S.backroad,S.player);
      if(safe) S.player=safe;
      else {S.location='yard';S.player=base.player;S.backroad=null;}
    } else S.backroad=null;
    if (S.location === 'yard') S.player=restoreRearYardFooting(S.player);
    if (S.location === 'field') S.player=S.walkLink ? linkPoint(WALK_LINKS[S.walkLink.id],S.walkLink.meters) : cleanFieldPos(S.player);
    if (S.location === 'mountain' && !gridMountain.walkable(...gridMountain.cellOf(S.player.x, S.player.z))) {
      const cell = gridMountain.nearestWalkable(...gridMountain.cellOf(S.player.x, S.player.z));
      Object.assign(S.player, cell ? gridMountain.center(...cell) : MOUNTAIN.spawn);
    }
    cast = null;
    marketQuote = marketWaitAt = null; stoolStaged = false;
    S.inventory = { ...base.inventory, ...(data.inventory || {}) };
    if (!Number.isSafeInteger(S.inventory.rice) || S.inventory.rice < 0) S.inventory.rice = 0;
    S.storageChest = restoreChest(data.storageChest);
    S.dryingRackTied = data.dryingRackTied === true;
    if (!Number.isSafeInteger(S.inventory[ROPE_KEY]) || S.inventory[ROPE_KEY] < 0) S.inventory[ROPE_KEY] = 0;
    if (!Object.hasOwn(data.storageChest ?? {}, ROPE_KEY) && (S.dryingRackTied || S.inventory[ROPE_KEY] > 0)) S.storageChest[ROPE_KEY] = 0;
    for (const [key, fallback] of Object.entries({ ...FARM_STOCK, ...FISH_STOCK, ...MARKET_STOCK, ...MEAL_STOCK })) {
      const value = S.inventory[key];
      if (!Number.isSafeInteger(value) || value < 0) S.inventory[key] = fallback;
    }
    S.timeOfDay = lightAt(S.gameTime);
    S.catCookRequest = validRestoredCook(data.catCookRequest,S.gameTime)
      ? {recipeId:'friedRice',requestedAt:data.catCookRequest.requestedAt} : null;
    S.catRoutine = restoreCatRoutine(data.catRoutine,S.gameTime);
    resetCatDayRuntime();
    const linkedMeal = S.catRoutine.meals[S.pot.routineMeal];
    if (!linkedMeal || linkedMeal.jobId !== S.pot.jobId || linkedMeal.status !== 'cooking') delete S.pot.routineMeal;
    S.settings = { ...base.settings, ...(S.settings || {}), audio: { ...base.settings.audio, ...(S.settings?.audio || {}) } };
    normalizeWorld(S.world, base.world);
    installKitchenFridge(S.world,[S.location==='yard' ? S.player : null,S.cat]);
    S.supper = restoreSupper(data.supper,S.gameTime);
    S.mealStorage = restoreMealStorage(data.mealStorage,S.inventory,S.gameTime);
    updateMealStorage();
    const habitat = dogHabitat(S.world);
    const spawnDog = habitat.sites[preferredDogRest(S.gameTime)] ?? habitat.sites[DOG_REST.veranda] ?? habitat.sites[DOG_REST.bed] ?? DEFAULT_DOG_SPOT;
    S.dog = restoreDog(data.dog, S.gameTime, spawnDog);
    S.bike = restoreBike(data.bike);
    S.bike.riding = S.bike.riding && bikeHere();
    bikeTransition = null;
    afterBikeDismount=null;
    resetBikeRoute();
    dogOuting=null;dogCompletedOuting=null;dogLastBark=null;dogBarkImageAt=-Infinity;dogSoundCursor=S.gameTime;
    if (!habitat.grid.walkable(...habitat.grid.cellOf(S.dog.x, S.dog.z))) S.dog = newDog(S.gameTime, spawnDog);
    dogPose = dogResponse(S.dog, S.gameTime).alert && !restRequired(S.gameTime) ? 'alert' : 'resting';
    dogWasAlert = dogPose === 'alert';
    beginOfflineWindow(data.savedAt);
  }

  function beginOfflineWindow(savedAt) {
    const { elapsedSec, usedSec, minutes, cap } = offlineBudget(savedAt, Date.now(),
      vars.get('offline_cap_hours', 8), gameMinPerRealSec());
    offlineInfo = { elapsedSec: +elapsedSec.toFixed(1), cappedSec: +usedSec.toFixed(1), gameMin: 0,
      jobBudgetMin: +minutes.toFixed(2), lifeBudgetMin: minutes, capHours: cap, jobNote: '', life: null };
  }

  function showOfflineLifeNotice() {
    const life = offlineInfo?.life;
    if (!life) return;
    const notes = [
      life.ripe ? `${life.ripe} 畦菜可以收了` : life.tended ? '畦里的菜又长了一点' : '',
      life.rodReady ? '溪边的竿可以收了' : '',
      life.hatched ? '鸡窝里有小鸡了' : '',
    ].filter(Boolean);
    if (notes.length) message(`${notes.join('，')}。`, 'info');
  }

  // 作物、架竿和孵化各记自己的进度；不用世界时钟替它们补时间。
  function applyOfflineCatchup() {
    if (!offlineInfo || !(offlineInfo.lifeBudgetMin > 0)) return false;
    const life = offlineInfo.life = applyOfflineLife(S, offlineInfo.lifeBudgetMin);
    const lifeChanged = life.tended > 0 || life.rodAdvanced || life.incubationAdvanced;
    if (S.catWater && !catWateringStatus(S.catWater, S.garden, S.gameTime).ok) clearCatWater('expired');
    const before = { owner: S.pot.owner, stage: S.pot.stage, delivered: S.pot.delivered };
    if (before.owner !== 'cat' || before.delivered || !(offlineInfo.jobBudgetMin > 0)) return lifeChanged;
    progressJobs(offlineInfo.jobBudgetMin, 'bulk', true);
    const w = catWorkState();
    offlineInfo.jobCompleted = S.pot.delivered && !S.catRoutine.carry;
    offlineInfo.jobNote = S.catRoutine.carry ? '离开这会儿，阿粟把饭做好了。它会端上桌。'
      : S.pot.delivered ? `${dishName(S.pot)}已经端到饭桌上了。`
      : w.phase === 'blocked' ? "灶前挡着东西，阿粟没动这锅。" : "你不在时，阿粟接着做了手里这锅。";
    return true;
  }

  // ---------------- 交互：点地、点物 ----------------
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.24, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }));
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.03;
  marker.visible = false;
  scene.add(marker);
  const hideMarker = () => { marker.visible = false; };

  function resetBikeRoute() {
    bikeMotion.route=[]; bikeMotion.after=null; bikeMotion.source=null; bikeMotion.speed=0; bikeMotion.step=0;
    bikeClock=0;
  }
  function haltWalking() {
    player.goal=null; player.path=[]; player.plan=[];
    hideMarker(); footsteps.reset(); sfxRaw.stopFootstep();
  }
  function mountSide() {
    const bike=S.bike, walk=gridOf(player);
    const sides=[1,-1].map(side=>bikeStandingPoint(walk,bike,side)).filter(p=>p.open &&
      (S.location!=='yard' || !roomAt(S.world.house,p.x,p.z)));
    return sides.sort((a,b)=>Math.hypot(a.x-S.player.x,a.z-S.player.z)-Math.hypot(b.x-S.player.x,b.z-S.player.z));
  }
  function bikeApproach() {
    if (!started || ctx.mode !== 'playing' || buildMode || gallerySitting || bikeBusy()
        || !bikeHere()) return {ok:false};
    if (player.goal?.bikeMount) return {ok:true,pending:true};
    if (restRequired(S.gameTime)) {
      message('太晚了，明早再骑吧。','info'); return {ok:false,reason:'night'};
    }
    const road=bikeRoad();
    if (!road || !road.walkable(...road.cellOf(S.bike.x,S.bike.z))) {
      message("这里车过不去，换条宽点的路。",'info'); return {ok:false,reason:'narrow'};
    }
    const walk=gridOf(player), bike={...S.bike};
    const side=mountSide().find(p => findPath(walk,S.player,{...p,radius:.30,
      accept:(x,z)=>Math.hypot(x-p.x,z-p.z)<=.30}).reached);
    if (!side) { message('车旁边过不去，先挪开挡路的东西。','info'); return {ok:false,reason:'no_side'}; }
    closePanel();
    const mount=() => {
      if (!started || ctx.mode!=='playing' || buildMode || bikeBusy() || bike.location!==S.location
          || S.bike.location!==bike.location || Math.hypot(S.bike.x-bike.x,S.bike.z-bike.z)>.02
          || Math.hypot(S.player.x-side.x,S.player.z-side.z)>.30) return;
      startBikeRide();
    };
    if (Math.hypot(side.x-S.player.x,side.z-S.player.z)<=.30) {
      haltWalking(); mount(); return {ok:!!bikeTransition,immediate:true};
    }
    setGoal(player,{...side,radius:.30,accept:(x,z)=>Math.hypot(x-side.x,z-side.z)<=.30,
      stepToCellCenter:true,bikeMount:true,onArrive:mount});
    if (!player.reached) {
      haltWalking(); message('到不了车旁边，先挪开挡路的东西。','info');
      return {ok:false,reason:'no_path'};
    }
    message('正走到车旁，上车后点路面就能骑。','info');
    renderButtons();
    return {ok:true,cells:player.plan.length};
  }
  function cancelBikeApproach() {
    if (!player.goal?.bikeMount) return;
    haltWalking();
    message('先不上车。','info');
    renderButtons();
  }
  function startBikeRide() {
    const road=bikeRoad();
    if (!road || !road.walkable(...road.cellOf(S.bike.x,S.bike.z))) {
      message("这里车过不去，换条宽点的路。",'info'); return;
    }
    const side=mountSide()[0];
    if (!side || bikeBusy() || !bikeHere() || Math.hypot(side.x-S.player.x,side.z-S.player.z)>.30) return;
    if (restRequired(S.gameTime)) { message('太晚了，明早再骑吧。','info'); return; }
    closePanel(); haltWalking(); resetBikeRoute();
    bikeStandingSide=side.side;
    // 从实际步行即将停住的一侧上车，旧立绘只在两脚都着地时换回。
    const dx=S.player.x-side.x, dz=S.player.z-side.z, c=Math.cos(S.bike.yaw), q=Math.sin(S.bike.yaw);
    bikeFootDown=0;
    bikeTransition={kind:'mount',t:0,duration:.68,point:side,offset:[dx*c-dz*q,dx*q+dz*c]};
    renderButtons();
  }
  function getOffBike() {
    if (bikeTransition || !S.bike.riding) return;
    const side=mountSide().find(p=>p.side===bikeStandingSide) ?? mountSide()[0];
    if (!side) { message("往宽一点的地方骑，再下车。",'info'); return; }
    closePanel(); resetBikeRoute(); hideMarker();
    bikeStandingSide=side.side;
    bikeTransition={kind:'dismount',t:0,duration:.62,point:side,offset:[0,0],foot:bikeFootDown};
    renderButtons();
  }
  function outboundHomeRoad(road,x,z) {
    const from=projectHomeRoad(road,S.player.x,S.player.z),to=projectHomeRoad(road,x,z);
    // 从路外点到这条路，或沿路继续往外，才接目的地；往岔口的点仍正常往回走。
    return from.distance>road.half+.34 || to.meters>=from.meters-.30;
  }
  // 菜畦小门通向老墙巷。出院走大路时，先过正门外的岔口，再沿土路走。
  function walkExitPath(from, road) {
    if (from.z < FIELD_GATE.z) return findPath(gridA, from, road.exit);
    const cells = [];
    for (const stop of road.path) {
      const segment = findPath(gridA, from, stop);
      if (!segment.reached) return { cells: [], reached: false };
      cells.push(...segment.cells.slice(cells.length ? 1 : 0));
      from = gridA.center(...cells.at(-1));
    }
    return { cells, reached: true };
  }
  function rideExitPath(grid, from, road) {
    const route = [];
    for (const stop of road.path) {
      const segment = findBikeRoute(grid, from, stop);
      if (!segment) return null;
      route.push(...segment);
      from = route.at(-1) ?? from;
    }
    return route;
  }
  function homeRoadReturnPoint(id) {
    return id === 'stream' ? { x:STREAM.sign.x+.85, z:STREAM.sign.z+.15 }
      : { x:MARKET.sign.x+.85, z:MARKET.sign.z+.75 };
  }
  function bikeHubExitToward(x,z) {
    const link = WALK_LINKS[S.location];
    if (!link) return null;
    const home = S.homeRoadReturn === S.location ? homeRoadReturnPoint(S.location) : null;
    const dx = x - S.bike.x, dz = z - S.bike.z;
    const distanceSquared = dx * dx + dz * dz;
    if (distanceSquared < .01) return null;
    const exits = [
      ...(home ? [{ point:home, after:{ to:'yard', homeRoad:S.location } }] : []),
      { point:link.exit, after:{ to:'field', link:link.id } },
    ];
    return exits.find(({ point }) => {
      const ox = point.x - S.bike.x, oz = point.z - S.bike.z;
      if (Math.hypot(ox,oz) > .86) return false;
      const along = (dx * ox + dz * oz) / distanceSquared;
      return along >= .02 && along <= 1 && Math.hypot(ox - dx * along,oz - dz * along) < .38;
    }) ?? null;
  }
  function chooseBikeRoute(x,z,after=null,source='tap') {
    if (!after && source === 'axis') {
      if (bikeMotion.source === 'axis-exit' && bikeMotion.after) return {ok:true};
      const exit = bikeHubExitToward(x,z);
      if (exit) {
        ({x,z} = exit.point);
        after = exit.after;
        source = 'axis-exit';
      }
    }
    if(!after && S.location==='yard' && pointsPastRearMouth(x,z))return walkToBackPath();
    if(!after && source==='tap' && ['backroads','market','stream'].includes(S.location)){
      const door=activeBackroadPorts().find(p=>distance({x,z},backroadDoor(p))<.45);
      if(door)return rideToPort(door);
    }
    if(!after && source==='tap' && S.location==='yard'){
      const road=homeRoadAt(x,z);
      if(road){if(outboundHomeRoad(road,x,z))return walkHomeRoad(road.id);}
      else {
        if(Math.abs(x-GARDEN_MOUTH.x)<GARDEN_MOUTH.half && z<GARDEN_MOUTH.z-.10)return walkGardenLane();
        if(pointsPastRearMouth(x,z))return walkToBackPath();
      }
    }
    if (bikeTransition) return {ok:false};
    if(S.location==='field' && x>BIKE_FIELD_END) {
      x=BIKE_FIELD_END-.20;z=fieldZ(x);after={parkAtFoot:true,walkTo:Math.max(x+.4,arguments[0])};
    }
    if (S.location==='yard' && (roomAt(S.world.house,x,z) || (passageBuilt && inPassage(x,z)))) {
      if (source !== 'axis') message("把车停在屋外，再下车进屋。",'info');
      return {ok:false,reason:'indoor'};
    }
    const road=bikeRoad();
    const target=road && bikePositionAt(road,x,z);
    const exit = S.location === 'yard' && S.bike.z >= FIELD_GATE.z && HOME_ROADS[after?.homeRoad];
    const route=target && (exit ? rideExitPath(road,S.bike,exit) : findBikeRoute(road,S.bike,target));
    if (!route) {
      if (source !== 'axis') message('这边车过不去，换条路试试。','info');
      return {ok:false,reason:'blocked'};
    }
    closePanel();
    bikeMotion.route=route; bikeMotion.after=after; bikeMotion.source=source;
    if (!route.length && after) { resetBikeRoute(); finishBikeJourney(after); }
    else if (route.length) {
      marker.position.set(target.x,bikeFloor({...S.bike,x:target.x,z:target.z})+.028,target.z);
      marker.visible=true;
    }
    return {ok:true,cells:route.length};
  }
  function dismountAndWalk(action,note='这条路窄，先下车再接着走。') {
    if(bikeTransition)return {ok:false};
    if(!S.bike.riding)return action();
    getOffBike();
    if(!bikeTransition)return {ok:false,reason:'no-footing'};
    afterBikeDismount=action;
    message(note,'info');
    return {ok:true,dismounting:true};
  }
  function finishBikeJourney(after) {
    if (after?.picnic) return dismountAndWalk(()=>approachDestination(after.picnic,'picnic'),'车停好了，走过去歇一会儿。');
    if(after?.parkAtFoot) return dismountAndWalk(()=>after.fromYard ? walkToBackPath() : orderField(after.walkTo),
      '车停在山脚，接下来步行上山。');
    if(after?.crossPort) return crossBackroadPort(BACKROAD_PORTS[after.crossPort],!!after.home);
    if(after?.fieldFork) {
      S.walkLink=null;
      return orderField(after.home ? FIELD_START : after.main ?? S.player.x,{home:!!after.home});
    }
    if(typeof after==='object')switchLocation(after.to,{...after,bike:true});
    else switchLocation(after,true);
  }
  function rideToPort(port,home=false) {
    if(!port || !activeBackroadPorts().includes(port))return {ok:false};
    const gate=backroadDoor(port);
    return chooseBikeRoute(gate.x,gate.z,{crossPort:port.id,home});
  }
  function bikeVillageHome() {
    const road=bikeRoad();
    const candidates=activeBackroadPorts().map(port=>{
      const gate=backroadDoor(port),point=bikePositionAt(road,gate.x,gate.z);
      const path=point&&findBikeRoute(road,S.bike,point);
      let dist=0,last=S.bike;
      for(const p of path||[]){dist+=Math.hypot(last.x-p.x,last.z-p.z);last=p;}
      return {port,path,dist};
    }).filter(p=>p.path).sort((a,b)=>a.dist-b.dist);
    return candidates[0] ? rideToPort(candidates[0].port,true) : {ok:false};
  }
  function walkHomeRoad(id) {
    const road=HOME_ROADS[id];
    if(!started||ctx.mode!=='playing'||S.location!=='yard'||buildMode||!road)return {ok:false};
    queuedWalkLink=null;
    if(S.bike.riding){
      return chooseBikeRoute(road.exit.x,road.exit.z,{to:road.to,homeRoad:id});
    }
    if(bikeTransition)return {ok:false};
    closePanel();
    if(camMode==='preset')setCameraFrame('yard',{quiet:true});
    const path=walkExitPath(S.player, road);
    if(!path.reached){message('路口被东西挡住了，挪开后再走。','info');return {ok:false};}
    showRoadGoal(road.exit);
    setGoal(player,{...road.exit,homeExit:road,stepToCellCenter:true,onArrive:()=>{
      if(S.location==='yard'&&Math.hypot(S.player.x-road.exit.x,S.player.z-road.exit.z)<.28)switchLocation(road.to,{homeRoad:id});
    }},path);
    return {ok:true,cells:path.cells.length};
  }
  function goHomeRoadBack(){
    const id=S.homeRoadReturn,road=HOME_ROADS[id];
    if(!road||S.location!==road.to)return {ok:false};
    const point=homeRoadReturnPoint(id);
    if(bikeBusy())return chooseBikeRoute(point.x,point.z,{to:'yard',homeRoad:id});
    const from=S.location;
    closePanel();
    const path=findPath(gridOf(player),S.player,point);
    if(!path.reached)return {ok:false};
    setGoal(player,{...point,stepToCellCenter:true,onArrive:()=>{
      if(S.location===from)switchLocation('yard',{homeRoad:id});
    }},path);
    return {ok:true};
  }
  function bikeCrossedHomeRoad(before,after) {
    return Object.values(HOME_ROADS).find(road => {
      const end = road.exit, previous = road.path.at(-2);
      const dx = end.x - previous.x, dz = end.z - previous.z;
      const length = Math.hypot(dx,dz);
      const nx = dx / length, nz = dz / length;
      const along = p => (p.x - end.x) * nx + (p.z - end.z) * nz;
      const from = along(before), to = along(after);
      if (from > 0 || to < 0 || to - from < .0001) return false;
      const t = -from / (to - from);
      const x = THREE.MathUtils.lerp(before.x,after.x,t), z = THREE.MathUtils.lerp(before.z,after.z,t);
      return Math.abs((x - end.x) * nz - (z - end.z) * nx) <= road.half;
    });
  }
  function checkHomeRoadExit(from,before) {
    if(from!=='yard'||S.location!=='yard'||buildMode||bikeTransition)return;
    if(S.bike.riding && before.z>=GARDEN_MOUTH.z && S.player.z<GARDEN_MOUTH.z && Math.abs(S.player.x-GARDEN_MOUTH.x)<GARDEN_MOUTH.half){walkGardenLane();return;}
    if(S.bike.riding && before.z<RIDGE_YARD_MOUTH.z && S.player.z>=RIDGE_YARD_MOUTH.z && Math.abs(S.player.x-RIDGE_YARD_MOUTH.x)<RIDGE_YARD_MOUTH.halfWidth){walkToBackPath();return;}
    const road = S.bike.riding ? bikeCrossedHomeRoad(before,S.player) : homeRoadExit(S.player);
    if (!road || (!S.bike.riding && Math.hypot(before.x-road.exit.x,before.z-road.exit.z)<.28)) return;
    if(S.bike.riding)resetBikeRoute();
    switchLocation(road.to,{homeRoad:road.id,bike:S.bike.riding});
  }

  function bicycleTravel(to) {
    if (bikeTransition) return;
    if(S.location==='yard'&&HOME_ROADS[to])return walkHomeRoad(to);
    if(to==='yard'&&S.homeRoadReturn)return goHomeRoadBack();
    if(to==='yard'&&S.location==='backroads')return bikeVillageHome();
    if(to==='yard'&&S.location==='field')return orderField(FIELD_START,{home:true});
    if(to==='yard'&&WALK_LINKS[S.location])return walkBackToAlley(true);
    if (!bikeMap(to)) { message('山路窄，把车停好再上山。','info'); return; }
    // 地图仍用原来的换景。先骑到路口，到了才切图。
    const p=S.location==='yard'
      ? to==='stream' ? {x:S.world.sign.x+.9,z:S.world.sign.z} : {x:2.625,z:-5.625}
      : S.location==='stream' ? {x:STREAM.sign.x+.85,z:STREAM.sign.z+.15}
      : {x:MARKET.sign.x+.85,z:MARKET.sign.z+.75};
    return chooseBikeRoute(p.x,p.z,to);
  }
  function advanceBike(dt) {
    if (bikeTransition) {
      const tr=bikeTransition;
      tr.t=Math.min(tr.duration,tr.t+dt);
      if(tr.t<tr.duration) return 0;
      bikeTransition=null;
      S.bike.riding=tr.kind==='mount';
      const p=S.bike.riding?S.bike:tr.point;
      Object.assign(S.player,{x:p.x,z:p.z});
      if (tr.kind === 'dismount' && S.gender === 'boy') {
        const lastFace = bikeRiders.boy?.paintedHead?.report()?.direction;
        if (lastFace) turnBoy(0, 0, lastFace);
      }
      message(S.bike.riding?"点路骑过去。要进屋就先下车。":'车停在这儿。','info');
      if (tr.kind==='mount' || frameName==='yard') setCameraFrame('yard',{quiet:true});
      else renderButtons();
      commit(tr.kind==='mount'?'bike-mount':'bike-park');
      if(tr.kind==='dismount'&&afterBikeDismount){const next=afterBikeDismount;afterBikeDismount=null;next();}
      return 0;
    }
    bikeFootDown=THREE.MathUtils.clamp(bikeFootDown+(bikeMotion.route.length?-1:1)*dt*6,0,1);
    if (bikeMotion.route.length && bikeFootDown>.01) return 0;
    const before={x:S.bike.x,z:S.bike.z};
    const result=bikeStep(S.bike,bikeMotion,dt,bikeRoad());
    Object.assign(S.player,{x:S.bike.x,z:S.bike.z});
    if(S.location==='field')S.walkLink=fieldBikeSurface(S.bike).walkLink;
    const moved=bikeMotion.step;
    if(moved>0 && bikeMotion.source==='axis' && !bikeMotion.after) {
      const link=S.walkLink&&WALK_LINKS[S.walkLink.id];
      const exit=link&&S.walkLink.meters>=link.length-.18
        && projectLink(link,before.x,before.z).meters<S.walkLink.meters
        ? link.to==='backroads'?{crossPort:link.id}:{to:link.to,garden:link.id==='garden',lane:!link.added}
        : S.location==='field'&&S.bike.x<=FIELD_START+.18&&before.x>S.bike.x ? {to:'yard',homeRoad:'field'} : null;
      const port=['backroads','market','stream'].includes(S.location) && activeBackroadPorts().find(p=>{
        const gate=backroadDoor(p);return distance(S.bike,gate)<.28&&distance(before,gate)>distance(S.bike,gate);
      });
      if(exit||port){resetBikeRoute();hideMarker();finishBikeJourney(exit||{crossPort:port.id});return moved;}
    }
    if(result==='arrived' || result==='blocked') {
      const after=bikeMotion.after;
      resetBikeRoute(); hideMarker();
      if (result==='arrived' && after) finishBikeJourney(after);
      else {
        if(result==='blocked') message('车停住了，前面太窄。','info');
        commit('bike-stop');
      }
    }
    return moved;
  }
  function syncBike() {
    const bike=S.bike, group=bikeModel.group;
    const actionKey = `${bike.location}:${bike.backroad}:${S.location}:${S.backroad}:${S.walkLink?.id}:${bike.riding}:${bikeTransition?.kind ?? ''}:${!!player.goal?.bikeMount}`;
    if (started && actionKey!==bikeActionKey) { bikeActionKey=actionKey; renderButtons(); }
    const visible=bikeHere() && bikeMap(S.location) && (frameName!=='farmSweep' || bikeBusy());
    group.visible=visible;
    const isRiding=visible && bikeBusy();
    for (const [gender,rider] of Object.entries(bikeRiders)) rider.group.visible=isRiding && gender===S.gender;
    if (!visible) return false;
    group.position.set(bike.x,bikeFloor(bike),bike.z);
    group.rotation.y=bike.yaw;
    bikeModel.pose({wheel:bikeMotion.wheel,crank:bikeMotion.crank,steer:bikeMotion.steer,parked:!isRiding});
    if (!isRiding) return false;
    let rider=bikeRiders[S.gender];
    if (!rider) {
      rider=bikeRiders[S.gender]=makeVillageBikeRider(THREE,{gender:S.gender});
      group.add(rider.group);
    }
    if (S.gender === 'boy' && boyBikeHeadEntries && !rider.paintedHead) rider.paintedHead = attachBoyBikeHead(THREE, rider, boyBikeHeadEntries);
    const tr=bikeTransition, t=tr?tr.t/tr.duration:0;
    const mount=tr ? tr.kind==='mount'?t:1-t : 1;
    rider.group.visible=true;
    rider.pose({ contacts:bikeModel.contacts(), mount, style:tr?'ride':bikeFootDown>.01?'footdown':'ride',
      footdown:tr ? (tr.foot ?? 0) : bikeFootDown, standOffset:tr?.offset ?? [0,0], side:bikeStandingSide });
    rider.paintedHead?.update({camera:displayedCamera().position,
      right:(S.location==='field'||S.location==='backroads')&&fieldRight.lengthSq()>.5?fieldRight:camRightH,
      forward:(S.location==='field'||S.location==='backroads')&&fieldFacing.lengthSq()>.5?fieldFacing:camFwdH, bike, tint:TOD[S.timeOfDay].tint,
      fromStanding:tr?.kind === 'mount' && t < .22 ? playerObj?.userData.face : null});
    return true;
  }
  function bikeReport() {
    const b=S.bike, rider=bikeRiders[S.gender];
    return { ...b, groundY:bikeFloor(b), mode:bikeTransition?.kind ?? (b.riding?'riding':'parked'), visible:bikeModel.group.visible,
      riderVisible:!!rider?.group.visible, walkingVisible:!!playerObj?.visible,
      visibleRiderCount:Object.values(bikeRiders).filter(r=>r.group.visible).length,
      speed:bikeMotion.speed,wheel:bikeMotion.wheel,crank:bikeMotion.crank,
      steer:bikeMotion.steer, step:bikeMotion.step, total:bikeMotion.total, pathLeft:bikeMotion.route.length,
      phase:bikeTransition?bikeTransition.t/bikeTransition.duration:null, after:bikeMotion.after, maxMps:BIKE_SPEED,
      contacts:bikeModel.contacts(), rider:rider ? { ...rider.report(),
        visualHead:rider.group.visible ? rider.paintedHead?.report() ?? {source:'procedural'} : null } : null };
  }

  const roadTapRadius = .52;
  const onRoadGrid = () => S.location==='backroads' || S.location==='mountain';
  function showRoadGoal(point) {
    marker.position.set(point.x, playerGroundY(point.x,point.z)+.035, point.z);
    if (S.location === 'mountain') {
      const normal = mountainGroundNormal(point.x,point.z);
      marker.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(normal.x,normal.y,normal.z));
    } else marker.rotation.set(-Math.PI/2,0,0);
    marker.visible = true;
  }
  function roadHasNearGround(grid, point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
    const [i,j] = grid.cellOf(point.x,point.z);
    if (grid.walkable(i,j)) return true;
    const steps = Math.ceil(roadTapRadius/CELL)+1;
    for (let dz=-steps; dz<=steps; dz++) for (let dx=-steps; dx<=steps; dx++) {
      if (grid.walkable(i+dx,j+dz) && distance(grid.center(i+dx,j+dz),point)<=roadTapRadius) return true;
    }
    return false;
  }
  function clickWorld(x, z) {
    if (bikeBusy()) return chooseBikeRoute(x,z);
    if(gallerySitting)return {ok:false};
    if (S.location==='field') {
      if (ridgeLooking) return {ok:false};
      orderField(x>=FIELD_MOUNTAIN_X-.22 ? FIELD_MOUNTAIN_X : x,{home:x<=FIELD_START+.10});
      return {ok:true};
    }
    if (exteriorMode) setCameraFrame('yard', { quiet: true });
    if (buildMode) return { ok: false, reason: '布置模式中' };
    if(S.location==='yard'){
      queuedWalkLink=null;
      const road=homeRoadAt(x,z);
      if(road){if(outboundHomeRoad(road,x,z))return walkHomeRoad(road.id);}
      else if(Math.abs(x-GARDEN_MOUTH.x)<GARDEN_MOUTH.half&&z<GARDEN_MOUTH.z-.10)return walkGardenLane();
    }
    if(S.location==='backroads'||S.location==='market'||S.location==='stream'){
      const door=activeBackroadPorts().find(p=>distance({x,z},backroadDoor(p))<.45);
      if(door)return walkBackroadPort(door);
    }
    if (S.location==='yard' && pointsPastRearMouth(x,z)) return walkToBackPath();
    if (S.location==='mountain') {
      if (Math.hypot(x-RIDGE_BENCH_GATE.x,z-RIDGE_BENCH_GATE.z)<.33) return walkMountainTo('ridge');
      if (Math.hypot(x-RIDGE_MOUNTAIN_EXIT.x,z-RIDGE_MOUNTAIN_EXIT.z)<.33) return walkMountainTo('yard');
    }
    const grid=gridOf(player);
    if (onRoadGrid()) {
      const route=roadTapGoal(grid,S.player,{x,z},roadTapRadius);
      if (!route) {
        message('这边走不过去，点脚边的干路试试。','info');return {ok:false};
      }
      closePanel();
      showRoadGoal(route.target);
      sfx.play('click');
      setGoal(player,{...route.target,stepToCellCenter:true},route.path);
      return {ok:true,cells:player.plan.length,snapped:route.snapped};
    }
    closePanel();
    const [i,j]=grid.cellOf(x,z), n=grid.nearestWalkable(i,j);
    if (!n) return {ok:false};
    showRoadGoal(grid.center(...n));
    sfx.play('click');
    setGoal(player,{x,z});
    return {ok:true,cells:player.plan.length};
  }

  function homeAvailable(item) {
    return item && S.location==='yard' && !buildMode && !exteriorMode
      && (item.curtain ? !houseOutside() : item.group.visible && !item.group.userData.hiddenByCutaway);
  }
  function canUseHome(item,x=S.player.x,z=S.player.z) {
    return householdReach(item,{grid:gridA,zoneOf,cellSize:CELL,radius:INPUT.interactRadiusM},x,z);
  }
  function curtainInView() {
    return curtainView && S.location==='yard' && !exteriorMode && !buildMode && !houseOutside()
      && zoneOf(S.player.x,S.player.z)===curtainView.room && frameName===curtainView.room && curtainView.left>0
      ? curtainView.id : null;
  }
  function useHome(item,action) {
    if(!started || ctx.mode!=='playing' || !homeAvailable(item) || !canUseHome(item)) return false;
    const label=action.label;
    if(!item.play.trigger(action.id)) return false;
    if(item.curtain) curtainView={id:item.id,room:item.room,left:3.6};
    if(item.play.save) homeVisualState.set(item.id,item.play.save());
    item.play.update?.(0,lessMotion.matches);
    lastHomeAction={target:item.id,action:action.id,label,seq:++homeActionSeq};
    report();
    return true;
  }
  function stopHomeApproach() {
    player.goal=null; player.path=[]; player.plan=[];
    hideMarker();
  }
  function approachHome(item) {
    if (item?.id==='broom') return goFarm('sweep');
    if(!homeAvailable(item)) return {ok:false};
    closePanel(); hideMarker();
    const at=householdPosition(item);
    const arrived=()=>{
      if(!homeAvailable(item) || !canUseHome(item)) return;
      if(item.curtain) setCameraFrame(item.room,{quiet:true});
      if (item.id === CHEST_ID || item.id === RICE_JAR_ID) {
        if (item.play.active || useHome(item, item.play.actions[0])) openPanel(item.id);
        return;
      }
      if(item.id === DRYING_RACK_ID || item.play.menu || item.play.actions.length>1) openPanel(item.id);
      else useHome(item,item.play.actions[0]);
    };
    if(canUseHome(item)) { stopHomeApproach(); arrived(); return {ok:true,immediate:true}; }
    setGoal(player,{...at,radius:item.curtain?1.46:INPUT.interactRadiusM,
      accept:(x,z)=>canUseHome(item,x,z),stepToCellCenter:true,onArrive:arrived});
    if(!player.reached) { stopHomeApproach(); message("离得有点远。走近再试。",'info'); }
    return {ok:player.reached,cells:player.plan.length};
  }
  function nearbyHousehold() {
    const here=zoneOf(S.player.x,S.player.z);
    return [...homeActions.values()].filter(e=>e.room===here && homeAvailable(e))
      .sort((a,b)=>Math.hypot(a.group.position.x-S.player.x,a.group.position.z-S.player.z)
        -Math.hypot(b.group.position.x-S.player.x,b.group.position.z-S.player.z));
  }
  function isLifeFurniture(id) {
    return INDOOR_ACTIONS.has(id) || homeActions.has(id);
  }

  const OBJ_INFO = (id) => {
    if(homeActions.has(id)) return householdPosition(homeActions.get(id));
    if (id === BIKE_ID) return {x:S.bike.x,z:S.bike.z,loc:S.bike.location};
    if (id === TV_ID) return { ...TV_SEAT, loc: 'yard' };
    if(id===FISH_TABLE.id)return {...FISH_TABLE,loc:'backroads'};
    if(id===EAVE_LAMP){const hook=lanternHangerAnchor();return hook?{...hook.stand,loc:'yard'}:null;}
    if(id===GALLERY.id)return {...GALLERY.stand,loc:'backroads'};
    if(id==='garden-lane')return {...GARDEN_LANE.exit,loc:'yard'};
    if(typeof id==='string'&&id.startsWith('road-gate:')){
      const port=BACKROAD_PORTS[id.slice(10)];
      return port ? {...backroadDoor(port),loc:S.location} : null;
    }
    if(typeof id==='string'&&id.startsWith('walk-') && WALK_LINKS[id.slice(5)])return {...linkPoint(WALK_LINKS[id.slice(5)],1.18),loc:'field'};
    if (id === REAR_PATH_SIGN.id) return { ...REAR_PATH_SIGN, loc: 'yard' };
    if (id==='walk-alley' && WALK_LINKS[S.location]) return {...WALK_LINKS[S.location].exit,loc:S.location};
    if (id === WALL_STONES.id) return { ...WALL_STONES, loc: 'field' };
    if (id === FIELD_SLUICE.id) return { ...FIELD_SLUICE, loc: 'field' };
    if (id === S.world.sign.id) return { x: S.world.sign.x, z: S.world.sign.z, loc: 'yard' };
    if (id === STREAM.sign.id) return { x: STREAM.sign.x, z: STREAM.sign.z, loc: 'stream' };
    if (id === FISHING_SPOT.id) return { x: FISHING_SPOT.x, z: FISHING_SPOT.z, loc: 'stream' };
    if (id === MARKET.sign.id) return { ...MARKET.sign, loc: 'market' };
    if (id === MARKET.spot.id) return { ...MARKET.spot, loc: 'market' };
    if (id === SHOP.id && shopEnabled) return { ...SHOP,loc:'market' };
    const gathering = TRAIL_SPOTS.find(spot => spot.id === id);
    if (gathering) return { ...gathering, loc:'mountain' };
    if (id === MOUNTAIN.rest.id) return { ...MOUNTAIN.rest, loc: 'mountain' };
    if (id === MOUNTAIN.home.id) return { ...MOUNTAIN.home, loc: 'mountain' };
    if (id === DOG_ID) return dogOuting ? null : { x: S.dog.x, z: S.dog.z, loc: 'yard' };
    if (id === NEST.id) return { x: NEST.x, z: NEST.z, loc: 'yard' };
    if (id === TOOL_RACK.id) return { ...TOOL_RACK.stand, loc:'yard' };
    const bed = gardenBed(id);
    if (bed) return { x: bed.x, z: bed.z, loc: 'yard' };
    const f = S.world.furniture.find((o) => o.id === id);
    if (f) return { x: f.x, z: f.z, loc: 'yard' };
    return null;
  };

  function gardenApproach(bed) {
    const rim = gardenRect(bed);
    const covered = S.world.furniture.some(f => {
      const r = footprint(f);
      return r.x0 < rim.x1 && r.x1 > rim.x0 && r.z0 < rim.z1 && r.z1 > rim.z0;
    });
    if (covered) return null;
    return (x, z) => {
      if (zoneOf(x, z) || !gridA.walkable(...gridA.cellOf(x, z))) return false;
      const edgeX = THREE.MathUtils.clamp(x, rim.x0, rim.x1);
      const edgeZ = THREE.MathUtils.clamp(z, rim.z0, rim.z1);
      const d = Math.hypot(edgeX - x, edgeZ - z);
      if (d <= 0 || d > GARDEN_REACH) return false;
      // 从站位到畦边不绕过近前家具；最后半格属于畦边，不当成落脚点。
      const reach = Math.max(0, d - CELL * 0.65);
      for (let s = CELL / 4; s < reach; s += CELL / 4) {
        if (!gridA.walkable(...gridA.cellOf(x + (edgeX - x) * s / d, z + (edgeZ - z) * s / d))) return false;
      }
      return true;
    };
  }

  function furnitureApproach(id) {
    const furniture = S.world.furniture.find(f => f.id === id);
    const point = opPoint(furniture);
    if (!point || !gridA?.walkable(...gridA.cellOf(point.x, point.z))) return null;
    const zone = zoneOf(furniture.x, furniture.z);
    if (zoneOf(point.x, point.z) !== zone) return null;
    const canUse = (x, z) => {
      if (zoneOf(x, z) !== zone || Math.hypot(x - point.x, z - point.z) > BED_REACH) return false;
      const steps = Math.max(1, Math.ceil(Math.hypot(x - point.x, z - point.z) / (CELL / 4)));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        if (!gridA.walkable(...gridA.cellOf(x + (point.x - x) * t, z + (point.z - z) * t))) return false;
      }
      return true;
    };
    return { point, canUse };
  }
  const bedApproach = () => furnitureApproach(BED_ID);

  function trailHint() {
    return TRAIL_SPOTS.some(spot => !harvestTaken(spot.id))
      ? '路边有山货，点亮光就能过去采。' : '今天的山货都采过了，明天再来吧。';
  }

  function gatherOnTrail(spot) {
    if (!started || ctx.mode !== 'playing' || S.location !== 'mountain' || buildMode || saveFrozen
        || Math.hypot(S.player.x - spot.x, S.player.z - spot.z) > spot.reach || harvestTaken(spot.id)) return;
    const {id,key,amount} = spot;
    const item = MARKET_ITEMS[key];
    if (!Number.isSafeInteger(S.inventory[key] + amount)) return message('行囊装不下了。','warn');
    S.trailHarvest[id] = Math.floor(S.gameTime / 1440);
    S.inventory[key] += amount;
    spendEnergy(2);
    trailForage.update(harvestTaken);
    const hints = {
      wildFruit:'两颗正好熬一小碗果酱。', wildGreens:'配个鸡蛋，回家炒一盘。',
      firewood:'用来生火，能焖一锅笋饭。', bambooShoot:'拿去赶集，或是配山菇煮汤。',
      mountainMushroom:'和小鱼一起炖也鲜。',
    };
    message(spot.verb[0] + '了 ' + amount + ' ' + item.unit + item.label + '。' + hints[key], 'ok', [[key,amount]]);
    sfx.play('click');
    if (panelId === 'trail-basket') refreshPanel();
    updateTop();
    saver.flush('gather-trail');
  }

  function clickObject(id,fromRecipe=false) {
    if(!buildMode&&id?.startsWith('home-road:'))return walkHomeRoad(id.slice(10));
    if(!buildMode&&id==='garden-lane')return walkGardenLane();
    if(!buildMode&&id===REAR_PATH_SIGN.id)return walkToBackPath();
    if(!buildMode&&id==='field-gate')return walkToFieldGate();
    if (!buildMode && typeof id==='string' && id.startsWith('farm:')) return goFarm(id.slice(5));
    if (!buildMode && id==='broom') return goFarm('sweep');
    if (!buildMode && id===BIKE_ID) return bikeApproach();
    if (bikeBusy()) {
      if(typeof id==='string'&&id.startsWith('road-gate:'))return walkBackroadPort(BACKROAD_PORTS[id.slice(10)]);
      if(typeof id==='string'&&id.startsWith('walk-')&&WALK_LINKS[id.slice(5)])return takeWalkLink(id.slice(5));
      if(id==='walk-alley')return walkBackToAlley();
      if (id===S.world.sign.id) return bicycleTravel('stream');
      if (id===STREAM.sign.id || id===MARKET.sign.id) return S.homeRoadReturn ? goHomeRoadBack() : walkBackToAlley();
      message("先下车，再走过去。",'info');
      return {ok:false,reason:'dismount-first'};
    }
    if (id===TV_ID) return approachTelevision();
    if(gallerySitting)return {ok:false};
    if(id===GALLERY.id)return approachGallery();
    if(id===FISH_TABLE.id)return approachLanternTable();
    if(id===EAVE_LAMP)return approachEaveLantern();
    if (id==='fishing-float') {
      if (panelId===FISHING_SPOT.id && canUseFishing()) {
        if (cast?.remaining>0) message('浮漂还在水上，沉下去再收线。','info');
        else if (cast) fishingAction('reel');
      }
      return {ok:true};
    }
    if(typeof id==='string'){
      if(id==='garden-lane')return walkGardenLane();
      if(id.startsWith('road-gate:'))return walkBackroadPort(BACKROAD_PORTS[id.slice(10)]);
      if(id.startsWith('walk-')&&WALK_LINKS[id.slice(5)])return takeWalkLink(id.slice(5));
    }
    if(id==='walk-alley'||id===STREAM.sign.id||id===MARKET.sign.id) return S.homeRoadReturn?goHomeRoadBack():walkBackToAlley();
    if(id===S.world.sign.id)return walkFromHome('stream');
    if (id === WALL_STONES.id) return visitWallStones();
    if (id === FIELD_SLUICE.id) return approachFieldSluice();
    if (id==='field-gate') return walkToFieldGate();
    if (id===REAR_PATH_SIGN.id) return walkToBackPath();
    if (id === MOUNTAIN.home.id) return walkMountainTo('yard');
    if (houseOutside() && isDoorId(id)) {
      const W = S.world;
      const door = W.doors.find(d => d.id === id);
      const seg = wallSegments(W.house).find(s => s.id === door?.wallId);
      if (seg && !seg.sides.every(Boolean)) {
        const cx = (seg.x0 + seg.x1) / 2, cz = (seg.z0 + seg.z1) / 2;
        for (const offset of [.55, .8, 1.05]) for (const sign of [-1, 1]) {
          const x = cx + (seg.axis === 'z' ? sign * offset : 0), z = cz + (seg.axis === 'x' ? sign * offset : 0);
          if (roomAt(W.house, x, z) && gridA.walkable(...gridA.cellOf(x, z))) return clickWorld(x, z);
        }
      }
      return { ok: false };
    }
    // 院外不能隔墙点中家具。饭单可以指定屋内的目的地，仍要走到同一间屋里再使用。
    if (!fromRecipe && houseOutside() && furnitureObjs[id]?.userData.enclosed) return { ok: false };
    if (!buildMode && householdEnabled) {
      const item=homeActions.get(id);
      if(item) return approachHome(item);
      if(furnitureObjs[id] && !isLifeFurniture(id)) return {ok:false,reason:'decorative'};
    }
    if (id === VISITOR_ID) return approachRabbit();
    if (exteriorMode) setCameraFrame(zoneFrameName(), { quiet: true });
    const info = OBJ_INFO(id);
    if (!info) return { ok: false, reason: '没有这个物件' };
    if (info.loc !== S.location) return { ok: false, reason: '不在这个地点' };
    if (buildMode) { select(id); return { ok: true, selected: id }; }
    closePanel();
    sfx.play('click');
    const onArrive = () => {
      if (id === NEST.id) {
        camTarget.set(NEST.x, 0, NEST.z);
        setViewHeight(5.5, true);
        openPanel(id);
      }
      else if (gardenBed(id)) {
        setCameraFrame(gardenBed(id).needsTilling ? 'backGarden' : 'garden', { quiet: true });
        openPanel(id);
      }
      else if (id === TOOL_RACK.id) {
        setCameraFrame('backGarden', {quiet:true});
        openPanel(id);
      }
      else if (id === FISHING_SPOT.id) {
        setCameraFrame('fishing', { quiet: true });
        openPanel(id);
      }
      else if (id === DOG_ID) {
        if (atBoyPetSide()) turnBoy(-camRightH.x, -camRightH.z);
        setCameraFrame('dog', { quiet: true });
        openPanel(DOG_ID);
      }
      else if (id === MARKET.spot.id || id === BENCH_ID || id === SHOP.id) {
        setCameraFrame(id === BENCH_ID ? 'repair' : id === SHOP.id ? 'sodaShop' : 'market', { quiet: true });
        openPanel(id);
      }
      else if (id === FRIDGE_ID) {
        setCameraFrame('kitchen', { quiet:true });
        openPanel(id);
      }
      else openPanel(id);
    };
    hideMarker();
    if (id === DOG_ID) {
      if (useBoyPet()) {
        const spot = dogPose !== 'walking' && findBoyPetStance();
        if (!spot) {
          haltWalking();
          message(dogPose === 'walking' ? '等小狗停下来再摸。' : "这边站不下，绕到小狗另一边。", 'info');
          return { ok:false, reason: dogPose === 'walking' ? 'dog-moving' : 'dog-no-stance' };
        }
        const accept = (x, z) => samePetStance(spot, x, z) && canTouchDogAt(x, z);
        const arriveAtSide = () => {
          if (bikeBusy() || !accept(S.player.x, S.player.z)) return;
          petStance = spot;
          onArrive();
        };
        if (accept(S.player.x, S.player.z)) {
          haltWalking();
          arriveAtSide();
          return { ok: true, immediate: true };
        }
        setGoal(player, { ...spot, radius:.025, accept, stepToCellCenter:true, dog:true, dogPetApproach:true, onArrive:arriveAtSide });
        if (!player.reached) haltWalking();
        return {ok:player.reached, cells:player.path.length};
      }
      if (canTouchDogAt()) {
        player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true };
      }
      setGoal(player, { ...info, radius: DOG_REACH, accept: canTouchDogAt, stepToCellCenter: true, dog: true,
        onArrive: () => { if (canTouchDogAt()) onArrive(); } });
      if (!player.reached) { player.goal = null; player.path = []; }
      return { ok: player.reached, cells: player.path.length };
    }
    if (id === MOUNTAIN.rest.id || info.loc === 'mountain' && info.key) {
      const spot = info;
      const collect = id === MOUNTAIN.rest.id ? onArrive : () => gatherOnTrail(spot);
      const accept = (x = S.player.x, z = S.player.z) => S.location === 'mountain'
        && gridMountain.walkable(...gridMountain.cellOf(x,z)) && Math.hypot(x-spot.x,z-spot.z) <= spot.reach;
      if (accept()) { player.goal = null; player.path = []; collect(); return { ok:true, immediate:true }; }
      setGoal(player, { ...spot, radius:spot.reach, accept, stepToCellCenter:true,
        onArrive:() => { if (accept()) collect(); } });
      return { ok:player.reached, cells:player.plan.length };
    }
    if (id === SHOP.id && sodaMotion?.available && canPlaySodaMotion()) {
      // 先用原寻路走到接瓶落脚点，再开柜窗；近景里的孩子沿用这个脚点。
      const stand = { x: -.625, z: 3.125 };
      const closeEnough = (x = S.player.x, z = S.player.z) =>
        canUseShop(x,z) && Math.hypot(x - stand.x, z - stand.z) < .12;
      if (closeEnough()) {
        player.goal = null; player.path = [];
        onArrive();
        return { ok: true, immediate: true };
      }
      setGoal(player, { ...stand, radius: .12, accept: closeEnough, stepToCellCenter: true,
        onArrive: () => { if (closeEnough()) onArrive(); } });
      if (player.reached) return { ok: true, cells: player.plan.length };
    }
    if (id === FISHING_SPOT.id || id === MARKET.spot.id || id === SHOP.id) {
      const accept = id === FISHING_SPOT.id ? canUseFishing : id === SHOP.id ? canUseShop : canUseMarket;
      if (accept()) {
        player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true };
      }
      const reach = id === FISHING_SPOT.id ? FISHING_SPOT.reach : id === SHOP.id ? SHOP.reach : MARKET.spot.reach;
      setGoal(player, { ...info, radius: reach, accept, stepToCellCenter: true,
        onArrive: () => { if (accept()) onArrive(); } });
      return { ok: player.reached, cells: player.plan.length };
    }
    if (id === TABLE_ID) {
      if (canUseMealTable()) { player.goal = null; player.path = []; onArrive(); return { ok:true, immediate:true }; }
      setGoal(player,{...info,radius:1.2,accept:canUseMealTable,stepToCellCenter:true,
        onArrive:()=>{ if (canUseMealTable()) onArrive(); }});
      return { ok:player.reached, cells:player.plan.length };
    }
    if (id === BED_ID || id === BENCH_ID || id === FRIDGE_ID) {
      const approach = furnitureApproach(id);
      if (!approach) {
        message(`${id === BED_ID ? '床边' : id === FRIDGE_ID ? '冰箱前' : '工作台前'}走不过去。先挪开挡路的家具。`, 'info');
        return { ok: false, reason: 'approach_blocked' };
      }
      if (approach.canUse(S.player.x, S.player.z)) {
        player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true };
      }
      setGoal(player, { ...approach.point, radius: BED_REACH, accept: approach.canUse, stepToCellCenter: true,
        onArrive: () => { if (furnitureApproach(id)?.canUse(S.player.x, S.player.z)) onArrive(); } });
      if (id === FRIDGE_ID && !player.reached) {
        haltWalking();
        message('去冰箱的路堵住了。','info');
      }
      return { ok: player.reached, cells: player.plan.length };
    }
    if (id === TOOL_RACK.id) {
      const accept = (x,z) => !zoneOf(x,z) && gridA.walkable(...gridA.cellOf(x,z))
        && Math.hypot(x-TOOL_RACK.stand.x,z-TOOL_RACK.stand.z)<=TOOL_RACK.reach;
      if (accept(S.player.x,S.player.z)) {player.goal=null;player.path=[];onArrive();return {ok:true,immediate:true};}
      setGoal(player,{...TOOL_RACK.stand,radius:TOOL_RACK.reach,accept,stepToCellCenter:true,onArrive:()=>{if(accept(S.player.x,S.player.z))onArrive();}});
      if (!player.reached) message('农具旁的路挡住了，挪开东西再来。','info');
      return {ok:player.reached,cells:player.plan.length};
    }
    if (id === NEST.id) {
      const canUse = (x, z) => !zoneOf(x, z) && Math.hypot(x - NEST.x, z - NEST.z) <= NEST.approachRadius;
      if (canUse(S.player.x, S.player.z)) {
        player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true };
      }
      setGoal(player, { ...info, radius: NEST.approachRadius, accept: canUse, onArrive });
      return { ok: true, cells: player.plan.length };
    }
    const plot = gardenBed(id);
    if (plot) {
      const accept = gardenApproach(plot);
      if (!accept) {
        message('菜畦上放着家具，挪开了再种。', 'info');
        return { ok: false, reason: 'garden_blocked' };
      }
      if (accept(S.player.x, S.player.z)) {
        player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true };
      }
      const radius = Math.hypot(plot.w, plot.d) / 2 + GARDEN_REACH;
      setGoal(player, { ...info, radius, accept, onArrive: () => {
        if (gardenApproach(plot)?.(S.player.x, S.player.z)) onArrive();
      } });
      return { ok: player.reached, cells: player.plan.length };
    }
    if (inReach(S.player.x, S.player.z, info.x, info.z)) { player.goal = null; player.path = []; onArrive(); return { ok: true, immediate: true }; }
    setGoal(player, reachGoal(info.x, info.z, { onArrive }));
    return { ok: player.reached, cells: player.plan.length };
  }

  function goBuyRice() {
    if (walkFromHome('market').ok) marketTab = 'buy';
  }

  function trailLink(leg) {
    if (leg?.source!=='field') return null;
    if (leg.destination==='backroads') return leg.from+'-'+leg.to;
    if (leg.destination==='yard') return leg.to==='02' ? 'garden' : null;
    return WALK_LINKS[leg.destination]?.id;
  }
  function crossTrail(leg) {
    const {from,to,source,destination}=leg;
    const link=trailLink(leg);
    if (link) return takeWalkLink(link);
    const port=BACKROAD_PORTS[from+'-'+to] || BACKROAD_PORTS[to+'-'+from];
    if (port) return walkBackroadPort(port);
    if (source==='yard') {
      if (destination==='mountain') return walkToBackPath();
      if (from==='02') return walkGardenLane();
      return walkHomeRoad(destination);
    }
    if (source==='mountain') return walkMountainTo(destination==='field'?'ridge':'yard');
    if (source==='field') return destination==='mountain' ? orderField(FIELD_END) : orderField(FIELD_START,{home:true});
    return destination==='yard' ? goHomeRoadBack() : walkBackToAlley();
  }

  function approachDestination(id,action) {
    if (action && S.bike.riding) {
      if (action==='picnic' && ['09','22','21'].includes(id)) {
        const [x,z]=BACKROAD_PLACES[id]?.xy ?? (id==='21'?[FISHING_SPOT.x,FISHING_SPOT.z]:[BRIDGE_THROW_X,fieldZ(BRIDGE_THROW_X)]);
        return chooseBikeRoute(x,z,{picnic:id});
      }
      return dismountAndWalk(()=>approachDestination(id,action),'先停好车，走过去看看。');
    }
    if (action && action!=='picnic') return clickObject(action,true);
    if (S.location==='field') {
      const x=id==='05'?WALL_STONES.stand:CORRIDOR.find(([,key])=>key===id)[0];
      return orderField(x);
    }
    const spot={'01':S.world.spawn,'02':GARDEN_BEDS[0],'03':NEST,'04':FIELD_YARD_LANDING,
      '07':MARKET.spot,'07a':SHOP,'21':FISHING_SPOT,'31':REAR_MOUNTAIN_LANDING,'32':MOUNTAIN.rest}[id];
    if (!S.bike.riding) {
      if (id==='21' && action==='picnic') return clickWorld(FISHING_SPOT.x,FISHING_SPOT.z);
      if (id==='01' && S.fishLantern.holder==='bag' && !action) return approachEaveLantern();
      if (['02','03','07','07a','21','32'].includes(id)) return clickObject(spot.id);
    }
    if (spot) return clickWorld(spot.x,spot.z);
    const [x,z]=BACKROAD_PLACES[id].xy;
    return clickWorld(x,z);
  }

  function walkFromHome(id) {
    if(HOME_ROADS[id])return walkHomeRoad(id);
    if (bikeBusy()) return bicycleTravel(id);
    if(S.location!=='yard'||buildMode||!WALK_LINKS[id])return {ok:false};
    queuedWalkLink=id;
    return walkToFieldGate(true);
  }

  function walkGardenLane(){
    if (S.bike.riding) return chooseBikeRoute(GARDEN_LANE.exit.x,GARDEN_LANE.exit.z,{to:'field',link:'garden'});
    if (bikeTransition)return {ok:false};
    if(S.location!=='yard'||buildMode)return {ok:false};
    queuedWalkLink=null;closePanel();hideMarker();
    if(camMode==='preset'){
      camTarget.set(S.player.x,0,S.player.z);
      setCameraFrame('yard',{quiet:true});
    }
    setGoal(player,{...GARDEN_LANE.exit,stepToCellCenter:true,onArrive:()=>{
      if(S.location==='yard'&&distance(S.player,GARDEN_LANE.exit)<.17)switchLocation('field',{link:'garden'});
    }});
    return {ok:player.reached};
  }

  const hubBackroadPorts=Object.values(BACKROAD_PORTS).filter(p=>p.source.location!=='field');
  const activeBackroadPorts=() => S.location==='backroads'
    ? backroads.regions[S.backroad].ports : hubBackroadPorts.filter(p=>p.source.location===S.location);
  const backroadDoor=port => S.location==='backroads' ? port.gate : port.source.exit;
  function crossBackroadPort(port, home=false){
    if(S.location==='backroads'){
      if (port.source.location==='field') {
        linkedReturnHome=home;
        switchLocation('field',{link:port.id,bike:S.bike.riding});
      } else {
        switchLocation(port.source.location,{port:port.id,bike:S.bike.riding});
        if (home && S.location===port.source.location) walkBackToAlley(true);
      }
    }else if(S.location===port.source.location)switchLocation('backroads',{port:port.id,bike:S.bike.riding});
  }
  function walkBackroadPort(port, {home=false, prepared=null}={}){
    if(S.bike.riding) return S.location==='field' ? takeWalkLink(port?.id) : rideToPort(port,home);
    if(bikeTransition)return {ok:false};
    if(!port||buildMode)return {ok:false};
    if(S.location==='field'&&port.source.location==='field')return takeWalkLink(port.id);
    if(!activeBackroadPorts().includes(port))return {ok:false};
    const gate=backroadDoor(port);
    const path=prepared ?? findPath(gridOf(player),S.player,gate);
    if (!path.reached) {
      message('这个路口过不去，顺脚下的路往回走。','info');return {ok:false};
    }
    const from=S.location, region=S.backroad;
    closePanel();showRoadGoal(gate);
    if(from!=='backroads'&&camMode==='preset'){
      camTarget.set(S.player.x,0,S.player.z);
      setCameraFrame('yard',{quiet:true});
    }
    setGoal(player,{...gate,stepToCellCenter:true,onArrive:()=>{
      if (S.location===from && S.backroad===region && distance(S.player,gate)<.18) crossBackroadPort(port,home);
    }},path);
    return {ok:player.reached};
  }

  // 从能走到的路口折返，再沿原路回院。不同支路之间不抄近路穿田。
  function walkVillageHome() {
    if(S.bike.riding)return bikeVillageHome();
    if (S.location!=='backroads' || buildMode || gallerySitting) return {ok:false};
    const here=gridOf(player);
    let best=null;
    for (const port of activeBackroadPorts()) {
      if (!here.walkable(...here.cellOf(port.gate.x,port.gate.z))) continue;
      const path=findPath(here,S.player,port.gate);
      if (!path.reached) continue;
      const hub=port.source.location;
      const link=WALK_LINKS[hub==='field'?port.id:hub];
      if (!link) continue;
      let metres=pathMeters(here,path.cells)+link.length+Math.abs(link.fork-FIELD_START);
      if (hub!=='field') {
        const grid=hub==='market'?gridMarket:gridB;
        const next=findPath(grid,port.source.entry,link.exit);
        if (!next.reached) continue;
        metres+=pathMeters(grid,next.cells);
      }
      if (!best || metres<best.metres) best={port,path,metres};
    }
    if (!best) {
      message('这儿找不到通往院子的路，先沿路牌往回走。','info');return {ok:false};
    }
    const walking=walkBackroadPort(best.port,{home:true,prepared:best.path});
    if (walking.ok) message('正沿路回小屋。','info');
    return walking;
  }

  function walkToFieldGate(chain=false) {
    if(!chain)return walkHomeRoad('field');
    if (S.location!=='yard' || buildMode) return {ok:false};
    if(!chain)queuedWalkLink=null;
    closePanel();
    if (exteriorMode || frameName==='villageEdge') setCameraFrame('yard',{quiet:true});
    // 先让原来的网格寻路穿过篱笆口；到院外一步才切景。
    setGoal(player,{ ...FIELD_YARD_APPROACH,onArrive:()=> {
      const p=S.player;
      if (S.location==='yard' && p.z<FIELD_GATE.z && Math.abs(p.x-FIELD_GATE.x)<FIELD_GATE.halfWidth) switchLocation('field');
    }});
    return {ok:player.reached};
  }

  function setGallerySitting(on,{focus=true}={}){
    if(gallerySitting===on)return;
    gallerySitting=on;
    gallerySince=performance.now();
    backroadScene.gallery.view(on);
    hideMarker();
    msgTimer=0;msgEl.style.display='none';
    placeCamera();renderButtons();
    if(focus)btns.querySelector(on?'[data-gallery-leave]':'[data-road-dest="porch-seat"]')?.focus({preventScroll:true});
  }
  function approachGallery(){
    if(!atGallery()||gallerySitting||buildMode)return {ok:false};
    closePanel();
    setGoal(player,{...GALLERY.stand,stepToCellCenter:true,onArrive:()=>{
      if(!atGallery()||distance(S.player,GALLERY.stand)>GALLERY.reach)return;
      setGallerySitting(true);
      sfx.play('woodTap');
    }});
    return {ok:player.reached};
  }
  window.addEventListener('keydown',e=>{
    if(!gallerySitting||ctx.mode!=='playing'||reading()||
      (e.code!=='Escape'&&e.code!=='KeyE')||e.repeat)return;
    e.preventDefault();e.stopImmediatePropagation();setGallerySitting(false);
  },true);

  function walkToBackPath() {
    if (S.bike.riding) return chooseBikeRoute(REAR_YARD_LANDING.x,REAR_YARD_LANDING.z,{parkAtFoot:true,fromYard:true});
    if(bikeTransition)return {ok:false};
    if (S.location !== 'yard' || buildMode) return {ok:false};
    closePanel();
    if (exteriorMode) setCameraFrame('yard',{quiet:true});
    setGoal(player,{...RIDGE_YARD_OUT,stepToCellCenter:true,onArrive:()=>{
      if(S.location==='yard' && S.player.z>=RIDGE_YARD_MOUTH.z
          && Math.abs(S.player.x-RIDGE_YARD_MOUTH.x)<RIDGE_YARD_MOUTH.halfWidth) switchLocation('mountain','backPath');
    }});
    return {ok:player.reached};
  }

  function walkMountainTo(to) {
    if (S.location !== 'mountain' || buildMode) return {ok:false};
    const point = to==='ridge' ? RIDGE_BENCH_GATE : RIDGE_MOUNTAIN_EXIT;
    closePanel();
    setGoal(player,{...point,stepToCellCenter:true,onArrive:()=>{
      if(S.location==='mountain' && nearMountainJoint(point)) crossMountainJoint(to);
    }});
    return {ok:player.reached};
  }

  const nearMountainJoint = joint => Math.hypot(S.player.x-joint.x, S.player.z-joint.z) <= joint.reach;
  function crossMountainJoint(to) {
    if(to==='ridge') switchLocation('field','ridge');
    else switchLocation('yard','backPath');
  }

  const atFieldSluice = () => S.location === 'field' && fieldFrame(S.player.x) === 'gate';
  const onBambooDike = () => S.location === 'field' && fieldFrame(S.player.x) === 'bamboo';
  const nearFootbridge = () => S.location === 'field' && fieldFrame(S.player.x) === 'footbridge';
  const onForestPath = () => S.location === 'field' && fieldFrame(S.player.x) === 'forest';
  const byFallenSpur = () => S.location === 'field' && fieldFrame(S.player.x) === 'fallen';
  const inClearing = () => S.location === 'field' && fieldFrame(S.player.x) === 'clearing';
  const atFootbridgeBank = () => nearFootbridge() && S.player.x >= FIELD_FOOTBRIDGE_BANK-.085;
  const ridgeWaypoint = x => RIDGE_STOPS.find(s=>s.x>x+.075);
  const previousRidgeWaypoint = x => RIDGE_STOPS.findLast(s=>s.x<x-.075);
  const canLookRidge = () => S.location==='field' && fieldGoal===null && Math.abs(S.player.x-FIELD_LOOKOUT_X)<.72;

  function setRidgeLooking(on) {
    if (on && !canLookRidge()) return;
    ridgeLooking = on;
    fieldRoute.setRidgeView(on);
    hideMarker();
    applyTimeOfDay();
    renderButtons();
    if(on) {
      msgTimer = 0;
      msgEl.style.display = 'none';
    }
    btns.querySelector(on ? 'button.on' : '.bs-look-outer')?.focus({ preventScroll:true });
  }

  function approachNightWalk(activity) {
    if (S.timeOfDay!=='night' || S.location!=='field' || fieldFrame(S.player.x)!==activity.frame) return;
    if (Math.abs(S.player.x-activity.x)>.13) {
      orderField(activity.x,{ activity:activity.id });
      return;
    }
    fieldGoal=null;fieldActivity=null;aimingAtCreek=false;
    fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=false;
    hideMarker();
    openPanel(activity.id);
    placeCamera();
    panel.querySelector('button')?.focus({preventScroll:true});
  }

  const onStoneBridge = () => S.location==='field' && fieldFrame(S.player.x)==='bridge';
  function visitWallStones() {
    if (S.location!=='field' || fieldFrame(S.player.x)!=='alley') return {ok:false};
    if (Math.abs(S.player.x-WALL_STONES.stand)>.17) {
      orderField(WALL_STONES.stand,{ activity: 'stones' });
    } else {
      fieldGoal = null;
      fieldGoingHome = fieldGoingMarket = fieldLookingOnArrival = false;
      hideMarker();
      openPanel(WALL_STONES.id);
      panel.querySelector('button')?.focus({ preventScroll: true });
    }
    return {ok:true};
  }

  function startStoneThrow() {
    if (!onStoneBridge() || fieldPlay.flying) return;
    if (aimingAtCreek) { aimingAtCreek=false; syncFieldActions(); return; }
    if (!S.fieldPlay.stones) { message('巷口的石槽里有扁石，可以回去捡。','info'); return; }
    if (Math.abs(S.player.x-BRIDGE_THROW_X)>.24) {
      orderField(BRIDGE_THROW_X,{ activity: 'throw' });
      return;
    }
    fieldGoal = null;
    fieldGoingHome = fieldGoingMarket = fieldLookingOnArrival = false;
    hideMarker();
    aimingAtCreek = true;
    message("点一处水面丢石，也可以选近处或远处。",'info');
    syncFieldActions();
  }

  function throwStone(point) {
    if (!aimingAtCreek || !onStoneBridge() || fieldPlay.flying || !S.fieldPlay.stones) return;
    if (Math.abs(S.player.x-BRIDGE_THROW_X)>.32) return;
    const from = { x:S.player.x, z:fieldZ(S.player.x)+.89, y:fieldY(S.player.x)+.55 };
    const to = { x:point.x, z:point.z, y:point.y ?? -.44 };
    if (!fieldPlay.toss(from,to,(landed)=>{
      fieldRoute.splashCreek?.(landed.x, landed.z);
      if(onStoneBridge()){ sfx.play('fishBite'); message('扁石落进水里。','ok'); }
    },lessMotion.matches)) return;
    S.fieldPlay.stones -= 1;
    aimingAtCreek = false;
    syncFieldActions();
    if(!saveFrozen) saver.flush('bridge-stone');
  }

  function approachFieldSluice() {
    if (!atFieldSluice()) return { ok: false };
    if (panelId === FIELD_SLUICE.id) return { ok: true };
    if (Math.abs(S.player.x - FIELD_SLUICE.approachX) <= FIELD_SLUICE.reach) {
      fieldGoal = null;
      fieldGoingHome = fieldGoingMarket = fieldLookingOnArrival = false;
      hideMarker();
      msgTimer = 0;
      msgEl.style.display = 'none';
      openPanel(FIELD_SLUICE.id);
      placeCamera();
      panel.querySelector('button')?.focus({ preventScroll: true });
    } else orderField(FIELD_SLUICE.approachX, { look: true });
    return { ok: true };
  }

  function isZhouAtSluice() {
    return isSluiceMorning(S.gameTime);
  }

  function sluiceHelpPhase() {
    if (helpingSluice) {
      const t = helpingSluice.progress;
      return t < .41 ? 'holding' : t < .73 ? 'wedging' : 'settling';
    }
    return S.fieldPlay.sluiceSecured ? 'done' : isZhouAtSluice() ? 'ready' : 'absent';
  }

  function focusSluicePanel() {
    (panel.querySelector('.on') || panel.querySelector('button'))?.focus({ preventScroll: true });
  }

  function startSluiceHelp() {
    if (panelId !== FIELD_SLUICE.id || !atFieldSluice() || sluiceHelpPhase() !== 'ready'
        || ctx.mode !== 'playing' || document.hidden) return;
    if (Math.abs(S.player.x - FIELD_SLUICE.approachX) > FIELD_SLUICE.reach) return;
    helpingSluice = { progress:0, open:S.fieldPlay.sluiceOpen, cue:false };
    refreshPanel();
    focusSluicePanel();
  }

  function finishSluiceHelp() {
    if (!helpingSluice || S.fieldPlay.sluiceSecured) return;
    helpingSluice = null;
    S.fieldPlay.sluiceSecured = true;
    S.fieldPlay.sluiceOpen = false;
    refreshPanel();
    focusSluicePanel();
    if (!saveFrozen) saver.flush('sluice-help');
  }

  function updateSluiceHelp(dt, active) {
    if (helpingSluice && active) {
      const job = helpingSluice;
      job.progress = Math.min(1, job.progress + Math.min(.075,dt) / SLUICE_HELP_SECONDS);
      if (!job.cue && job.progress >= .73) {
        job.cue = true;
        sfx.play('woodTap');
      }
      if (job.progress >= 1) finishSluiceHelp();
      else {
        const caption = panel.querySelector('[data-sluice-action]');
        const text = job.progress < .40 ? "蹲下，手扶在板边。" :
          job.progress < .52 ? "周姨：“扶住了啊，我拿石头。”" :
          job.progress < .73 ? "楔石推到槽底了。" : "板不晃了，底下只淌着细细一股水。";
        if (caption && caption.textContent !== text) caption.textContent = text;
      }
    }
    const present = !!helpingSluice || isZhouAtSluice();
    if (panelId === FIELD_SLUICE.id && seenSluicePresence !== present && !helpingSluice && !S.fieldPlay.sluiceSecured) {
      const wasFocused = panel.contains(document.activeElement);
      refreshPanel();
      if (wasFocused) focusSluicePanel();
    }
    seenSluicePresence = present;
    sluiceHelpScene.update({
      present:present && atFieldSluice(), progress:helpingSluice?.progress ?? null,
      completed:S.fieldPlay.sluiceSecured, gender:S.gender, open:helpingSluice?.open ?? S.fieldPlay.sluiceOpen,
      playerX:S.player.x, playerY:fieldY(S.player.x), playerZ:S.player.z,
      close:panelId===FIELD_SLUICE.id, reduced:lessMotion.matches,
    });
    if (helpingSluice) {
      const initial = helpingSluice.open ? 1 : .67;
      const narrow = THREE.MathUtils.smoothstep(helpingSluice.progress, .73, .91);
      return { boardOffsetY:sluiceHelpScene.diagnostic.boardOffsetY, flow:THREE.MathUtils.lerp(initial,.22,narrow) };
    }
    if (S.fieldPlay.sluiceOpen) return null;
    if (S.fieldPlay.sluiceSecured) return {flow:.22};
    if (present) return {flow:.67};
    return null;
  }

  function branchCamera() {
    const link = WALK_LINKS[S.walkLink.id], p = S.player;
    const start = Math.min(1,S.walkLink.meters/1.7);
    if(link.added){
      const old=fieldCamera(link.fork), y=linkY(link,S.walkLink.meters);
      const blend=(a,b)=>a.map((n,i)=>n+(b[i]-n)*start);
      return {eye:blend(old.eye,[p.x+6.6,y+5.35,p.z+4.9]),
        focus:blend(old.focus,[p.x,y+.17,p.z]),span:old.span+(6.55-old.span)*start};
    }
    return {eye:[3.7*(1-start)+(p.x+6.6)*start,5.27,1.7*(1-start)+(p.z+4.2)*start],
      focus:[-5.45*(1-start)+p.x*start,.14,-1.55*(1-start)+p.z*start],span:6.25};
  }

  function takeWalkLink(id,meters){
    const link=WALK_LINKS[id];
    if(!link||S.location!=='field'||ridgeLooking)return {ok:false};
    // 点到路口最后一小段，继续走到接缝才换景。
    const end=meters==null||meters>link.length-.23 ? link.length : meters<.15 ? 0 : meters;
    if(S.bike.riding){
      const p=linkPoint(link,end);
      const after=end===link.length ? link.to==='backroads' ? {crossPort:link.id} : {to:link.to,garden:link.id==='garden',lane:!link.added}
        : end===0 ? {fieldFork:true} : null;
      return chooseBikeRoute(p.x,p.z,after);
    }
    if (S.walkLink?.id===id) return aimAlongBranch(end);
    if(S.walkLink)return {ok:false};
    orderField(link.fork,{activity:{kind:'walk-link',id,meters:end}});
    return {ok:true};
  }

  function startWalkLink(link, meters=0, target=null) {
    queuedMainRoad=null;
    S.walkLink={id:link.id,meters};
    Object.assign(S.player,linkPoint(link,meters));
    branchGoal=target;
    renderButtons();
  }

  function aimAlongBranch(metres,{home=false, main=null}={}) {
    if(S.bike.riding && S.walkLink) {
      const link=WALK_LINKS[S.walkLink.id],p=linkPoint(link,metres);
      const after=metres===0?{fieldFork:true,home,main}:metres===link.length ? link.to==='backroads'?{crossPort:link.id,home}
        : {to:link.to,garden:link.id==='garden',lane:!link.added}:null;
      return chooseBikeRoute(p.x,p.z,after);
    }
    if (!S.walkLink) return {ok:false};
    closePanel();
    const link=WALK_LINKS[S.walkLink.id];
    linkedReturnHome=home;
    queuedMainRoad=main;
    branchGoal=metres;
    const point=linkPoint(link,metres);
    marker.position.set(point.x,linkY(link,metres)+.035,point.z);
    marker.rotation.set(-Math.PI/2,0,0);
    marker.visible=Math.abs(metres-S.walkLink.meters)>.025;
    return {ok:true};
  }

  function stepWalkLink(dt,axis) {
    const active=S.walkLink, link=WALK_LINKS[active.id], p=S.player;
    const oldMeters=active.meters;
    const a=linkPoint(link,active.meters-.15), b=linkPoint(link,active.meters+.15);
    const norm=Math.max(.03,Math.hypot(b.x-a.x,b.z-a.z));
    const ax=fieldFacing.x*axis.y+fieldRight.x*axis.x;
    const az=fieldFacing.z*axis.y+fieldRight.z*axis.x;
    const move=(ax*(b.x-a.x)+az*(b.z-a.z))/norm;
    const manual=Math.hypot(axis.x,axis.y)>.14;
    if (manual) {
      branchGoal=null;linkedReturnHome=false;queuedMainRoad=null;hideMarker();
      if (Math.abs(move)<=.05) return 0;
    }
    const target=manual?(move>0?link.length:0):branchGoal;
    if(target===null)return 0;
    const pace=walkSpeed()*(manual?Math.min(1,Math.abs(move)):1);
    const remaining=target-active.meters, dist=Math.min(Math.abs(remaining),pace*dt);
    active.meters+=Math.sign(remaining)*dist;
    Object.assign(p,linkPoint(link,active.meters));
    if(Math.abs(active.meters-target)<1e-7){
      branchGoal=null;hideMarker();
      if(target===link.length){
        if(link.to==='backroads')switchLocation('backroads',{port:link.id});
        else if(link.to==='yard')switchLocation('yard','gardenLane');
        else switchLocation(link.to,'lane');
      }
      else if(target===0){
        S.walkLink=null;
        Object.assign(p,cleanFieldPos({x:link.fork}));
        const next=queuedMainRoad;
        queuedMainRoad=null;
        if (linkedReturnHome) {linkedReturnHome=false;orderField(FIELD_START,{home:true});}
        else if (next!==null) {
          renderButtons();orderField(next,{home:next<=FIELD_START+.10});
        } else renderButtons();
        commit('lane-fork');
      }else commit('lane-stop');
    }
    return Math.hypot(dist,linkY(link,oldMeters+Math.sign(remaining)*dist)-linkY(link,oldMeters));
  }

  function orderField(x,{home=false,market=false,look=false,activity=null}={}) {
    if(S.bike.riding && S.location==='field'){
      if(activity?.kind==='walk-link')return takeWalkLink(activity.id,activity.meters);
      const after=home||x<=FIELD_START+.10 ? {to:'yard',homeRoad:'field'}:null;
      return chooseBikeRoute(x,fieldZ(x),after);
    }
    if (S.location!=='field' || ridgeLooking) return;
    closePanel();
    fieldGoal=cleanFieldPos({x}).x;
    fieldGoingHome=home;
    fieldGoingMarket=market;
    fieldLookingOnArrival=look;
    fieldActivity=activity; aimingAtCreek=false;
    marker.position.set(fieldGoal,fieldY(fieldGoal)+.028,fieldZ(fieldGoal));
    marker.rotation.set(-Math.PI/2,0,0);
    marker.visible = Math.abs(fieldGoal-S.player.x)>.025;
  }

  function fieldStop(direction) {
    const next=nextFieldStop(S.player.x,direction);
    if (next!==undefined) orderField(next);
  }

  function stepFieldMovement(dt, axis) {
    if(S.walkLink)return stepWalkLink(dt,axis);
    const p=S.player, x0=p.x,z0=p.z, y0=fieldY(x0);
    const dir=fieldFacing.x*axis.y+fieldRight.x*axis.x;
    const side=fieldFacing.z*axis.y+fieldRight.z*axis.x;
    // 推向岔口两侧的干路就能拐进去，不需要先按目的地按钮。
    if(Math.abs(side)>.35 && Math.abs(side)>Math.abs(dir)*.83){
      const link=fieldLinksAt(p.x).find(l=>Math.abs(p.x-l.fork)<.17
        && Math.sign(l.stations[1].z-l.stations[0].z)===Math.sign(side));
      if(link){
        fieldActivity=null;fieldGoal=null;fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=false;
        aimingAtCreek=false; hideMarker();
        startWalkLink(link);
        return stepWalkLink(dt,axis);
      }
    }
    if (Math.abs(dir)>.045) {
      fieldGoal=null; fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=false;
      fieldActivity=null; aimingAtCreek=false; hideMarker();
    }
    const manual = Math.abs(dir) > .045;
    const target = manual ? (dir>0?FIELD_END:FIELD_START) : fieldGoal;
    if(manual&&p.x===FIELD_START&&dir<0){switchLocation('yard');return 0;}
    if (target===null || target===p.x) {
      fieldMoveSpeed=0;
      // 目标恰好与脚点重合时，仍须完成到达回调。
      if (target===null || manual) return 0;
    }
    const maxPace = walkSpeed();
    let pace = maxPace;
    if (boyWalkReady() && !lessMotion.matches) {
      fieldMoveSpeed += (maxPace - fieldMoveSpeed) * (1 - Math.exp(-dt / .07));
      pace = manual ? fieldMoveSpeed
        : Math.max(.12, Math.min(fieldMoveSpeed, Math.sqrt(2.7 * Math.abs(target - p.x))));
    }
    p.x=fieldStep(p.x,target,pace*dt*(manual?Math.min(1,Math.abs(dir)):1));
    p.z=fieldZ(p.x);
    const walked=Math.hypot(p.x-x0,p.z-z0,fieldY(p.x)-y0);
    if (p.x === FIELD_MOUNTAIN_X) {
      switchLocation('mountain','ridge');
    } else if (p.x===target && fieldGoal!==null) {
      const goHome = fieldGoingHome, goMarket = fieldGoingMarket;
      const look = fieldLookingOnArrival, activity=fieldActivity;
      fieldActivity=null;
      fieldGoal = null;
      fieldGoingHome = fieldGoingMarket = fieldLookingOnArrival = false;
      hideMarker();
      if (goHome && p.x === FIELD_START) switchLocation('yard');
      else if (goMarket && p.x === FIELD_START && shopEnabled) switchLocation('market');
      else {
        if (look) approachFieldSluice();
        if (activity==='stones') visitWallStones();
        if (activity==='throw') startStoneThrow();
        if (activity===NIGHT_WALK.moon.id) approachNightWalk(NIGHT_WALK.moon);
        if (activity===NIGHT_WALK.glade.id) approachNightWalk(NIGHT_WALK.glade);
        if (activity?.kind==='walk-link') startWalkLink(WALK_LINKS[activity.id],0,activity.meters);
        renderButtons();
        commit('field-stop');
      }
    }
    return walked;
  }

  function walkBackToAlley(home=false){
    if(S.homeRoadReturn && home)return goHomeRoadBack();
    if(S.bike.riding){
      const link=WALK_LINKS[S.location];
      return link ? chooseBikeRoute(link.exit.x,link.exit.z,{to:'field',link:link.id,home}) : {ok:false};
    }
    if(bikeTransition)return {ok:false};
    const link=WALK_LINKS[S.location];
    if(!link||buildMode)return {ok:false};
    linkedReturnHome=home;
    closePanel();
    hideMarker();
    setGoal(player,{...link.exit,stepToCellCenter:true,onArrive:()=>{
      if(S.location===link.id&&Math.hypot(S.player.x-link.exit.x,S.player.z-link.exit.z)<.22) switchLocation('field',link.id);
    }});
    return {ok:player.reached};
  }

  function switchLocation(to, journey) {
    const arrivedByBike = journey===true || journey?.bike===true;
    if (bikeBusy() && !arrivedByBike) return bicycleTravel(to);
    const destinationRegion=journey?.port?BACKROAD_PORTS[journey.port]?.region:null;
    const arrivalRoad = roadForBike(to,destinationRegion);
    if (arrivedByBike && !arrivalRoad) return;
    if (buildMode) return message("要出门，先结束布置。", 'warn');
    if (to === S.location || !Object.hasOwn(PLACE_LABELS, to)) return;
    closePanel();
    setGallerySitting(false,{focus:false});
    const from=S.location;
    const crossing=journey&&typeof journey==='object'?journey:null;
    const homeRoad=crossing?.homeRoad?HOME_ROADS[crossing.homeRoad]:null;
    const port=crossing?.port?BACKROAD_PORTS[crossing.port]:null;
    const returnLink=to==='field' ? WALK_LINKS[crossing?.link ?? (journey===from ? from : '')] : null;
    const destinationLink=journey==='lane'||crossing?.lane ? WALK_LINKS[to] : null;
    const gardenReturning=to==='yard'&&(journey==='gardenLane'||crossing?.garden);
    const outbound=from==='yard'&&to==='field' ? queuedWalkLink : null;
    queuedWalkLink=null;
    S.walkLink=null;branchGoal=null;queuedMainRoad=null;
    if(!returnLink)linkedReturnHome=false;
    fieldActivity=null; aimingAtCreek=false;
    fieldGoal=null; fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=false; fieldReturning=to==='yard'&&from==='field'&&!gardenReturning;
    ridgeReturning=to==='yard' && journey==='backPath';
    ridgeLooking=false;
    fieldRoute?.setRidgeView(false);
    S.location = to;
    S.homeRoadReturn=homeRoad && ['stream','market'].includes(to) ? homeRoad.id : null;
    S.backroad=to==='backroads'?port.region:null;
    fieldMoveSpeed = 0;
    if (to !== 'yard') stopCatWaterPath();
    player.goal = null; player.path = []; player.plan = [];
    const laneDistance=returnLink?.length-(returnLink?.added?.72:.30);
    const spawn = returnLink ? linkPoint(returnLink,laneDistance)
      : port ? to==='backroads' ? port.inside : port.source.entry
      : homeRoad && to==='yard' ? homeRoad.entry
      : gardenReturning ? GARDEN_LANE.entry
      : destinationLink ? destinationLink.entry
      : to === 'field' ? cleanFieldPos(journey==='ridge' ? {x:FIELD_MOUNTAIN_LANDING} : null)
      : to === 'mountain' ? journey==='ridge' ? RIDGE_BENCH_ENTRY : journey==='backPath' ? REAR_MOUNTAIN_LANDING : MOUNTAIN.spawn
      : fieldReturning ? FIELD_YARD_APPROACH : ridgeReturning ? RIDGE_YARD_OUT
      : to === 'market' ? from==='field'&&shopEnabled?ALLEY_MARKET_LANDING:MARKET.spawn : to === 'stream' ? STREAM.spawn : S.world.spawn;
    if (arrivedByBike) {
      const curb = to==='stream' ? {x:-2.55,z:-.75} : spawn;
      const anchor = bikePositionAt(arrivalRoad,curb.x,curb.z,Math.max(arrivalRoad.w,arrivalRoad.h)) || spawn;
      Object.assign(S.bike,{...anchor,location:to,backroad:to==='backroads'?destinationRegion:undefined});
      Object.assign(S.player,anchor);
    } else { S.player.x=spawn.x; S.player.z=spawn.z; }
    if(returnLink)S.walkLink={id:returnLink.id,meters:laneDistance};
    updateSceneMusic();
    updateAmbient();
    hideMarker();
    pan.set(0, 0, 0);
    camTarget.set(S.player.x, 0, S.player.z);
    applyLocation();
    setCameraFrame(to === 'mountain' ? 'mountain' : to === 'market'&&!port&&!arrivedByBike ? 'market' : 'yard', { quiet: true });
    applyTimeOfDay();
    message(to==='backroads' ? "脚下这条干路能走。回去就认路牌。"
      : to==='field' ? returnLink ? '沿干路走回岔口。' : journey==='ridge' ? '沿石坎往坡上走。' : "田在桥那头。墙脚有个石槽，可以去看看。"
      : to==='mountain' ? trailHint()
      : to==='yard' ? "到家了。" : `到了${PLACE_LABELS[to]}`, 'ok');
    renderButtons();
    commit('location');
    if(outbound)takeWalkLink(outbound);
    if(returnLink&&(linkedReturnHome||crossing?.home))aimAlongBranch(0,{home:true});
    if(homeRoad&&to==='yard'&&!arrivedByBike){fieldReturning=false;setGoal(player,{...FIELD_YARD_LANDING,stepToCellCenter:true});}
    if (fieldReturning && !arrivedByBike) setGoal(player,{ ...FIELD_YARD_LANDING, onArrive:()=> {
      fieldReturning=false;
      message('到院子了。','ok');
    }});
    if (ridgeReturning && !arrivedByBike) setGoal(player,{...REAR_YARD_LANDING,onArrive:()=>{
      ridgeReturning=false;
      message('到院子了。','ok');
    }});
  }
  function applyLocation() {
    for(const [group,loc] of [[signB,'stream'],[marketSign,'market']]){
      if(!group)continue;
      const caption=S.homeRoadReturn===loc?'← 回小屋':'← 老墙巷';
      if(group.userData.returnCaption===caption)continue;
      group.userData.returnCaption=caption;
      const old=group.getObjectByName('sign-caption');
      if(old){group.remove(old);labelSprites.delete(old);old.material.map?.dispose();old.material.dispose();}
      const label=textSprite(caption,{scale:.34});label.name='sign-caption';label.position.y=1.85;group.add(label);
      if(loc==='stream')signBCaption=label;else marketSignCaption=label;
    }
    const a = S.location === 'yard';
    yardStatic.visible = a; yardDyn.visible = a;
    streamGroup.visible = S.location === 'stream';
    marketGroup.visible = S.location === 'market';
    mountainScene.group.visible = S.location === 'mountain';
    if (mountainScene.group.visible) trailForage.update(harvestTaken);
    if (S.location === 'field') {
      prepareFieldScene().group.visible = true;
      sluiceHelpScene.prepareArt();
    } else if (fieldRoute) fieldRoute.group.visible = false;
    if (S.location === 'backroads') {
      prepareBackroadScene(S.backroad).root.visible = true;
      backroadScene.show(S.backroad);
    } else if (backroadScene) {
      backroadScene.root.visible = false;
      backroadScene.show(null);
    }
    if (catObj) catObj.visible = a && !catMotionRig;
    if (!a && catMotionRig) catMotionRig.group.visible = false;
    if (!a) nestButton.hidden = true;
    if (!a) dogButton.hidden = true;
    if (calibGroup) calibGroup.visible = S.settings.calib && a;
  }

  // ---------------- 布置模式：家具、门 ----------------
  let buildMode = false;
  let buildSnapshot = null;
  let buildUndoSnapshot = [];
  const undoStack = [];
  const BAY_PANEL = 'room-bay';
  const PASSAGE_PANEL = 'short-passage';
  let passageDraft=null,passageHistory=[],passageReason='';
  const inPassage=(x,z)=>{
    const b=passagePlan.bounds;
    return x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;
  };
  function passageTrial(built) {
    const actors=[S.player,S.cat,S.poultry.hen,S.poultry.chick,S.dog,rabbitRun?.position].filter(Boolean);
    const result=previewShortPassage(S.world,built?PASSAGE_PART:null,actors);
    if(!built||!result.ok)return result;
    const grid=constrainRearYard(buildYardGrid(result.world,{garden:S.garden})),road=buildBikeGrid(grid,result.world.house);
    const legal=(p,g)=>g.walkable(...g.cellOf(p.x,p.z));
    if(!legal(passagePlan.park,road)||!legal(passagePlan.walkEdge,grid))return {ok:false,reason:'先腾开停车边，再搭短廊。'};
    if(S.bike.location==='yard'&&!legal(S.bike,road))return {ok:false,reason:'车停得太近，往旁边挪一点再搭。'};
    return result;
  }
  function syncPassageDraft() {
    disposeGroup(passageGhost);
    if(passageBuilt)passageBuilt.visible=passageDraft===null;
    if(passageDraft)passageGhost.add(makeShortPassageScene(THREE,passagePlan,{preview:true}));
  }
  function openPassagePanel() {
    if(!buildMode||S.location!=='yard')return;
    selected=null;endDrag();closePanel();
    passageDraft=!!savedShortPassage(S.world.shortPassage);
    passageHistory=[];passageReason='';
    syncPassageDraft();
    setCameraFrame('shortPassage',{quiet:true});
    openPanel(PASSAGE_PANEL);renderButtons();
    panel.querySelector('h3')?.focus({preventScroll:true});
  }
  function changePassage(built) {
    if(!buildMode||panelId!==PASSAGE_PANEL||built===passageDraft)return;
    const trial=passageTrial(built);
    if(!trial.ok){passageReason=trial.reason;refreshPanel();return;}
    passageHistory.push(passageDraft);passageDraft=built;passageReason='';
    syncPassageDraft();refreshPanel();renderButtons();report();
  }
  let selectedPartSlot = ROOM_BAY.id;
  const highWindowDimensions = latticeWindowSpec(HIGH_LATTICE.width,WALL_H,WALL_T);
  let selected = null;
  let drag = null; // {id, kind:'furniture'|'door', x, z, rot, seg, valid, reason}
  const ghost = new THREE.Group();
  scene.add(ghost);
  const ghostBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#4caf50', transparent: true, opacity: 0.4, depthWrite: false }));
  ghost.add(ghostBox);
  const cellGeo = new THREE.PlaneGeometry(CELL * 0.9, CELL * 0.9);
  cellGeo.rotateX(-Math.PI / 2);
  const ghostCells = new THREE.InstancedMesh(cellGeo, new THREE.MeshBasicMaterial({ color: '#4caf50', transparent: true, opacity: 0.55, depthWrite: false }), 256);
  ghostCells.frustumCulled = false;
  scene.add(ghostCells);
  ghost.visible = false;
  ghostCells.visible = false;
  const selRing = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 32), new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.8, depthWrite: false }));
  selRing.rotation.x = -Math.PI / 2;
  selRing.visible = false;
  scene.add(selRing);

  function enterBuild() {
    if (bikeBusy()) {message('先把车停好。','info');return;}
    if (S.location !== 'yard') return;
    if (buildMode) return;
    if (restRequired(S.gameTime)) { message('夜深了，睡醒再动工。', 'info'); return; }
    if (S.location !== 'yard') { message("回家才能布置屋子和院子。", 'warn'); return; }
    closePanel();
    buildSnapshot = clone(S.world);
    buildUndoSnapshot = undoStack.slice();
    player.goal = null; player.path = []; player.plan = [];
    buildMode = true;
    setCameraFrame('overview', { quiet: true, lock: true });
    message("拖家具就能挪位置。要换门，先点门，再点要装门的那段墙。", 'info');
    renderButtons();
  }
  function exitBuild(confirm) {
    if (!buildMode) return;
    if(confirm&&passageDraft!==null&&passageDraft!==!!savedShortPassage(S.world.shortPassage)){
      const trial=passageTrial(passageDraft);
      if(!trial.ok){passageReason=trial.reason;refreshPanel();return;}
      pushUndo({type:PASSAGE_PANEL,from:!!savedShortPassage(S.world.shortPassage)});
      S.world=trial.world;rebuildWorld();
    }
    if (!confirm && buildSnapshot) {
      S.world = buildSnapshot;
      undoStack.splice(0, undoStack.length, ...buildUndoSnapshot);
      rebuildWorld();
      message("摆回原样了。", 'info');
    } else message("就这样摆。", 'ok');
    closePanel();
    buildMode = false;
    buildSnapshot = null;
    buildUndoSnapshot = [];
    selected = null;
    endDrag();
    invalidatePaths();
    applyZoneFrame(true);
    if(confirm)checkFishHanger();
    if (confirm && !saveFrozen) {
      saver.flush('build-confirm').then(saved => {
        if (!saved && saveError) {
          message("布置没存上。点「重试保存」。", 'bad');
          renderButtons();
        }
      });
    }
    renderButtons();
  }
  function openBayPanel() {
    if (!buildMode || (!roomBayGroup && !latticeParts)) return;
    if (!slotEnabled(selectedPartSlot)) selectedPartSlot = roomBayGroup ? ROOM_BAY.id : HIGH_LATTICE.id;
    selected = null;
    endDrag();
    msgTimer = 0;
    msgEl.style.display = 'none';
    setCameraFrame('bay', { quiet:true });
    openPanel(BAY_PANEL);
    renderButtons();
  }
  function roomBayState() {
    const mode = roomBayGroup?.userData.mode ?? (roomBayGroup ? (S.world.house.roomBay || 'wall') : null);
    const points = ROOM_BAY.probes;
    const route = roomBayRoute;
    const through = route?.cells?.slice(1).some(([i,j],n) => {
      const previous = gridA.center(...route.cells[n]), next = gridA.center(i,j);
      return (previous.x < ROOM_BAY.x) !== (next.x < ROOM_BAY.x) && Math.abs(next.z-ROOM_BAY.z) < .5;
    }) ?? false;
    return { id:ROOM_BAY.id, mode, enabled:!!roomBayGroup, editing:panelId===BAY_PANEL && selectedPartSlot===ROOM_BAY.id,
      probes:points, passage:through, routeCells:route?.cells.length ?? null,
      renderPieces:roomBayGroup?.userData.pieces?.map(({mesh,kind}) => ({name:mesh.name,kind,visible:mesh.visible})) ?? [] };
  }
  const slotEnabled = id => id === ROOM_BAY.id ? !!roomBayGroup : id === HIGH_LATTICE.id && !!latticeParts;
  const partSlot = id => PART_SLOTS.find(s=>s.id===id);
  function buildPartsState() {
    const low = roomBayState();
    const highPieces = latticeParts?.map(({mesh,kind}) => ({name:mesh.name, kind, visible:mesh.visible})) ?? [];
    return { selected:selectedPartSlot, editing:panelId===BAY_PANEL, slots:{
      [ROOM_BAY.id]:{ ...low, title:PART_SLOTS[0].title, parts:low.renderPieces },
      [HIGH_LATTICE.id]:{id:HIGH_LATTICE.id,enabled:!!latticeParts,mode:latticeParts ? latticeMode(S.world.house) : null,
        title:HIGH_LATTICE.title, passage:false, parts:highPieces, renderPieces:highPieces, dimensions:highWindowDimensions},
    } };
  }
  function selectPartSlot(id) {
    if (panelId !== BAY_PANEL || !slotEnabled(id)) return;
    selectedPartSlot = id;
    setCameraFrame('bay', {quiet:true});
    refreshPanel(); report();
    panel.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function changeHighWindow(mode, record = true) {
    if (!buildMode || !latticeParts) return false;
    const from = latticeMode(S.world.house);
    const candidate = previewLattice(S.world,mode);
    if (!candidate.ok) { message(candidate.reason,'warn'); return false; }
    if (candidate.same) return true;
    if (record) pushUndo({type:'wall-fitting',id:HIGH_LATTICE.id,from,to:mode});
    S.world = candidate.world;
    rebuildWorld();
    if (panelId === BAY_PANEL) refreshPanel();
    renderButtons(); report();
    return true;
  }
  function changeRoomBay(mode, record = true) {
    if (!buildMode || !roomBayGroup) return false;
    const from = S.world.house.roomBay || 'wall';
    const candidate = previewRoomBay(S.world,mode,[S.player,S.cat,S.poultry.hen,S.dog]);
    if (!candidate.ok) { message(candidate.reason,'warn'); return false; }
    if (candidate.same) return true;
    if (record) pushUndo({type:'room-bay',id:ROOM_BAY.id,from,to:mode});
    S.world = candidate.world;
    rebuildWorld();
    invalidatePaths();
    if (panelId === BAY_PANEL) refreshPanel();
    renderButtons(); report();
    return true;
  }
  function select(id) {
    selected = id;
    renderButtons();
  }
  function applyFurniture(id, x, z, rot, record = true) {
    const f = S.world.furniture.find((o) => o.id === id);
    if (!f) return { ok: false, reason: '没有这件家具' };
    if (!f.movable) return { ok: false, reason: `${f.name}不能搬` };
    const reason = checkPlacement(S.world, id, x, z, rot);
    if (reason) { message(reason, 'bad'); return { ok: false, reason }; }
    if (record) pushUndo({ type: 'furniture', id, from: { x: f.x, z: f.z, rot: f.rot }, to: { x, z, rot } });
    Object.assign(f, { x, z, rot });
    rebuildWorld();
    invalidatePaths();
    commit('furniture');
    return { ok: true };
  }
  let doorSoundSeq = 0;
  /** 把某一扇门挪到另一段墙：门集合里改这一扇，其余不动 */
  function applyDoorMove(doorId, segId, record = true) {
    const reason = checkDoorMove(S.world, doorId, segId);
    if (reason) { message(reason, 'bad'); return { ok: false, reason }; }
    const door = S.world.doors.find((d) => d.id === doorId);
    const from = door.wallId;
    if (record) pushUndo({ type: 'door', id: doorId, from, to: segId });
    door.wallId = segId;
    const specDoor = (S.world.house.doors || []).find((d) => d.id === doorId);
    if (specDoor) specDoor.wallId = segId;   // 户型表与门集合同步，渲染与门洞判定一致
    rebuildWorld();
    invalidatePaths();
    sfx.play('door', { eventKey: `${doorId}:${from}>${segId}:${++doorSoundSeq}` });
    message(`${doorId === 'd_front' ? '大门' : '门'}挪好了，原来的门口封上了。`, 'ok');
    commit('door');
    return { ok: true, id: doorId, from, to: segId };
  }
  function pushUndo(e) {
    undoStack.push(e);
    if (undoStack.length > 30) undoStack.shift();
  }
  function undo() {
    if(panelId===PASSAGE_PANEL&&passageDraft!==null) {
      if(!passageHistory.length)return;
      passageDraft=passageHistory.pop();passageReason='';
      syncPassageDraft();refreshPanel();renderButtons();report();return;
    }
    const e = undoStack.at(-1);
    if (!e) return message('没有可撤销的', 'info');
    if(e.type===PASSAGE_PANEL) {
      const trial=passageTrial(e.from);
      if(!trial.ok)return message(trial.reason,'warn');
      undoStack.pop();S.world=trial.world;rebuildWorld();
      message("短廊摆回上一步了。",'info');renderButtons();report();return;
    }
    if (e.type === 'room-bay' || e.type === 'wall-fitting') {
      if (!(e.type === 'room-bay' ? changeRoomBay(e.from,false) : changeHighWindow(e.from,false))) return;
      undoStack.pop();
      renderButtons(); report();
      message("隔墙摆回上一步了。", 'info');
      return;
    }
    undoStack.pop();
    if (e.type === 'furniture') {
      const f = S.world.furniture.find((o) => o.id === e.id);
      Object.assign(f, e.from);
    } else if (e.type === 'door') {
      const door = S.world.doors.find((d) => d.id === e.id);
      if (door) door.wallId = e.from;
      const spec = (S.world.house.doors || []).find((d) => d.id === e.id);
      if (spec) spec.wallId = e.from;            // 户型表跟着撤销，门洞判定与渲染一致
    }
    rebuildWorld();
    invalidatePaths();
    message('撤销了一步', 'info');
    commit('undo');
  }
  function rotateSelected() {
    const f = S.world.furniture.find((o) => o.id === selected);
    if (!f) return message('先选中一件家具', 'info');
    applyFurniture(f.id, f.x, f.z, (f.rot + 90) % 360);
  }

  const isDoorId = (id) => !!(S.world.doors || []).some((d) => d.id === id);
  function startDrag(id) {
    if (isDoorId(id)) {
      drag = { id, kind: 'door', doorId: id, seg: null, valid: false, reason: '拖到另一段墙上' };
    } else {
      const f = S.world.furniture.find((o) => o.id === id);
      if (!f?.movable) { message(`${f ? f.name : '这个'}不能搬`, 'warn'); return false; }
      drag = { id, kind: 'furniture', x: f.x, z: f.z, rot: f.rot, valid: true, reason: '' };
    }
    select(id);
    return true;
  }
  const snap = (v) => Math.round(v / CELL) * CELL;
  function updateDrag(gx, gz) {
    if (!drag) return;
    if (drag.kind === 'furniture') {
      const f = S.world.furniture.find((o) => o.id === drag.id);
      drag.x = snap(gx); drag.z = snap(gz);
      const swap = Math.round(drag.rot / 90) % 2 !== 0;
      const w = swap ? f.d : f.w, d = swap ? f.w : f.d;
      if (Math.round(w / CELL) % 2 === 1) drag.x += CELL / 2;
      if (Math.round(d / CELL) % 2 === 1) drag.z += CELL / 2;
      const reason = checkPlacement(S.world, drag.id, drag.x, drag.z, drag.rot);
      drag.valid = !reason;
      drag.reason = reason || '可以放';
      showGhostFurniture(f, drag.x, drag.z, drag.rot, drag.valid);
    } else {
      // 找离指针最近的墙段
      let best = null, bd = 0.7;
      for (const s of wallSegments(S.world.house)) {
        const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
        const d = Math.hypot(gx - cx, gz - cz);
        if (d < bd) { bd = d; best = s; }
      }
      drag.seg = best ? best.id : null;
      const door = S.world.doors.find((d) => d.id === drag.doorId);
      const reason = best ? checkDoorMove(S.world, drag.doorId, best.id) : "这儿没有能装门的墙。";
      drag.valid = !reason;
      drag.reason = reason || `这里能装门。`;
      showGhostDoor(best, gx, gz, drag.valid);
    }
    dragHint.textContent = drag.reason;
    dragHint.className = drag.valid ? 'bs-drag ok' : 'bs-drag bad';
    dragHint.style.display = 'block';
  }
  function showGhostFurniture(f, x, z, rot, valid) {
    const r = footprint(f, x, z, rot);
    ghost.visible = true;
    ghostBox.scale.set(r.x1 - r.x0, f.h, r.z1 - r.z0);
    ghostBox.position.set(x, f.h / 2, z);
    ghost.position.set(0, 0, 0);
    ghostBox.material.color.set(valid ? '#4caf50' : '#e53935');
    ghostCells.material.color.set(valid ? '#4caf50' : '#e53935');
    // 占地格
    const m = new THREE.Matrix4();
    let n = 0;
    const [i0, j0] = gridA.cellOf(r.x0, r.z0);
    const [i1, j1] = gridA.cellOf(r.x1, r.z1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = gridA.center(i, j);
      if (c.x > r.x0 && c.x < r.x1 && c.z > r.z0 && c.z < r.z1 && n < 256) {
        m.makeTranslation(c.x, 0.04, c.z);
        ghostCells.setMatrixAt(n++, m);
      }
    }
    ghostCells.count = n;
    ghostCells.instanceMatrix.needsUpdate = true;
    ghostCells.visible = true;
  }
  function showGhostDoor(seg, gx, gz, valid) {
    ghost.visible = true;
    ghostCells.visible = false;
    ghostBox.material.color.set(valid ? '#4caf50' : '#e53935');
    if (seg) {
      const along = seg.axis === 'x';
      ghostBox.scale.set(along ? 1 : 0.3, DOOR_H, along ? 0.3 : 1);
      ghostBox.position.set((seg.x0 + seg.x1) / 2, DOOR_H / 2, (seg.z0 + seg.z1) / 2);
    } else {
      ghostBox.scale.set(1, DOOR_H, 0.3);
      ghostBox.position.set(gx, DOOR_H / 2, gz);
    }
  }
  function endDrag() {
    drag = null;
    ghost.visible = false;
    ghostCells.visible = false;
    if (dragHint) dragHint.style.display = 'none';
  }
  function dropDrag() {
    if (!drag) return;
    const d = drag;
    endDrag();
    if (d.kind === 'furniture') {
      const f = S.world.furniture.find((o) => o.id === d.id);
      if (f.x === d.x && f.z === d.z && f.rot === d.rot) return;
      if (!d.valid) { message(`${d.reason}（已放回原位）`, 'bad'); return; }
      applyFurniture(d.id, d.x, d.z, d.rot);
    } else {
      if (!d.seg) { message(d.reason || "这儿没有能装门的墙。", 'bad'); return; }
      if (!d.valid) { message(d.reason, 'bad'); return; }
      applyDoorMove(d.doorId, d.seg);
    }
  }

  // ---------------- 日夜 ----------------
  function applyTimeOfDay() {
    const t = TOD[S.timeOfDay];
    scene.background.set(t.sky);
    scene.fog.color.set(t.sky);
    const inField=S.location==='field';
    if (inField && S.timeOfDay==='day') { scene.background.set('#c4d7ce');scene.fog.color.set('#c4d7ce'); }
    scene.fog.near = ridgeLooking ? 50 : inField ? 32 : CAMERA.distance + t.fog[0] - 20;
    scene.fog.far = ridgeLooking ? 203 : inField ? 105 : CAMERA.distance + t.fog[1];
    hemi.intensity = t.hemi;
    sun.intensity = t.sun;
    sun.color.set(t.sunColor);
    updateNightScene(true);
    const on = S.lampOn;
    if (lampLight) lampLight.intensity = on ? Math.max(t.lamp, 1.5) : 0;
    if (lampBulb) lampBulb.material.emissiveIntensity = on ? (S.timeOfDay === 'day' ? 0.6 : 2.5) : 0;
    const night = S.timeOfDay !== 'day';
    mountainScene.night(S.timeOfDay === 'night');
    fieldRoute?.setRidgeLight(S.timeOfDay==='night',S.lampOn);
    fieldRoute?.setNightLook(S.timeOfDay==='night');
    nightDescent.visible = S.timeOfDay === 'night' && inField && fieldFrame(S.player.x) === 'descent';
    nightMountain.visible = S.timeOfDay === 'night' && S.location === 'mountain';
    nightYard.visible = S.timeOfDay === 'night' && S.location === 'yard';
    for (const o of outlines) {
      o.material.opacity = night ? 1 : 0.35;
      o.material.color.set(night ? '#ffe27a' : '#ffd36a');
    }
    for (const bb of [playerObj, catObj, playerObj?.userData.idleArtTrial?.model, catObj?.userData.idleArtTrial?.model]) if (bb) {
      bb.userData.sprite.material.color.setScalar(t.tint);
      bb.userData.edge?.material.color.setScalar(t.tint);
    }
  }
  function setClockLight(sync) {
    const next = lightAt(S.gameTime);
    if (!sync || S.timeOfDay === next) return false;
    S.timeOfDay = next;
    applyTimeOfDay();
    return true;
  }

  function cycleTimeOfDay() {
    if (wildlifePreview) {
      const day = Math.floor(S.gameTime / 1440) * 1440;
      const night = lightAt(S.gameTime) === 'night';
      const next = night ? (S.gameTime - day >= 19 * 60 ? day + 1440 : day) + 9 * 60 : day + 20 * 60;
      clock.advance(next - S.gameTime, 'bulk', { endedAt: next }, true);
      renderButtons(); report();
      return;
    }
    S.timeOfDay = TOD_ORDER[(TOD_ORDER.indexOf(S.timeOfDay) + 1) % 3];
    applyTimeOfDay();
    renderButtons();
    commit('tod');
  }

  // ---------------- 标尺 / 校准 ----------------
  let calibGroup = null;
  function rebuildCalib() {
    if (calibGroup) { disposeGroup(calibGroup); scene.remove(calibGroup); }
    calibGroup = new THREE.Group();
    scene.add(calibGroup);
    const b = S.world.bounds;
    const pts = [];
    for (let x = b.x0; x <= b.x1 + 1e-6; x += 0.5) pts.push(x, 0.035, b.z0, x, 0.035, b.z1);
    for (let z = b.z0; z <= b.z1 + 1e-6; z += 0.5) pts.push(b.x0, 0.035, z, b.x1, 0.035, z);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    calibGroup.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#1d3b5a', transparent: true, opacity: 0.35, depthWrite: false })));
    // 每扇门的净宽净高：按门框柱内侧量，不用名义 1 m 墙段
    for (const seg of wallSegments(S.world.house)) {
      if (seg.kind !== 'door') continue;
      const d = (S.world.doors || []).find((o) => o.wallId === seg.id) || {};
      const P = doorParts(seg, d);
      const along = P.along;
      const half = P.clearW / 2;
      const cx = P.center.x, cz = P.center.z;
      const a = along ? [cx - half, cz] : [cx, cz - half];
      const e = along ? [cx + half, cz] : [cx, cz + half];
      const y0 = DOOR.threshold, y1 = DOOR_H;
      const lp = [
        a[0], y0, a[1], e[0], y0, e[1],
        a[0], y0, a[1], a[0], y1, a[1],
        e[0], y0, e[1], e[0], y1, e[1],
        a[0], y1, a[1], e[0], y1, e[1],
      ];
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
      calibGroup.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ff3d7f', depthTest: false, toneMapped: false })));
      // 标尺写实测可走净宽（网格 0.25 m，可能略小于几何净宽），不是名义 1 m 墙段
      const measuredW = gridA ? doorWalkableW(gridA, seg, d) : P.clearW;
      const lbl = textSprite(`净 ${measuredW.toFixed(2)}×${P.clearH.toFixed(2)} m`, { color: '#ff3d7f', scale: 0.2 });
      lbl.position.set(cx - seg.nx * 0.5 * (d.swing === 1 ? -1 : 1), 2.45, cz - seg.nz * 0.5 * (d.swing === 1 ? -1 : 1));
      lbl.material.depthTest = false;
      calibGroup.add(lbl);
    }
    // 房间尺寸与面积：只在总览里显示（近景会互相压住）
    calibRooms = new THREE.Group();
    calibGroup.add(calibRooms);
    for (const r of S.world.house.rooms) {
      const [x0, z0, x1, z1] = r.rect;
      const w = x1 - x0, d = z1 - z0;
      const lbl = textSprite(`${r.name.replace(/·.*/, '')} ${w}×${d} m = ${w * d} ㎡`, { color: '#ff3d7f', scale: 0.26 });
      lbl.position.set((x0 + x1) / 2, 1.55, (z0 + z1) / 2);
      lbl.material.depthTest = false;
      calibRooms.add(lbl);
    }
    const vr = S.world.house.veranda?.rect;
    if (vr) {
      const lbl = textSprite(`檐廊 ${(vr[2] - vr[0]).toFixed(0)}×${(vr[3] - vr[1]).toFixed(1)} m = ${((vr[2] - vr[0]) * (vr[3] - vr[1])).toFixed(1)} ㎡`, { color: '#ff3d7f', scale: 0.26 });
      lbl.position.set((vr[0] + vr[2]) / 2, 1.6, (vr[1] + vr[3]) / 2);
      lbl.material.depthTest = false;
      calibRooms.add(lbl);
    }
    calibGroup.visible = S.settings.calib && S.location === 'yard';
  }
  const makeRuler = (h, text, lift = 0.3) => {
    const g = new THREE.Group();
    const pts = [0, 0, 0, 0, h, 0];
    for (let y = 0; y <= h + 1e-6; y += 0.1) pts.push(-0.05, y, 0, 0.05, y, 0);
    pts.push(-0.12, h, 0, 0.12, h, 0);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#ff3d7f', depthTest: false, toneMapped: false })));
    const l = textSprite(text, { color: '#ff3d7f', scale: 0.22 });
    l.position.y = h + lift;
    l.material.depthTest = false;
    g.add(l);
    g.renderOrder = 10;
    return g;
  };
  let kidRuler = null, catRuler = null;

  // ---------------- DOM 界面 ----------------
  const css = document.createElement('style');
  css.textContent = `
  .bs-ui{position:absolute;inset:0;pointer-events:none;font-family:system-ui,'PingFang SC','Microsoft YaHei',sans-serif;color:#2b2118;z-index:4}
  .bs-btns{position:absolute;right:10px;bottom:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:62vw;pointer-events:auto}
  body:has(.bs-gallery-view) .kit-touch{visibility:hidden;pointer-events:none}
  .bs-gallery-view .bs-btns{z-index:1}
  .bs-turns{position:relative}
  .bs-turns summary{box-sizing:border-box;list-style:none;display:flex;align-items:center;justify-content:center}
  .bs-turns summary::-webkit-details-marker{display:none}
  .bs-turns[hidden]{display:none}
  .bs-turn-list{position:absolute;right:0;bottom:calc(100% + 6px);display:grid;gap:5px;min-width:134px;padding:6px;background:#e9ddbf;border:1px solid #8a6d4c;border-radius:8px}
  .bs-turn-list .bs-btn{white-space:nowrap;text-align:left}
  .bs-turns:not([open]) .bs-turn-list{display:none}
  .bs-btn{font:inherit;font-size:14px;padding:8px 12px;border-radius:8px;border:2px solid #6b4a30;background:#f6ecd6;color:#2b2118;cursor:pointer;min-height:36px}
  .bs-btn.on{background:#e0b25a}
  .bs-music-volume{display:flex;align-items:center;gap:8px;padding:0 10px;background:#f6ecd6;border-radius:8px;color:#2b2118;font-size:14px;min-height:44px}
  .bs-music-volume input{width:110px;min-height:44px;accent-color:#6b4a30;touch-action:pan-y}
  .bs-music-volume output{min-width:3ch;font-variant-numeric:tabular-nums}
  .bs-music-status{flex-basis:100%;text-align:right;max-width:100%;font-size:13px;line-height:1.4;color:#2b2118}
  .bs-music-status span{display:inline-block;background:#f6ecd6;padding:4px 8px;border-radius:6px}
  .bs-btn:focus-visible,.bs-music-volume input:focus-visible{outline:3px solid #463322;outline-offset:2px}
  .bs-btn:disabled{opacity:.45}
  .bs-top{position:absolute;right:10px;top:10px;background:rgba(246,236,214,.92);border:2px solid #6b4a30;border-radius:8px;padding:6px 10px;font-size:13px;line-height:1.5;pointer-events:none;max-width:44vw}
  .bs-panel{position:absolute;left:50%;bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));transform:translateX(-50%);background:#f6ecd6;border:2px solid #6b4a30;border-radius:10px;padding:10px 14px;min-width:260px;max-width:92vw;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,.25)}
  .bs-panel h3{margin:0 0 4px;font-size:16px}.bs-panel p{margin:0 0 8px;font-size:13px;line-height:1.5;white-space:pre-line}
  .bs-panel .row{display:flex;flex-wrap:wrap;gap:6px}
  .bs-home-detail{max-height:calc(100dvh - var(--bs-actions-height,44px) - 36px);overflow:auto;overscroll-behavior:contain}
  .bs-home-detail .bs-btn{min-height:44px}
  .bs-nest{position:absolute;transform:translate(-50%,-100%);min-height:44px;min-width:44px;pointer-events:auto;padding:5px 9px;border-radius:8px;font-size:13px;white-space:nowrap}
  .bs-nest[hidden]{display:none}
  .bs-visitor{position:absolute;transform:translate(-50%,-100%);min-width:64px;min-height:44px;padding:6px 10px;font-size:13px;pointer-events:auto;white-space:nowrap}
  .bs-hen-cue{position:absolute;transform:translate(-50%,-100%);padding:2px 6px;border:1px solid #886947;border-radius:6px;background:#f6ecd6;color:#3e2e20;font-size:13px;line-height:1.2;pointer-events:none;white-space:nowrap}
  .bs-hen-cue[hidden]{display:none}
  .bs-visitor[hidden]{display:none}
  .bs-visitor:focus-visible{outline:3px solid #463322;outline-offset:3px}
  .bs-nest:focus-visible,.bs-panel .bs-btn:focus-visible{outline:3px solid #463322;outline-offset:2px}
  .bs-msg{position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:6px 14px;border-radius:999px;font-size:14px;pointer-events:none;background:rgba(40,30,20,.82);color:#fff;display:none;max-width:70vw;text-align:center}
  .bs-msg.bad{background:rgba(180,40,40,.92)}.bs-msg.ok{background:rgba(40,110,60,.9)}.bs-msg.warn{background:rgba(170,110,20,.92)}
  .bs-drag{position:absolute;left:50%;top:52px;transform:translateX(-50%);padding:5px 12px;border-radius:6px;font-size:14px;pointer-events:none;display:none}
  .bs-drag.ok{background:rgba(60,150,70,.9);color:#fff}.bs-drag.bad{background:rgba(200,50,50,.92);color:#fff}
  .bs-calib{position:absolute;left:10px;bottom:10px;background:rgba(20,20,30,.82);color:#fff;font:12px/1.5 monospace;padding:6px 10px;border-radius:6px;pointer-events:none;white-space:pre;display:none}
  @media (max-height: 460px){.bs-btn{font-size:13px;padding:8px 10px;min-height:44px;min-width:44px}.bs-btns{max-width:82vw;gap:6px}.bs-top{font-size:12px;padding:5px 8px;line-height:1.35;max-width:40vw}.bs-calib{font-size:11px;padding:4px 6px;bottom:auto;top:8px;left:8px;max-width:46vw;white-space:pre-wrap}.bs-msg{top:auto;bottom:max(96px,calc(var(--bs-actions-height, 0px) + 18px));font-size:13px;max-width:86vw}.bs-panel{bottom:max(96px,calc(var(--bs-actions-height,44px) + 18px));padding:8px 10px;max-width:94vw}.bs-panel p{font-size:13px;line-height:1.45}.bs-drag{top:auto;bottom:150px}}
  @media (pointer: coarse){.bs-btn{min-height:44px;min-width:44px}.bs-calib{bottom:96px}}
  @media (pointer: coarse) and (max-height: 460px){.bs-calib{top:8px;bottom:auto}}
  @media (max-height: 460px){
    .bs-panel.bs-poultry-panel{--poultry-bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));left:auto;right:11px;bottom:var(--poultry-bottom);transform:none;width:min(38vw,340px);min-width:0;box-sizing:border-box;max-height:max(100px,calc(100dvh - var(--poultry-bottom) - 94px));overflow:auto;overscroll-behavior:contain}
    .bs-nest-open .bs-msg,.bs-bed-open .bs-msg,.bs-garden-open .bs-msg,.bs-fishing-open .bs-msg{left:10px;right:auto;top:10px;bottom:auto;transform:none;max-width:50vw}
    .bs-panel.bs-fishing-panel{left:auto;right:11px;bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));transform:none;width:clamp(260px,38vw,340px);min-width:0;max-width:calc(100vw - 22px);box-sizing:border-box;max-height:calc(100dvh - 124px);overflow:auto}
  }
  .bs-fishing-panel .bs-fish-bite{font-weight:700;color:#345538}
  .bs-panel.bs-market-panel{left:auto;right:11px;bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));transform:none;width:min(360px,49vw);box-sizing:border-box;max-height:calc(100dvh - 145px);overflow:auto;overscroll-behavior:contain;scrollbar-color:#9b7957 #f6ecd6;min-width:0}
  .bs-market-panel h3,.bs-repair-panel h3{margin-bottom:6px}
  .bs-market-panel .bs-market-heading{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px}
  .bs-market-panel .bs-market-heading h3{margin-bottom:0}
  .bs-market-panel .bs-market-tabs{display:flex;gap:6px}
  .bs-market-panel .bs-market-copy{font-size:13px;line-height:1.45;white-space:pre-line;margin:0 0 8px}
  .bs-market-panel .bs-market-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px}
  .bs-market-copy .bs-market-list,.bs-market-copy .bs-market-quantity{margin-top:6px;margin-bottom:0}
  .bs-market-list .bs-market-item{padding:5px 8px;text-align:left;line-height:1.25;min-height:44px}
  .bs-market-item small{display:block;color:#513b28;font-size:11px;margin-top:2px}
  .bs-market-item:disabled{opacity:1;color:#6d543b;background:#eee1c8;border-color:#bc9f7f}
  .bs-market-panel .bs-market-total{font-weight:700;font-variant-numeric:tabular-nums}
  .bs-market-panel .bs-market-quantity{display:flex;align-items:center;gap:10px;margin-bottom:8px;min-height:44px}
  .bs-market-quantity .bs-btn{min-width:44px;min-height:44px}
  .bs-market-panel .row{justify-content:flex-end}
  .bs-item-icon{display:block;flex:none;width:32px;height:32px;object-fit:contain;pointer-events:none}
  .bs-item-icon[data-item-icon="streamFish"]{border-radius:5px}
  .bs-item-icon[data-item-icon="money"]{width:24px;height:24px}
  .bs-seed-item,.bs-quote-item,.bs-market-total.bs-quote-money{display:flex;align-items:center;gap:6px;min-width:0}
  .bs-garden-open .bs-seed-item{min-height:44px;min-width:44px;padding:4px 8px;text-align:left;line-height:1.25}
  .bs-seed-item small{display:block;margin-top:2px;color:#513b28;font-size:12px;font-variant-numeric:tabular-nums}
  .bs-seed-catalogue{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;flex:1 0 100%;max-height:min(42vh,264px);overflow-y:auto;overscroll-behavior:contain;padding:2px 3px 3px 1px;scrollbar-color:#887346 #eee0bd}
  .bs-seed-catalogue .bs-seed-item{width:100%;margin:0}
  .bs-seed-catalogue .bs-item-icon{flex-shrink:0}
  .bs-seed-catalogue small{font-size:11px}
  .bs-panel.bs-seed-picker{width:min(450px,calc(100vw - 24px));max-height:calc(100dvh - var(--poultry-bottom,76px) - 78px);gap:7px;flex-direction:column}
  .bs-seed-picker .bs-seed-heading{display:flex;justify-content:space-between;align-items:center;gap:10px;flex:none}
  .bs-seed-picker .bs-seed-heading h3{margin:0}
  .bishan-game .bs-seed-picker .bs-seed-heading .bs-btn{min-height:44px;padding:4px 7px;border-width:6px;border-image-width:8px}
  .bs-seed-picker p{margin:0;font-size:12px;flex:none}
  .bs-seed-picker .bs-seed-catalogue{flex:1 1 auto;min-height:65px;height:300px;max-height:300px}
  .bishan-game .bs-panel .bs-seed-catalogue .bs-seed-item{display:grid;grid-template-columns:30px minmax(0,1fr);justify-content:start;gap:6px;align-items:center;min-height:69px;height:auto;padding:4px 6px;border-width:6px;border-image-width:8px;line-height:1.2}
  .bishan-game .bs-panel .bs-seed-catalogue .bs-item-icon{width:30px;height:30px}
  .bs-seed-item>span{white-space:normal;overflow-wrap:anywhere;font-size:14px}
  .bs-seed-picker>.bs-world-note{display:none}
  .bs-panel.bs-farm-tools-panel{width:min(410px,calc(100vw - 24px));max-height:calc(100dvh - var(--poultry-bottom,76px) - 78px);flex-direction:column;gap:7px;overflow:hidden}
  .bs-farm-tools-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;flex:none}
  .bs-farm-tools-heading h3{margin:0}
  .bishan-game .bs-farm-tools-heading .bs-btn{min-height:44px;min-width:44px;padding:4px 7px;border-width:6px;border-image-width:8px}
  .bs-farm-tools-body{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-color:#887346 #eee0bd;outline-offset:2px}
  .bs-farm-tools-body p{font-size:13px;margin:0 0 8px}
  .bs-farm-tools-body .row{gap:7px}
  .bs-farm-tools-panel>.bs-world-note{display:none}
  .bs-seed-catalogue::-webkit-scrollbar{width:6px}
  .bs-seed-catalogue::-webkit-scrollbar-thumb{background:#9c8558;border-radius:3px}
  .bs-quote-item{font-variant-numeric:tabular-nums}
  .bs-market-total.bs-quote-money{flex-wrap:wrap;gap:3px 5px;line-height:1.3}
  .bs-panel.bs-repair-panel{left:auto;right:11px;bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));transform:none;width:min(330px,42vw);box-sizing:border-box;min-width:0;max-height:calc(100dvh - 135px);overflow:auto}
  .bs-panel.bs-bay-panel{left:11px;top:10px;bottom:auto;transform:none;width:min(300px,40vw);min-width:0;box-sizing:border-box;max-height:calc(100dvh - 84px);overflow:auto}
  .bs-bay-panel .bs-bay-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px}
  .bs-bay-options .bs-btn{min-height:44px;text-align:left;padding:6px 8px}
  .bs-bay-options .bs-btn[aria-pressed=true]{background:#e0b25a}
  .bs-bay-panel .bs-tray-locations{display:flex;gap:6px;margin:8px 0}
  .bs-tray-locations .bs-btn{min-height:44px;flex:1;padding:6px 8px}
  .bs-tray-locations .bs-btn[aria-pressed=true]{background:#e6d3ad;border-color:#5f4630;font-weight:650}
  .bs-bay-panel .bs-tray-place{font-size:13px;font-weight:650;margin:6px 0 3px}
  body:has(#app .bs-tray-open) > .kit-touch .kit-stick{visibility:hidden}
  body:has(#app .bs-village-view) > .kit-touch .kit-stick{visibility:hidden}
  body:has(#app .bs-lookout-view) > .kit-touch .kit-stick{visibility:hidden}
  body:has(#app .bs-night-walk) > .kit-touch .kit-stick{visibility:hidden}
  .bs-panel.bs-night-panel{top:12px;left:12px;bottom:auto;transform:none;background:#142630;color:#f2edf1;border-color:#607a81;min-width:0;width:clamp(208px,34vw,276px);max-width:calc(100vw - 24px);box-sizing:border-box;box-shadow:0 4px 14px #08101666}
  .bs-night-panel .bs-btn{min-height:44px}
  @media (max-width:430px){.bs-panel.bs-night-panel{top:auto;bottom:12px}}
  .bs-panel.bs-dog-panel{left:auto;right:11px;bottom:max(64px,calc(var(--bs-actions-height,44px) + 20px));transform:none;width:min(300px,45vw);min-width:0;box-sizing:border-box}
  @media (max-height:460px){
    .bs-panel.bs-market-panel{width:clamp(260px,43vw,352px);max-width:calc(100vw - 22px);max-height:calc(100dvh - 146px);padding:8px 10px}
    .bs-panel.bs-repair-panel{width:clamp(242px,38vw,316px);max-width:calc(100vw - 22px)}
    .bs-market-open .bs-msg,.bs-repair-open .bs-msg{left:10px;right:auto;top:10px;bottom:auto;transform:none;max-width:50vw}
    .bs-panel.bs-dog-panel{width:clamp(218px,34vw,295px);max-width:calc(100vw - 22px)}
  }
  @media (max-height:460px) and (orientation:landscape){
    .bs-panel.bs-stove-panel{left:11px;top:10px;bottom:auto;transform:none;box-sizing:border-box;width:min(326px,45vw);min-width:0;max-height:calc(100dvh - 75px);overflow:auto}
  }
  .bs-sluice-view .bs-btns{visibility:hidden}
  body:has(#app .bs-sluice-view) > .kit-touch .kit-stick{visibility:hidden}
  .bs-panel.bs-sluice-panel{left:12px;top:12px;bottom:auto;transform:none;box-sizing:border-box;width:clamp(218px,26vw,266px);min-width:0;max-width:calc(100vw - 24px)}
  .bs-sluice-panel .bs-btn{min-height:44px}
  @media (orientation:portrait){.bs-panel.bs-sluice-panel{top:auto;bottom:12px;left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 24px))}}
  .bs-check{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffaf0;border:2px solid #6b4a30;border-radius:10px;padding:12px 16px;max-width:92vw;max-height:84vh;overflow:auto;pointer-events:auto;font:12px/1.5 monospace;white-space:pre-wrap;display:none}
  `;
  document.head.appendChild(css);
  const fishLanternStyle=document.createElement('link');
  fishLanternStyle.rel='stylesheet';
  fishLanternStyle.href=new URL('./fishLanternPanel.css',import.meta.url).href;
  document.head.append(fishLanternStyle);
  const root = document.createElement('div');
  root.className = 'bs-ui';
  const guide=createGuidedWalk(root,{
    locked:travelLocked,
    area:()=>S.location,
    branch:()=>S.walkLink?.id,
    moving:()=>!!(player.path.length || bikeTransition || bikeMotion.route.length ||
      (S.location==='field' && (branchGoal!==null || fieldGoal!==null))),
    link:trailLink,
    toFork:()=>aimAlongBranch(0),
    prepare(){
      if(gallerySitting)setGallerySitting(false,{focus:false});
      if(ridgeLooking)setRidgeLooking(false);
      closePanel();
      if(exteriorMode)setCameraFrame('yard',{quiet:true});
      if(audioOpen.v){audioOpen.v=false;renderButtons();}
    },
    halt(){
      haltWalking();resetBikeRoute();
      afterBikeDismount=null;
      fieldGoal=branchGoal=fieldActivity=queuedWalkLink=queuedMainRoad=null;
      fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=linkedReturnHome=aimingAtCreek=false;
    },
    cross:crossTrail,
    approach:approachDestination,
    arrived(id,action){
      if (!S.bike.riding && id==='05' && !S.fieldPlay.stones && !S.supper.box) return visitWallStones();
      if (!S.bike.riding && id==='13' && isZhouAtSluice() && !S.fieldPlay.sluiceSecured) return approachFieldSluice();
      if (!S.bike.riding && id==='34' && action==='picnic' && canLookRidge()) return setRidgeLooking(true);
      if(!S.bike.riding && id==='08' && atLanternArea()) return approachLanternTable();
      if(!S.bike.riding && id==='09' && atGallery()) return approachGallery();
      if (!panelId && (!action || action==='picnic')) message('到了'+SHORT[id]+'。','ok');
    },
    message,
  });
  const catMealCard=document.createElement('section');
  catMealCard.className='bs-cat-meal-card';
  catMealCard.hidden=true;
  catMealCard.setAttribute('aria-labelledby','bs-cat-meal-question');
  const mealQuestion=document.createElement('h3');
  mealQuestion.id='bs-cat-meal-question';
  mealQuestion.setAttribute('aria-live','polite');
  const mealChoices=document.createElement('div');
  mealChoices.className='bs-cat-meal-actions';
  catMealCard.append(mealQuestion,mealChoices);
  root.appendChild(catMealCard);
  let liveMealCard=null;
  function syncCatMealCard() {
    const current=currentCatMeal(S.catRoutine,S.gameTime);
    const active=started && ctx.mode==='playing' && !buildMode && !panelId && !document.hidden
      && autoMealsOn() && !saveFrozen && !saveError && !worldMap.isOpen() && !inventoryView.isOpen()
      && !television.active && !audioOpen.v && !root.querySelector('.bgs-more-panel:not([hidden]),.bgs-local-board')
      && current?.plan.status==='scheduled' && current.plan.answer==='asking';
    const task=panelId==='cat' ? panel.querySelector('[data-cat-task]') : null;
    if (task && task.textContent !== catTaskText+'。') task.textContent=catTaskText+'。';
    if (!active) {catMealCard.hidden=true;return;}
    if (liveMealCard !== current.slot.key) {
      liveMealCard=current.slot.key;
      mealQuestion.textContent=`阿粟：${current.slot.title}回来吃吗？`;
      const key=current.slot.key;
      mealChoices.replaceChildren(button('回去吃',()=>answerCatMeal(key,true),'on'),
        button('这顿不回',()=>answerCatMeal(key,false)));
    }
    catMealCard.hidden=false;
  }
  document.getElementById('app').appendChild(root);
  const tvButton = document.createElement('button');
  tvButton.type = 'button'; tvButton.className = 'bs-btn bs-tv-launch'; tvButton.hidden = true;
  tvButton.textContent = '看电视'; applyActionIcon(tvButton, 'television'); tvButton.addEventListener('click', approachTelevision); root.append(tvButton);
  const television = mountTelevision(root, { onClose: focus => {
    closeTelevision();
    if (focus) requestAnimationFrame(() => (tvButton.hidden ? el : tvButton).focus({ preventScroll: true }));
  } });
  const btns = document.createElement('div'); btns.className = 'bs-btns'; root.appendChild(btns);
  let observedDockHeight;
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(([entry]) => {
      observedDockHeight = entry.borderBoxSize?.[0]?.blockSize ?? btns.offsetHeight;
    }).observe(btns, { box: 'border-box' });
  }
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(([entry]) => root.style.setProperty('--bs-actions-height', entry.contentRect.height + 'px')).observe(btns);
  }
  const panel = document.createElement('div'); panel.className = 'bs-panel'; panel.style.display = 'none'; root.appendChild(panel);
  panel.id = 'bs-interaction';
  const homeTouch = mountHomeTouch(root, { onObject: id => clickObject(id), onRoom: walkToRoom,
    extraCaptions: householdEnabled ? [[CHEST_ID, '木箱'], [DRYING_RACK_ID, '晾晒架']] : [] });
  const lanternHints=Object.fromEntries(['tail','slot','front','rear'].map(part=>{
    const n=document.createElement('i');n.className='fl-world-hint';n.dataset.part=part;
    n.hidden=true;n.setAttribute('aria-hidden','true');root.append(n);return [part,n];
  }));
  const rabbitButton=document.createElement('button');
  rabbitButton.type='button';rabbitButton.className='bs-btn bs-visitor';setButtonLabel(rabbitButton,'看看小兔');rabbitButton.hidden=true;
  rabbitButton.setAttribute('aria-label','走近看看小兔');
  rabbitButton.addEventListener('click',approachRabbit);root.appendChild(rabbitButton);
  const henEaveNote = document.createElement('span');
  henEaveNote.className = 'bs-hen-cue'; henEaveNote.textContent = '咕。'; henEaveNote.hidden = true;
  root.appendChild(henEaveNote);
  const nestButton = document.createElement('button');
  nestButton.type = 'button';
  nestButton.className = 'bs-btn bs-nest';
  nestButton.hidden = true;
  setButtonLabel(nestButton,'鸡窝');
  nestButton.setAttribute('aria-controls', panel.id);
  nestButton.setAttribute('aria-expanded', 'false');
  nestButton.addEventListener('click', () => panelId === NEST.id ? closePanel() : clickObject(NEST.id));
  root.appendChild(nestButton);
  const gardenButton = document.createElement('button');
  gardenButton.type = 'button';
  gardenButton.className = 'bs-btn bs-nest';
  gardenButton.hidden = true;
  setButtonLabel(gardenButton,'菜地');
  gardenButton.setAttribute('aria-controls', panel.id);
  gardenButton.addEventListener('click', () => clickObject(GARDEN_BEDS[0].id));
  root.appendChild(gardenButton);
  const bikeButton = document.createElement('button');
  bikeButton.type='button'; bikeButton.className='bs-btn bs-nest bs-bike-cue';
  bikeButton.hidden=true; bikeButton.textContent='上车';
  bikeButton.addEventListener('pointerdown',e=>e.stopPropagation());
  bikeButton.addEventListener('click',e=>{
    e.stopPropagation();
    if (player.goal?.bikeMount) cancelBikeApproach();
    else bikeApproach();
  });
  root.appendChild(bikeButton);
  const dogButton = document.createElement('button');
  dogButton.type = 'button'; dogButton.className = 'bs-btn bs-nest'; dogButton.hidden = true;
  setButtonLabel(dogButton,'小狗');
  dogButton.setAttribute('aria-controls', panel.id);
  dogButton.addEventListener('click', () => clickObject(DOG_ID));
  root.appendChild(dogButton);
  const msgEl = document.createElement('div'); msgEl.className = 'bs-msg'; root.appendChild(msgEl);
  msgEl.setAttribute('role', 'status');
  const dragHint = document.createElement('div'); dragHint.className = 'bs-drag'; root.appendChild(dragHint);
  const calibEl = document.createElement('div'); calibEl.className = 'bs-calib'; root.appendChild(calibEl);
  const checkEl = document.createElement('div'); checkEl.className = 'bs-check'; root.appendChild(checkEl);
  for (const el of [btns, panel, checkEl]) {
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
  }

  let msgTimer = 0;
  let lastMessage = '';
  function message(text, kind = 'info', gained = null) {
    lastMessage = text;
    msgEl.textContent = text;
    if(gained?.length){
      const chips=document.createElement('span');
      chips.className='bs-gain-set';
      for(const [key,amount] of gained) if(amount>0) chips.append(gainItemChip(key,amount));
      msgEl.append(chips);
    }
    msgEl.className = `bs-msg ${kind}`;
    msgEl.style.display = 'block';
    msgTimer = 4;
  }
  function setButtonLabel(button,label){
    if(button.textContent!==label)button.textContent=label;
    applyActionIcon(button);
  }
  const button = (label, fn, cls = '') => {
    const b = document.createElement('button');
    b.className = `bs-btn ${cls}`;
    setButtonLabel(b,label);
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    return b;
  };
  const audioOpen = { v: false };
  const debugOpen = { v: false };
  let fieldActions = null;
  let backroadControlsKey='';
  const backroadControls=()=>backroads.options(S.backroad,S.player);
  const backroadKey=choices=>choices.map(c=>c.id??c.port).join('/')+(atLanternArea()?'/fish':'')+(atGallery()?'/porch':'');
  function roadButton(label,fn,id){
    const b=button(label,fn);
    b.dataset.roadDest=id;return b;
  }

  function syncFieldActions() {
    if (!fieldActions || S.location !== 'field') return;
    const atSluice=atFieldSluice(), bamboo=onBambooDike(), bridge=nearFootbridge(), forest=onForestPath(), fallen=byFallenSpur(), clearing=inClearing();
    const zone=fieldFrame(S.player.x);
    const exits=new Set(fieldLinksAt(S.player.x).map(l=>l.id));
    for(const b of fieldActions.paths)b.hidden=!exits.has(b.dataset.roadDest);
    fieldActions.turns.hidden=fieldActions.paths.every(b=>b.hidden);
    if(fieldActions.turns.hidden)fieldActions.turns.open=false;
    const ridge=S.player.x>FIELD_CLEARING_X+.075;
    const leavingBamboo=bamboo&&S.player.x>=FIELD_BAMBOO_X-.09;
    fieldActions.stones.hidden=zone!=='alley';
    fieldActions.moon.hidden=S.timeOfDay!=='night'||zone!==NIGHT_WALK.moon.frame;
    fieldActions.glade.hidden=S.timeOfDay!=='night'||zone!==NIGHT_WALK.glade.frame;
    fieldActions.toss.hidden=zone!=='bridge';
    const tossLabel=aimingAtCreek?'取消丢石':'丢小石';
    if(fieldActions.toss.textContent!==tossLabel) setButtonLabel(fieldActions.toss,tossLabel);
    fieldActions.near.hidden=fieldActions.far.hidden=!aimingAtCreek;
    fieldActions.sluice.hidden=zone!=='field'&&zone!=='dike';
    const {reverse,ahead,extend,forwardBridge,toBank,forwardForest,forwardFallen,forwardClearing,forwardRidge,watch}=fieldActions;
    const label=atSluice?'看分水口':'往田里';
    if(ahead.textContent!==label) setButtonLabel(ahead,label);
    ahead.hidden=bamboo||bridge||forest||fallen||clearing||ridge;
    extend.hidden=!atSluice&&(!bamboo||leavingBamboo);
    forwardBridge.hidden=(!leavingBamboo&&!bridge)||(bridge&&fieldLabel(S.player.x)==='便桥北头');
    const bridgeLabel=atFootbridgeBank()?'过便桥':'去便桥';
    if(forwardBridge.textContent!==bridgeLabel) setButtonLabel(forwardBridge,bridgeLabel);
    toBank.hidden=!bridge||S.player.x<FIELD_FOOTBRIDGE_START;
    forwardForest.hidden=!(forest||(bridge&&S.player.x>=FIELD_FOOTBRIDGE_NORTH-.1))||S.player.x>=FIELD_FOREST_X-.035;
    forwardFallen.hidden=!(fallen||(forest&&S.player.x>=FIELD_FOREST_X-.10))||S.player.x>=FIELD_FALLEN_X-.10;
    forwardClearing.hidden=!(clearing||(fallen&&S.player.x>=FIELD_FALLEN_X-.10))||S.player.x>=FIELD_CLEARING_X-.035;
    const next = ridgeWaypoint(S.player.x);
    const previous = previousRidgeWaypoint(S.player.x);
    forwardRidge.hidden=S.player.x<FIELD_CLEARING_X-.08 || !next;
    if(next && forwardRidge.textContent!==next.forward) setButtonLabel(forwardRidge,next.forward);
    watch.hidden=!canLookRidge();
    const back=ridge ? previous?.back ?? '回林间空地'
      :(clearing||S.player.x>FIELD_FALLEN_X+.1)?'回倒木旁'
      :(fallen||S.player.x>FIELD_FOREST_X+.1)?'回竹林转弯'
      :(forest||S.player.x>FIELD_FOOTBRIDGE_NORTH+.1)?'回便桥北头'
      :bridge||S.player.x>FIELD_BAMBOO_X+.1?'回竹篱口':bamboo?'回分水口':'往回走';
    if(reverse.textContent!==back) setButtonLabel(reverse,back);
  }

  function renderButtons() {
    btns.innerHTML = '';
    btns.toggleAttribute('data-yard-walk', S.location==='yard' && !buildMode && !bikeBusy() && !exteriorMode);
    fieldActions = null;
    const villageView = S.location === 'yard' && frameName === 'villageEdge' && !buildMode;
    root.classList.toggle('bs-village-view', villageView);
    root.classList.toggle('bs-lookout-view', ridgeLooking);
    root.classList.toggle('bs-gallery-view', gallerySitting);
    if (isNightWalkPanel(panelId)) return;
    if (villageView) {
      btns.append(button(`日夜：${TOD[S.timeOfDay].name}`, cycleTimeOfDay),
        button('看老屋', () => setCameraFrame('exterior', { quiet:true, lock:true })),
        button('返回生活', toggleExterior));
      return;
    }
    if(!buildMode){
      const mapBtn=button('地图',openWorldMap);
      mapBtn.dataset.worldMapOpen='';
      mapBtn.classList.add('bgs-hud-source');
      const bagBtn=button('行囊',openInventory);
      bagBtn.dataset.bagOpen='';
      bagBtn.classList.add('bgs-hud-source');
      const notices=button('告示',()=>openWorldMap(true));
      notices.classList.add('bgs-hud-source');
      const meals=button('饭单',openSupper);
      meals.classList.add('bgs-hud-source');
      btns.append(mapBtn,bagBtn,meals,notices);
      if (ctx.display) {
        const displayButton = button('画质：' + ctx.display.detail, () => {
          const label = '画质：' + ctx.changeDisplay();
          setButtonLabel(displayButton, label);
          displayButton.setAttribute('aria-label', label);
        });
        btns.append(displayButton);
      }
    }
    if (ridgeLooking) {
      if (S.supper.box) btns.append(button('打开饭盒',openSupper,'on'));
      btns.append(button('继续走路', () => setRidgeLooking(false), 'on'));
      return;
    }
    if(gallerySitting){
      if (S.supper.box) btns.append(button('打开饭盒',openSupper,'on'));
      const leave=button('起身',()=>setGallerySitting(false),'on');
      leave.dataset.galleryLeave='';
      btns.append(leave);
      return;
    }
    if (buildMode) {
      const undoCount=panelId===PASSAGE_PANEL?passageHistory.length:undoStack.length;
      const undoButton = button(`撤销(${undoCount})`, undo);
      undoButton.disabled = undoCount === 0;
      btns.append(
        button('确认', () => exitBuild(true), 'on'),
        button('取消', () => exitBuild(false)),
        undoButton,
      );
      if (panelId === BAY_PANEL || panelId===PASSAGE_PANEL) return;
      btns.append(button('旋转', rotateSelected));
      if (roomBayGroup || latticeParts) btns.append(button('部件盘', openBayPanel));
      btns.append(button('门前短廊',openPassagePanel));
    } else if (S.location === 'yard') {
      btns.append(button('布置', enterBuild));
    }
    if(!buildMode && ['field','backroads'].includes(S.location)){
      if(bikeBusy()){
        const stop=button('下车',getOffBike,'on');stop.disabled=!!bikeTransition;btns.append(stop);
      }else if(bikeHere())btns.append(button('骑自行车',bikeApproach,'on'));
    }
    if(S.location==='backroads'){
      const choices=backroadControls();
      backroadControlsKey=backroadKey(choices);
      if(atLanternArea())btns.append(roadButton('鱼灯工作台',approachLanternTable,FISH_TABLE.id));
      if(atGallery())btns.append(roadButton('坐下看田',approachGallery,GALLERY.id));
      btns.append(button('回小屋',walkVillageHome));
      for(const {id,port,label} of choices){
        btns.append(roadButton(label,()=>{
          if(port)walkBackroadPort(BACKROAD_PORTS[port]);
          else {
            const [x,z]=BACKROAD_PLACES[id].xy;
            clickWorld(x,z);
          }
        },id??port));
      }
      btns.append(button('音频',()=>{audioOpen.v=!audioOpen.v;renderButtons();}));
      if (audioOpen.v) addRouteAudioToggles();
      if(saveError)btns.append(button('重试保存',retrySave,'bad'));
      return;
    }
    if(S.location==='field'&&S.walkLink){
      const link=WALK_LINKS[S.walkLink.id];
      btns.append(roadButton('往'+link.title,()=>aimAlongBranch(link.length),link.id),
        button(link.added?'回岔口':'回老墙巷',()=>aimAlongBranch(0)),
        button('回小屋',()=>aimAlongBranch(0,{home:true})),
        button('音频',()=>{audioOpen.v=!audioOpen.v;renderButtons();}));
      if (audioOpen.v) addRouteAudioToggles();
      return;
    }
    if (S.location==='field') {
      const turns=document.createElement('details');turns.className='bs-turns';
      const summary=document.createElement('summary');summary.className='bs-btn';summary.textContent='岔路';
      const turnList=document.createElement('div');turnList.className='bs-turn-list';
      turns.append(summary,turnList);
      fieldActions={
        turns,
        reverse:button('往回走', () => {
          if (S.player.x>FIELD_CLEARING_X+.075) orderField(previousRidgeWaypoint(S.player.x)?.x ?? FIELD_CLEARING_X);
          else if (inClearing() || S.player.x>FIELD_FALLEN_X+.1) orderField(FIELD_FALLEN_X);
          else if (byFallenSpur() || S.player.x>FIELD_FOREST_X+.1) orderField(FIELD_FOREST_X);
          else if (onForestPath() || S.player.x>FIELD_FOOTBRIDGE_NORTH+.1) orderField(FIELD_FOOTBRIDGE_NORTH);
          else if (nearFootbridge() || S.player.x>FIELD_BAMBOO_X+.1) orderField(FIELD_BAMBOO_X);
          else if(onBambooDike()) orderField(FIELD_SLUICE_STOP);
          else fieldStop(-1);
        }),
        ahead:button('', () => atFieldSluice()?approachFieldSluice():fieldStop(1), 'on'),
        stones:button('看石槽',visitWallStones),
        moon:button(NIGHT_WALK.moon.label,()=>approachNightWalk(NIGHT_WALK.moon)),
        glade:button(NIGHT_WALK.glade.label,()=>approachNightWalk(NIGHT_WALK.glade)),
        toss:button('丢小石',startStoneThrow),
        near:button('近处水面',()=>throwStone({x:2.35,z:2.9})),
        far:button('远处水面',()=>throwStone({x:4.55,z:5.5})),
        sluice:button('去看分水口',()=>orderField(FIELD_SLUICE.approachX,{look:true})),
        extend:button('去竹篱口', () => orderField(FIELD_BAMBOO_X)),
        forwardBridge:button('去便桥', () => orderField(atFootbridgeBank()?FIELD_FOOTBRIDGE_NORTH:FIELD_FOOTBRIDGE_BANK),'on'),
        toBank:button('回桥南头',()=>orderField(FIELD_FOOTBRIDGE_BANK)),
        forwardForest:button('进林路',()=>orderField(FIELD_FOREST_X),'on'),
        forwardFallen:button('去倒木旁',()=>orderField(FIELD_FALLEN_X),'on'),
        forwardClearing:button('去空地',()=>orderField(FIELD_CLEARING_X),'on'),
        forwardRidge:button('出林口',()=>{
          const next=ridgeWaypoint(S.player.x);
          if (next) orderField(next.x);
        },'on'),
        watch:button('看看山下',()=>setRidgeLooking(true),'bs-look-outer'),
        paths:Object.values(WALK_LINKS).filter(l=>l.added).map(l=>roadButton('去'+l.title,()=>{turns.open=false;takeWalkLink(l.id);},l.id)),
      };
      turnList.append(...fieldActions.paths);
      syncFieldActions();
      btns.append(fieldActions.reverse,fieldActions.ahead,fieldActions.stones,fieldActions.moon,fieldActions.glade,fieldActions.toss,fieldActions.near,fieldActions.far,fieldActions.sluice,fieldActions.extend,fieldActions.forwardBridge,fieldActions.toBank,fieldActions.forwardForest,fieldActions.forwardFallen,fieldActions.forwardClearing,fieldActions.forwardRidge,fieldActions.watch,turns,
        button('回小屋',()=>orderField(FIELD_START,{home:true})),
        button('去晒场',()=>takeWalkLink('market')),
        button('去溪边',()=>takeWalkLink('stream')),
        ...(shopEnabled&&S.sodaShop.bottle?.state==='full'?[button('汽水',openSodaBottle)]:[]),
        button('音频',()=>{audioOpen.v=!audioOpen.v;renderButtons();}));
      if (audioOpen.v) addRouteAudioToggles();
      if (restRequired(S.gameTime)) btns.append(button('睡一觉',()=>openPanel(LATE_REST_ID)));
      if (saveError) btns.append(button('重试保存',retrySave,'bad'));
      return;
    }
    btns.append(
      button(`日夜：${TOD[S.timeOfDay].name}`, cycleTimeOfDay),
      ...(S.location === 'yard' ? [button(exteriorMode ? '返回生活' : '房屋外观', toggleExterior), button('猫管家', () => openPanel('cat'))] : []),
      ...(S.location === 'yard' && exteriorMode && !buildMode && huizhouVillagePreview
        ? [button(frameName === 'villageEdge' ? '看老屋' : '看邻屋', () => setCameraFrame(frameName === 'villageEdge' ? 'exterior' : 'villageEdge', { quiet:true, lock:true }))] : []),
      button(S.location === 'yard' ? (S.timeOfDay === 'night' ? '去溪边夜钓' : '去溪边') : '回小屋', () => {
        if (S.location==='mountain') walkMountainTo('yard');
        else if(S.location==='yard')walkFromHome('stream');
        else walkBackToAlley(true);
      }, S.location === 'yard' ? 'bs-tv-walk-out' : ''),
      ...(S.location === 'yard' ? [button('去田里',walkToFieldGate), button('去集市', () => walkFromHome('market')), button('去山路',walkToBackPath),roadButton('菜畦小门',walkGardenLane,'garden')] : []),
      ...hubBackroadPorts.filter(p=>p.source.location===S.location).map(p=>roadButton('去'+BACKROAD_PLACES[p.to].name,()=>walkBackroadPort(p),p.id)),
      S.location === 'yard'
        ? (!buildMode ? roomPickerButton() : button('布置总览', () => setCameraFrame('overview', {quiet:true,lock:true})))
        : S.location === 'market' ? button('看摊', () => clickObject(MARKET.spot.id), 'on')
          : S.location === 'mountain' ? button('歇脚处', () => clickObject(MOUNTAIN.rest.id), 'on')
          : button('钓鱼', () => clickObject(FISHING_SPOT.id), 'on'),
      ...(S.location==='mountain' ? [button('采山货',()=>openPanel('trail-basket'),'on'),
        button('上望田坡',()=>walkMountainTo('ridge'))] : []),
      ...(S.location === 'yard' && !buildMode && (frameName === 'storage' || S.inventory.wood >= REPAIR_COST.wood || S.market.stoolFixed)
        ? [button('修理台', () => clickObject(BENCH_ID))] : []),
      ...(S.location==='yard' && !buildMode && !exteriorMode
        ? [button(S.tools.equipped==='hoe'?'锄头在手':'农具',()=>clickObject(TOOL_RACK.id)),
          button('后院菜地',()=>clickObject(nextRearBed().id))] : []),
      ...(householdEnabled && S.location==='yard' && !buildMode && !exteriorMode
        ? [button('手边物件',()=>openPanel(HOUSEHOLD_PANEL))] : []),
      ...(S.location==='market'&&shopEnabled?[button('小卖部',()=>clickObject(SHOP.id))]:[]),
      ...(S.location==='yard'&&S.fishLantern.phase==='claimed'&&!buildMode?[roadButton(
        S.fishLantern.holder==='bag'?'挂上小鱼灯':'檐下鱼灯',approachEaveLantern,EAVE_LAMP)]:[]),
      ...(WALK_LINKS[S.location]?[button('回老墙巷',()=>walkBackToAlley())]:[]),
      ...(shopEnabled&&S.sodaShop.bottle?.state==='full'&&!buildMode?[button('汽水',openSodaBottle)]:[]),
      ...(new URLSearchParams(location.search).get('debug') === '1' ? [button('调试', () => { debugOpen.v = !debugOpen.v; renderButtons(); })] : []),
      button('音频', () => { closeTelevision();audioOpen.v = !audioOpen.v; renderButtons(); }),
    );
    if (bikeBusy()) {
      const stop=button('下车',getOffBike,'on');stop.disabled=!!bikeTransition;btns.prepend(stop);
    } else if (!buildMode && bikeHere()) {
      btns.prepend(button(player.goal?.bikeMount ? '取消上车' : '骑自行车',
        player.goal?.bikeMount ? cancelBikeApproach : bikeApproach, 'on'));
    }
    if (saveError) btns.append(button('重试保存（失败）', retrySave, 'bad'));
    if (S.location === 'yard' && !buildMode && waitForMorning(S.gameTime) !== null) {
      btns.append(button('去檐下', goToNightVeranda));
    }
    if (restRequired(S.gameTime) && !buildMode) btns.append(button('睡一觉', () => openPanel(LATE_REST_ID)));
    if (audioOpen.v) {
      for (const [k, n] of [['music', '音乐'], ['ambient', '环境'], ['action', '动作']]) {
        btns.append(button(`${n}：${S.settings.audio[k] ? '开' : '关'}`, () => {
          S.settings.audio[k] = !S.settings.audio[k];
          sfx.setGroup(k, S.settings.audio[k]);
          if (k === 'music') music.configure(S.settings.audio, true);
          if (k === 'ambient') ambient.configure(S.settings.audio, true);
          commit('audio');
          renderButtons();
        }, S.settings.audio[k] ? 'on' : ''));
      }
      const volume = document.createElement('label');
      volume.className = 'bs-music-volume';
      volume.append('音乐音量');
      const slider = document.createElement('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.step = '1';
      slider.value = String(Math.round(S.settings.audio.musicVolume * 100));
      slider.setAttribute('aria-label', '音乐音量');
      slider.addEventListener('keydown', event => {
        if (/^(Arrow|Home|End|Page)/.test(event.key)) event.stopPropagation();
      });
      const value = document.createElement('output');
      value.textContent = slider.value + '%';
      slider.addEventListener('input', () => {
        S.settings.audio.musicVolume = Number(slider.value) / 100;
        value.textContent = slider.value + '%';
        music.configure(S.settings.audio, true);
      });
      slider.addEventListener('change', () => commit('music-volume'));
      volume.append(slider, value); btns.append(volume);
      const status = document.createElement('div');
      status.className = 'bs-music-status';
      const text = document.createElement('span');
      text.dataset.musicStatus = ''; text.textContent = music.label();
      const ambientText = document.createElement('span');
      ambientText.dataset.ambientStatus = ''; ambientText.textContent = ambient.label();
      status.append(text, document.createElement('br'), ambientText); btns.append(status);
      if (['error', 'blocked'].includes(music.status().reason)) {
        btns.append(button('重试音乐', () => { music.retry(); renderButtons(); }));
      }
    }
    if (debugOpen.v) {
      btns.append(
        ...(S.location === 'yard' ? [button('调试取景', cycleFrame)] : []),
        button(S.settings.calib ? '标尺：开' : '标尺', toggleCalib, S.settings.calib ? 'on' : ''),
        button('保存检查', toggleCheck),
        button('等待1小时', waitHour),
        button('+10分钟', () => { clock.advance(10, 'bulk'); report(); }));
    }
    if (buildMode) {
      for (const b of btns.querySelectorAll('button')) if (['去溪边', '去溪边夜钓', '去集市', '去山路', '去田里', '回小屋'].includes(b.textContent)) b.disabled = true;
    }
  }
  function waitHour() {
    const elapsed = clock.advance(60, 'bulk');
    if (restRequired(S.gameTime)) return;
    const before = S.energy;
    S.energy = Math.min(vars.get('energy_max', 100), S.energy + 15 * elapsed / 60);
    const w = catWorkState();
    message(`等了 1 小时（精力 +${Math.round(S.energy - before)}）${w.phase === 'blocked' ? ' · 猫管家过不去灶台，锅没动' : ''}`, 'info');
    commit('wait');
  }

  // ---------------- 机位：日常按活动区域跟随；总览单独一档 ----------------
  const ZONE_FRAME = { kitchen: 'kitchen', hall: 'hall', bedroom: 'bedroom', storage: 'storage', veranda: 'veranda' };
  let frameName = 'yard';
  let camMode = 'follow';       // follow = 跟玩家（院子）；preset = 固定区域机位
  let frameLock = null;          // 手动切过的区域，离开该区域前不自动改
  let yardDefaultZoom = false;
  const yardViewHeight = (w, h) => {
    const dockRoom = .65 * (1 - THREE.MathUtils.smoothstep(w, 680, 800));
    return Math.max(11.7 + dockRoom, Math.min(14, 17 * h / Math.max(w, 1)));
  };
  const applyOrtho = () => {
    if (!cam.isOrthographicCamera) return;
    const w = viewportWidth, h = viewportHeight;
    cam.left = (-viewH / 2) * (w / h); cam.right = (viewH / 2) * (w / h);
    cam.top = viewH / 2; cam.bottom = -viewH / 2;
    cam.updateProjectionMatrix();
  };
  /** 手动改视高（调试/校准用），不动角度 */
  function setViewHeight(m, quiet = false) {
    yardDefaultZoom = false;
    viewH = Math.max(2, Math.min(26, Number(m) || 10));
    applyOrtho();
    if (!quiet) {
      message(`取景 ${viewH.toFixed(1)} m：孩子约 ${pxHeight(playerObj, playerObj?.userData.heightM || 0)} px，猫约 ${pxHeight(catObj, catObj?.userData.heightM || 0)} px`, 'info');
      renderButtons();
    }
    return viewH;
  }
  /** 切到某个机位：只换取景中心与视高，不挪角色、不改布局 */
  const atBoyPetSide = () => samePetStance(petStance);
  function framePreset(name) {
    if(name==='shortPassage')return {viewH:5.9,target:[2.60,-2.8],targetY:.22,label:'门前短廊'};
    if (name === 'catWatch') return {viewH:5.4, target:[S.cat.x,S.cat.z],targetY:.36,label:'阿粟'};
    if (name === 'mountain') return MOUNTAIN.frame;
    if (name === 'sodaShop') return {viewH:4.4,target:[SHOP.x,3.8],targetY:.61,label:'小卖部'};
    if (name === 'bay') {
      const slot = partSlot(selectedPartSlot) ?? ROOM_BAY;
      return { viewH:5.6, target:[slot.x-.2,slot.z-.1], targetY:.86, label:'部件盘' };
    }
    if (name === 'dog' && petStance) return {
      viewH:4.2, target:[(petStance.x + S.dog.x)/2 + camRightH.x*.34,(petStance.z + S.dog.z)/2 + camRightH.z*.34],
      targetY:.48, label:'檐下的小狗',
    };
    if (name === 'dog') return { viewH: 4.8, target: [S.dog.x - .45, S.dog.z - .2], targetY: .30, label: '檐下的小狗' };
    const preset = FRAME_PRESETS[name];
    if (name !== 'repair') return preset;
    const bench = S.world.furniture.find(f => f.id === BENCH_ID), point = opPoint(bench);
    return point ? { ...preset, target: [(point.x + bench.x) / 2, (point.z + bench.z) / 2] } : preset;
  }
  function setCameraFrame(name, { quiet = false, lock = false } = {}) {
    exteriorMode = name === 'exterior' || name === 'villageEdge';
    if (name === 'villageEdge') {
      player.goal = null; player.path = [];
      hideMarker(); msgTimer = 0; msgEl.style.display = 'none';
    }
    if (name === 'yard') {
      frameName = 'yard'; camMode = 'follow';
      yardDefaultZoom = S.location === 'yard';
      viewH = yardDefaultZoom ? yardViewHeight(viewportWidth, viewportHeight) : 8.5;
      camTarget.y = 0;
      applyOrtho();
    } else {
      const p = framePreset(name);
      if (!p) return { ok: false, reason: '没有这个机位' };
      frameName = name; camMode = 'preset';
      yardDefaultZoom = false;
      viewH = p.viewH;
      applyOrtho();
      camTarget.set(p.target[0], p.targetY ?? 0, p.target[1]);
      pan.set(0, 0, 0);
    }
    // 切景后立即更新相机，点选不用等下一次绘制。
    placeCamera();
    frameLock = zoneAt(S.world.house, S.player.x, S.player.z) || 'yard';
    renderButtons();
    if (!quiet) message(name === 'yard' ? '看院子。' : `看看${framePreset(name).label}。`, 'info');
    report();
    return { ok: true, name, viewH };
  }
  function zoneFrameName() {
    const z = zoneAt(S.world.house, S.player.x, S.player.z);
    return z ? (ZONE_FRAME[z] || 'hall') : 'yard';
  }
  /** 玩家换区域时自动换机位；手动锁定的区域在离开前保持 */
  function applyZoneFrame(force = false) {
    if (buildMode || exteriorMode) return;
    if (S.location !== 'yard') return;
    const z = zoneAt(S.world.house, S.player.x, S.player.z) || 'yard';
    if (frameLock && frameLock === z && !force) return;
    frameLock = null;
    const want = zoneFrameName();
    if (!force && want === frameName && (want !== 'yard' ? camMode === 'preset' : camMode === 'follow')) return;
    setCameraFrame(want, { quiet: true });
  }
  function leaveGardenView() {
    // 后院和院子属于同一区域，离开菜畦时要主动恢复跟随镜头。
    if (frameName !== 'backGarden' && frameName !== 'garden') return;
    pan.set(0, 0, 0);
    camTarget.set(S.player.x, 0, S.player.z);
    applyZoneFrame(true);
  }
  function roomPickerButton() {
    const control = button('去房间', () => {
      if (S.location !== 'yard' || buildMode) return;
      closePanel();
      worldMap.close();
      inventoryView.close();
      homeTouch.open(control, roomAt(S.world.house, S.player.x, S.player.z) || 'yard');
    });
    control.setAttribute('aria-controls','bs-home-room-picker');
    control.setAttribute('aria-expanded','false');
    return control;
  }
  function walkToRoom(id, label) {
    if (bikeBusy()) {message('先下车，再进屋。','info');return {ok:false};}
    if (S.location !== 'yard' || buildMode || ctx.mode !== 'playing') return;
    if (S.bike?.riding) return message('先把车停在外面。', 'info');
    const house = S.world.house;
    const room = house.rooms.find(r => r.id === id);
    if (id !== 'yard' && !room) return;
    const accept = (x, z) => id === 'yard' ? !zoneAt(house, x, z) : roomAt(house, x, z) === id;
    closePanel();
    queuedWalkLink = null;
    if (exteriorMode || frameName !== zoneFrameName()) setCameraFrame(zoneFrameName(), { quiet:true });
    if (accept(S.player.x, S.player.z)) return;
    const [ax, az, bx, bz] = room?.rect || [S.world.spawn.x, S.world.spawn.z, S.world.spawn.x, S.world.spawn.z];
    const x = (ax + bx) / 2, z = (az + bz) / 2;
    const goal = { x, z, radius:.85, accept, stepToCellCenter:true };
    if (!findPath(gridA, S.player, goal).reached) goal.radius = Math.max(2, Math.hypot(bx-ax,bz-az)/2);
    if (!findPath(gridA, S.player, goal).reached) return message(`${label}门口不好走，看看是不是挡了东西。`, 'warn');
    hideMarker();
    setGoal(player, goal);
  }
  function toggleExterior() {
    closePanel();
    return setCameraFrame(exteriorMode ? zoneFrameName() : 'exterior', { lock: true });
  }
  function cycleFrame() {
    const list = FRAME_ORDER.filter((n) => n !== 'yard');
    const cur = list.indexOf(frameName);
    setCameraFrame(list[(cur + 1) % list.length], { lock: true });
  }
  function toggleCalib() {
    S.settings.calib = !S.settings.calib;
    applyLocation();
    calibEl.style.display = S.settings.calib ? 'block' : 'none';
    if (kidRuler) kidRuler.visible = S.settings.calib;
    if (catRuler) catRuler.visible = S.settings.calib && S.location === 'yard';
    renderButtons();
  }
  function checkText() {
    const L = lastPersist || saver.last;
    const st = saver.status;
    const backendLine = (k) => {
      const b = st?.backends?.[k];
      if (!b) return `${k}: 未尝试`;
      if (b.ok === null) return `${k}: 未尝试`;
      return `${k}: ${b.ok ? '成功' : '失败'}${b.error ? `（${b.error}）` : ''}`;
    };
    const head = [
      '—— 存档状态 ——',
      `最近一次成功：${L ? `saveVersion ${L.saveVersion}（${new Date(L.savedAt).toLocaleString()}，${L.backend}${L.degraded ? '，降级' : ''}）` : '还没有成功写入过'}`,
      `本次尝试：${st?.phase || 'idle'}${st?.ok === false ? ' · 失败，改动只在内存里' : ''}`,
      `后端：${backendLine('indexedDB')} / ${backendLine('localStorage')}`,
      st?.pendingRetry ? `重试：等待中（第 ${st.retryCount || 0} 次）` : '重试：无',
      st?.error ? `错误：${st.error}` : '',
    ].filter(Boolean);
    if (!L) return [...head, '', '（还没有可显示的内容）', '点这里关闭'].join('\n');
    const d = L.data;
    return [...head,
      '',
      `saveVersion: ${d.saveVersion}   schema: ${d.schema}`,
      `写入时间: ${new Date(d.savedAt).toLocaleString()}（${d.reason}）`,
      `门: ${(d.world.doors || []).map((x) => `${x.id}@${x.wallId}`).join('  ')}`,
      `家具: ${d.world.furniture.map((f) => `${f.id}(${f.x},${f.z},${f.rot}°)`).join('  ')}`,
      `主角: ${d.location} (${d.player.x}, ${d.player.z})   猫: (${d.cat.x}, ${d.cat.z})`,
      `游戏时间: ${fmtTime(d.gameTime)}   精力: ${Math.round(d.energy)}`,
      `库存: 米${d.inventory.rice} 蛋${d.inventory.egg} 番茄${d.inventory.tomato || 0} 番茄炒蛋${d.inventory.tomatoEgg || 0} 蛋炒饭${d.inventory.friedRice} 勉强能吃的蛋炒饭${d.inventory.friedRiceOk} 溪鱼${d.inventory.streamFish || 0} 清炖溪鱼${d.inventory.stewedFish || 0}   钱: ${d.money}`,
      `锅: ${d.pot.jobId || '空'}  阶段 ${d.pot.stage}(${stageName(d.pot)})  ${d.pot.owner}/${d.pot.phase || 'idle'}  扣料:${d.pot.consumed} 入库:${d.pot.delivered}  托管进度 ${(d.pot.progressMin || 0).toFixed(1)} 分`,
      offlineInfo ? `本次启动离线补算: 经过 ${offlineInfo.elapsedSec}s，计入 ${offlineInfo.cappedSec}s → ${offlineInfo.gameMin} 游戏分钟（上限 ${offlineInfo.capHours}h）` : '',
      offlineInfo ? `离线期间托管：${offlineInfo.jobNote || '无进行中的托管'}` : '',
      '', '（点这里关闭）',
    ].filter(Boolean).join('\n');
  }
  function toggleCheck() {
    if (checkEl.style.display === 'block') { checkEl.style.display = 'none'; return; }
    checkEl.textContent = checkText();
    checkEl.style.display = 'block';
  }
  checkEl.addEventListener('click', () => { checkEl.style.display = 'none'; });

  let panelId = null;
  let lanternFocus=null;

  function readEaveAnchors(world) {
    const {porch,supportPosts}=deriveRuralHouseSpec(world);
    const posts=supportPosts.filter(p=>p.id.startsWith('veranda_front'));
    if(!porch||posts.length<2)return [];
    const ideas=[
      {id:'eave-west',from:posts[0],to:posts[1],along:.30},
      ...(posts.length>2?[{id:'eave-middle',from:posts[1],to:posts[2],along:.68}]:[]),
    ];
    const walls=wallSegments(world.house);
    const exits=world.doors.map(d=>walls.find(w=>w.id===d.wallId)).filter(Boolean);
    return ideas.flatMap(({id,from,to,along})=>{
      const x=from.x+(to.x-from.x)*along,z=from.z+.017,y=from.shaftTopY-.079;
      if(to.x-from.x<1.32||exits.some(w=>w.axis==='x'&&Math.abs(w.z0-z)<2.1&&x>w.x0-.48&&x<w.x1+.48))return [];
      if(world.furniture.some(f=>{
        if((f.h??0)<y-.61)return false;
        const r=footprint(f);
        return x+.36>r.x0&&x-.36<r.x1&&z+.32>r.z0&&z-.29<r.z1;
      }))return [];
      const cell=gridA.cellOf(x,z-.56);
      return gridA.walkable(...cell)?[{id,x,y,z,stand:gridA.center(...cell)}]:[];
    });
  }
  const confirmedAnchor=()=>eaveAnchors.find(a=>a.id===S.fishLantern.holder);
  const lanternHangerAnchor=()=>confirmedAnchor()??eaveAnchors[0];
  function checkFishHanger(){
    if(S.fishLantern.phase!=='claimed'||S.fishLantern.holder==='bag'||confirmedAnchor())return false;
    S.fishLantern=useEaveLamp(S.fishLantern,'stow');
    return true;
  }
  function focusFishAction(preferred){
    const target=preferred??panel.querySelector('[data-lantern-primary]:not(:disabled)')
      ??panel.querySelector('[data-lantern-close]');
    target?.focus({preventScroll:true});
  }
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||ctx.mode!=='playing'||!isLanternPanel())return;
    e.preventDefault();e.stopImmediatePropagation();closePanel();
  },true);
  function approachLanternTable(){
    if(!atLanternArea()||buildMode)return {ok:false};
    if(panelId===FISH_TABLE.id)return {ok:true};
    lanternFocus=document.activeElement;
    const ready=()=>{
      if(atLanternArea()&&distance(S.player,FISH_TABLE)<=FISH_TABLE.reach){
        openPanel(FISH_TABLE.id);placeCamera();focusFishAction();
      }
    };
    closePanel();hideMarker();
    if(distance(S.player,FISH_TABLE)<FISH_TABLE.reach){
      player.path=[];player.goal=null;ready();return {ok:true};
    }
    setGoal(player,{...FISH_TABLE,stepToCellCenter:true,onArrive:ready});
    return {ok:player.reached};
  }
  function approachEaveLantern(){
    if(S.location!=='yard'||buildMode||S.fishLantern.phase!=='claimed')return {ok:false};
    const anchor=lanternHangerAnchor();
    if(!anchor||!findPath(gridA,S.player,anchor.stand).reached){
      message("够不到檐钩，小鱼灯先放袋里。",'info');return {ok:false};
    }
    lanternFocus=document.activeElement;
    closePanel();
    if(exteriorMode)setCameraFrame('yard',{quiet:true});
    const ready=()=>{
      if(S.location==='yard'&&distance(S.player,anchor.stand)<.38){
        openPanel(EAVE_LAMP);placeCamera();focusFishAction();
      }
    };
    if(distance(S.player,anchor.stand)<.35){
      player.path=[];player.goal=null;ready();return {ok:true};
    }
    setGoal(player,{...anchor.stand,stepToCellCenter:true,onArrive:ready});
    return {ok:player.reached};
  }

  function saveFishLamp(next,reason){
    S.fishLantern=next;
    refreshPanel();renderButtons();updateTop();report();
    if(!saveFrozen)saver.flush('fish-lantern-'+reason).then(saved=>{
      if(!saved&&saveError){
        message("鱼灯进度没存上。点「重试保存」。",'bad');
        if(isLanternPanel())refreshPanel();
      }
    });
  }
  const cueDurations={start:.37,bend:.58,'paste-a':.55,'paste-b':.54,light:1.12};
  function doFishStep(action) {
    if(panelId!==FISH_TABLE.id||ctx.mode!=='playing'||document.hidden||lanternCue||distance(S.player,FISH_TABLE)>FISH_TABLE.reach)return;
    const open=fishLampHours(S.gameTime).open;
    const next=workFishLantern(S.fishLantern,action,{open,tired:S.energy<25,paper:lanternPreview});
    if(!next)return;
    const notes={bend:"“行，尾巴扣住了。松手吧。”",'paste-a':"“这边贴住了。尾巴根那边也压一遍。”",take:"鱼灯装进袋了。回阿公家，到檐下试挂。"};
    const finish=()=>{
      lanternNote=next.phase==='pasteA'&&next.assisted?'':notes[action]??'';
      if(action==='paper'||action==='recolor'){lanternPreview=null;lanternChanging=false;}
      sfx.play(['paste-a','paste-b','paper','recolor'].includes(action)?'lanternPaper':'woodTap');
      saveFishLamp(next,action);
      focusFishAction();
    };
    lanternNote='';
    if(cueDurations[action]&&!lessMotion.matches){
      lanternCue={type:action,rate:0,duration:cueDurations[action],finish,lifts:action==='paste-a'&&next.phase==='pasteA'};
      refreshPanel();
      panel.querySelector('[data-lantern-close]')?.focus({preventScroll:true});
    }else finish();
  }
  function doEaveStep(action){
    if(panelId!==EAVE_LAMP||S.location!=='yard'||buildMode)return;
    const hook=lanternHangerAnchor();
    if(!hook||distance(S.player,hook.stand)>.38)return;
    if(action==='preview'){
      hangerPreview=true;refreshPanel();focusFishAction();return;
    }
    if(action==='hang'&&!hangerPreview)return;
    const next=useEaveLamp(S.fishLantern,action,hook.id);
    if(next){
      hangerPreview=false;
      sfx.play('woodTap');saveFishLamp(next,action);focusFishAction();
    }
  }
  function waitAtLanternTable(){
    const hours=fishLampHours(S.gameTime);
    if(panelId!==FISH_TABLE.id||hours.open||!hours.sameDay||!['day','dusk'].includes(S.timeOfDay))return;
    clock.advance(hours.next-S.gameTime,'bulk');
    saver.commit('fish-lantern-wait');
    refreshPanel();focusFishAction();
  }
  function tickFishLamp(dt,raw){
    if(dt>0&&ctx.mode==='playing'&&!document.hidden&&lanternCue){
      const item=lanternCue;
      item.rate=Math.min(1,item.rate+Math.min(dt,.08)/item.duration);
      // 最后一帧实物先落位，再写阶段。退出面板就丢掉未完成的动作。
      if(item.rate>=1){
        lanternCue=null;item.finish();
      }
    }
    if(S.location==='backroads'&&S.backroad==='village'){
      const cue=lanternCue??(lanternDrag?.action==='bend'?{type:'drag-tail',rate:lanternDrag.rate}:null);
      const tableOpen=panelId===FISH_TABLE.id;
      backroadScene.setLanternView(tableOpen);
      backroadScene.lantern.update(S.fishLantern,{time:S.gameTime,preview:lanternPreview,changing:lanternChanging,cue,
        atTable:tableOpen&&fishLampHours(S.gameTime).open,reduced:lessMotion.matches});
    }
    if(S.location==='yard'){
      eaveRender=fishHanger.update(lanternHangerAnchor(),S.fishLantern,S.timeOfDay,hangerPreview&&!buildMode);
      fishHanger.group.visible&&=!buildMode&&!indoorView();
    }
  }
  function lanternPoint(part){
    const q=backroadScene.lantern.touchPoints[part];
    const r=el.getBoundingClientRect();
    const p=toScreen(...q);
    return {x:p.x+r.left,y:p.y+r.top};
  }
  function tuneLanternHints(){
    const phase=S.fishLantern.phase;
    const visible=panelId===FISH_TABLE.id&&!lanternCue&&fishLampHours(S.gameTime).open
      &&ctx.mode==='playing'&&innerWidth>innerHeight;
    for(const [part,n] of Object.entries(lanternHints)){
      n.hidden=!(visible&&(phase==='frame'&&(part==='tail'||part==='slot')||phase==='pasteA'&&part==='front'||phase==='pasteB'&&part==='rear'));
      if(!n.hidden){
        const point=lanternPoint(part);
        n.style.left=point.x+'px';n.style.top=point.y+'px';
      }
    }
  }
  function fishPointerStart(e) {
    if(panelId!==FISH_TABLE.id||lanternCue||lanternDrag||!fishLampHours(S.gameTime).open)return;
    const phase=S.fishLantern.phase,part=({frame:'tail',pasteA:'front',pasteB:'rear'})[phase];
    if(!part)return;
    const p=lanternPoint(part);
    if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>31)return;
    lanternDrag={id:e.pointerId,part,rate:0,action:phase==='frame'?'bend':phase==='pasteA'?'paste-a':'paste-b',x:e.clientX,y:e.clientY};
    el.setPointerCapture?.(e.pointerId);
  }
  function fishPointerMove(e){
    const d=lanternDrag;
    if(d?.id!==e.pointerId||d.part!=='tail')return;
    const p=lanternPoint('slot'),a=lanternPoint('tail');
    const full=Math.hypot(a.x-p.x,a.y-p.y);
    d.rate=Math.max(0,Math.min(1,1-Math.hypot(e.clientX-p.x,e.clientY-p.y)/Math.max(20,full)));
  }
  function fishPointerFinish(e){
    const d=lanternDrag;
    if(d?.id!==e.pointerId)return;
    lanternDrag=null;
    const target=lanternPoint(d.part==='tail'?'slot':d.part);
    const dragLen=Math.hypot(e.clientX-d.x,e.clientY-d.y);
    if(d.part==='tail'?dragLen>8&&Math.hypot(e.clientX-target.x,e.clientY-target.y)<28:dragLen<76){
      const prepared=d.part==='tail'?d.rate:null;
      doFishStep(d.action);
      if(prepared!==null&&lanternCue?.type==='bend')lanternCue.rate=Math.min(.85,prepared);
    }else{
      lanternNote=d.part==='tail'?"尾环没扣住。拖进虚线圈再松手。":"纸角还翘着。点一下纸边，或点下面的按钮。";
      refreshPanel();
    }
  }

  function openPanel(id) {
    closeTelevision();
    if (bikeBusy()) {message('先把车停在一旁。','info');return;}
    if (farmUI?.isOpen() || (panelId && panelId !== id)) closePanel();
    if (id !== FISHING_SPOT.id) cast = null;
    panelId = id;
    panel.classList.toggle('bs-chest-panel', id === CHEST_ID);
    panel.classList.toggle('bs-drying-panel', id === DRYING_RACK_ID);
    panel.toggleAttribute('data-home-panel', homeTouch.labels.has(id));
    const lanternOpen=isLanternPanel();
    root.classList.toggle('bs-lantern-open',lanternOpen);
    panel.classList.toggle('bs-fish-lantern-panel',lanternOpen);
    if(lanternOpen)msgEl.style.display='none';
    const observingNight = isNightWalkPanel(id);
    panel.classList.toggle('bs-night-panel', observingNight);
    root.classList.toggle('bs-night-walk', observingNight);
    if (observingNight) {
      nightWalk.start(id);
      msgEl.style.display = 'none';
      renderButtons();
    }
    const isGarden = !!gardenBed(id) || id===TOOL_RACK.id;
    panel.classList.toggle('bs-poultry-panel', id === NEST.id || isGarden);
    root.classList.toggle('bs-nest-open', id === NEST.id);
    root.classList.toggle('bs-bed-open', id === BED_ID || id === LATE_REST_ID || id === VERANDA_NIGHT_ID);
    root.classList.toggle('bs-garden-open', isGarden);
    root.classList.toggle('bs-fishing-open', id === FISHING_SPOT.id || id === MOUNTAIN.rest.id);
    panel.classList.toggle('bs-fishing-panel', id === FISHING_SPOT.id || id === MOUNTAIN.rest.id);
    root.classList.toggle('bs-market-open', id === MARKET.spot.id);
    panel.classList.toggle('bs-market-panel', id === MARKET.spot.id);
    root.classList.toggle('bs-repair-open', id === BENCH_ID);
    panel.classList.toggle('bs-repair-panel', id === BENCH_ID);
    panel.classList.toggle('bs-dog-panel', id === DOG_ID);
    panel.classList.toggle('bs-bay-panel', id === BAY_PANEL || id===PASSAGE_PANEL);
    root.classList.toggle('bs-tray-open', id === BAY_PANEL || id===PASSAGE_PANEL);
    panel.classList.toggle('bs-stove-panel', id === 'stove');
    panel.classList.toggle('bs-gather-panel', id === 'trail-basket');
    panel.classList.toggle('bs-table-panel', id === TABLE_ID);
    panel.classList.toggle('bs-fridge-panel', id === FRIDGE_ID);
    panel.classList.toggle('bs-cat-panel', id === 'cat');
    panel.classList.toggle('bs-water-panel', id === WALL_STONES.id);
    panel.classList.toggle('bs-sluice-panel', id === FIELD_SLUICE.id);
    root.classList.toggle('bs-sluice-view', id === FIELD_SLUICE.id);
    panel.classList.toggle('bs-shop-panel',id===SHOP.id||id===SHOP.drinkId);
    nestButton.setAttribute('aria-expanded', String(id === NEST.id));
    refreshPanel();
  }
  function closePanel() {
    farmUI?.close();
    const leavingGarden = panelId === TOOL_RACK.id || gardenBed(panelId);
    closeTelevision();
    panel.classList.remove('bs-drying-panel');
    if (panelId === CHEST_ID) {
      const item = homeActions.get(CHEST_ID);
      if (item?.play.active) item.play.trigger('lid');
      homeVisualState.delete(CHEST_ID);
      chestNotice = '';
      panel.classList.remove('bs-chest-panel');
    }
    if(panelId===PASSAGE_PANEL){passageDraft=null;passageReason='';passageHistory=[];syncPassageDraft();}
    morningRestTarget = null;
    root.classList.remove('bs-tray-open');
    const leavingLantern=isLanternPanel();
    if(leavingLantern){
      lanternPreview=null;lanternChanging=false;lanternCue=null;lanternDrag=null;lanternNote='';hangerPreview=false;
      root.classList.remove('bs-lantern-open');panel.classList.remove('bs-fish-lantern-panel');
      delete panel.dataset.lantern;
      panel.removeAttribute('role');
      panel.removeAttribute('aria-labelledby');
      for(const n of Object.values(lanternHints))n.hidden=true;
    }
    if (panelId === FISHING_SPOT.id) cast = null;
    if (panelId === TABLE_ID) { mealSelection = null; mealReceipt = null; }
    if (panelId === 'stove') {
      panStroke = null;
      recipeTab = 'all';
    }
    if (panelId === FIELD_SLUICE.id) {
      helpingSluice = null;
      panel.classList.remove('bs-sluice-panel');
      root.classList.remove('bs-sluice-view');
    }
    const leavingNightWalk = isNightWalkPanel(panelId);
    if (leavingNightWalk) {
      nightWalk.close();
      panel.classList.remove('bs-night-panel');
      root.classList.remove('bs-night-walk');
    }
    pendingShopQuote = null;
    sodaMotion?.stop();
    if (panelId === MARKET.spot.id) {
      if (marketQuote) cancelMarketQuote(S, marketQuote);
      marketQuote = marketWaitAt = null;
    }
    if (panelId === BENCH_ID && stoolStaged) {
      stoolStaged = false;
      furnitureObjs[BENCH_ID]?.userData.repairStool?.update(S.market.stoolFixed, false);
    }
    if (panelId === DOG_ID) { cancelBoyPet(); petStance = null; }
    if ((panelId === BENCH_ID && frameName === 'repair') || (panelId === DOG_ID && frameName === 'dog')) frameLock = null;
    panelId = null;
    panel.style.display = 'none';
    root.classList.remove('bs-nest-open', 'bs-bed-open', 'bs-garden-open', 'bs-fishing-open', 'bs-market-open', 'bs-repair-open');
    nestButton.setAttribute('aria-expanded', 'false');
    if (leavingGarden) leaveGardenView();
    if(leavingLantern){
      if(S.location==='yard')applyZoneFrame(true);
      placeCamera();
      const before=lanternFocus;
      const target=before?.isConnected?before:btns.querySelector('[data-road-dest="'+(S.location==='yard'?EAVE_LAMP:FISH_TABLE.id)+'"]');
      if(target instanceof HTMLElement&&target!==document.body) target.focus({preventScroll:true});
      lanternFocus=null;
    }
    if (leavingNightWalk) {
      placeCamera();
      renderButtons();
    }
  }

  function canUseMountainRest() {
    const r = MOUNTAIN.rest, p = S.player;
    return S.location === 'mountain' && gridMountain.walkable(...gridMountain.cellOf(p.x,p.z))
      && Math.hypot(p.x-r.x,p.z-r.z) <= r.reach;
  }

  function televisionReachable() {
    return started && ctx.mode === 'playing' && S.location === 'yard' && !buildMode && !exteriorMode
      && !gallerySitting && !worldMap.isOpen() && !inventoryView.isOpen()
      && hallTV?.visible && roomAt(S.world.house, S.player.x, S.player.z) === 'hall';
  }

  function canWatchTelevision(x = S.player.x, z = S.player.z) {
    return televisionReachable() && roomAt(S.world.house, x, z) === 'hall'
      && Math.hypot(x - TV_SEAT.x, z - TV_SEAT.z) < .75
      && gridA.walkable(...gridA.cellOf(x, z));
  }

  function closeTelevision() {
    television.close();
    if (player.goal?.watchTelevision) {
      player.goal = null; player.path = []; player.plan = [];
    }
  }

  function approachTelevision() {
    if (!televisionReachable()) return { ok: false };
    closePanel();
    if (audioOpen.v) { audioOpen.v = false; renderButtons(); }
    const here = () => {
      if (!canWatchTelevision() || audioOpen.v) return;
      player.goal = null; player.path = []; player.plan = [];
      hideMarker(); footsteps.reset(); sfxRaw.stopFootstep();
      television.open();
    };
    if (canWatchTelevision()) { here(); return { ok: true, immediate: true }; }
    const goal = { ...TV_SEAT, radius: .38, accept: canWatchTelevision,
      stepToCellCenter: true, watchTelevision: true, onArrive: here };
    setGoal(player, goal);
    return { ok: player.reached };
  }

  function canUseFishing(x = S.player.x, z = S.player.z) {
    return S.location === 'stream' && Math.hypot(x - FISHING_SPOT.x, z - FISHING_SPOT.z) <= FISHING_SPOT.reach
      && gridB?.walkable(...gridB.cellOf(x, z));
  }

  function canUseMarket(x = S.player.x, z = S.player.z) {
    const s = MARKET.spot;
    return S.location === 'market' && Math.hypot(x - s.x, z - s.z) <= s.reach
      && gridMarket.walkable(...gridMarket.cellOf(x, z));
  }

  function canUseShop(x=S.player.x,z=S.player.z) {
    return shopEnabled && S.location==='market' && Math.hypot(x-SHOP.x,z-SHOP.z)<=SHOP.reach
      && gridMarket.walkable(...gridMarket.cellOf(x,z));
  }

  function openSodaBottle(){
    if(!shopEnabled || buildMode || exteriorMode || S.sodaShop.bottle?.state!=='full')return;
    player.goal=null;player.path=[];player.plan=[];
    fieldGoal=null;fieldGoingHome=fieldGoingMarket=fieldLookingOnArrival=false;
    hideMarker();
    openPanel(SHOP.drinkId);
  }

  function settleShop(reason, text, showItem = true){
    const key={'soda-buy':'sodaFull','soda-drink':'sodaEmpty','soda-return':'money'}[reason];
    if(text)message(text,'ok',showItem&&key?[[key,reason==='soda-return'?SODA.deposit:1]]:null);
    renderButtons();updateTop();refreshPanel();report();
    if(!saveFrozen) saver.flush(reason);
  }

  function fillShopPanel(h,p,row){
    const b=S.sodaShop.bottle;
    if(panelId===SHOP.drinkId){
      h.textContent='橘子汽水';
      if(b?.state!=='full'){p.textContent="瓶空了，拿回小卖部能退 1 钱。";return;}
      p.textContent="喝了回一点精力。空瓶还给许婶，退 1 钱。";
      const id=b.id;
      row.append(button('喝完这瓶',()=>{
        if(panelId!==SHOP.drinkId||buildMode||document.hidden)return;
        const result=drinkSoda(S,id,vars.get('energy_max',100));
        if(!result)return;
        const text=result.gain?"汽水喝完了，回了一点精力。空瓶在袋里。":"汽水喝完了，空瓶在袋里。";
        const animate=sodaMotion?.available && canPlaySodaMotion() && canUseShop();
        settleShop('soda-drink',animate?null:text);
        if(animate){
          const showResult=() => message(text,'ok',[['sodaEmpty',1]]);
          if(!sodaMotion.playDrink(reason => {
            if(reason==='hidden'||ctx.mode!=='playing'||panelId!==SHOP.drinkId)return;
            showResult();
            panel.querySelector('button')?.focus({preventScroll:true});
          }))showResult();
        }
      },'on'));
      return;
    }
    h.textContent='晒场边的小卖部';
    const hours=shopHours(S.gameTime);
    if(!hours.open){p.textContent='窗口关着。'+fmtTime(hours.nextOpen)+' 再开。';return;}
    if(pendingShopQuote){
      const quote=pendingShopQuote,buy=quote.type==='buy';
      p.textContent=buy?"汽水 3 钱，瓶押 1 钱，一共 4 钱。":"空瓶还给许婶，拿回 1 钱。";
      row.append(button('先算了',()=>{pendingShopQuote=null;sodaMotion?.cancelPreparation();refreshPanel();}),
        button(buy?'确认买一瓶':'确认还空瓶',()=>{
          if(pendingShopQuote!==quote||!canUseShop()||panelId!==SHOP.id||document.hidden)return;
          pendingShopQuote=null;
          if(finishShopQuote(S,quote,S.gameTime)){
            const animate=buy && sodaMotion?.available && canPlaySodaMotion();
            settleShop(buy?'soda-buy':'soda-return',buy?"买了一瓶橘子汽水。":"空瓶放回木箱了，退回 1 钱。",!animate);
            if(animate){
              player.goal=null;player.path=[];player.plan=[];
              hideMarker();
              if(!sodaMotion.play(S.gender))message("拿到一瓶橘子汽水。",'ok',[['sodaFull',1]]);
            }
          }else{
            sodaMotion?.cancelPreparation();
            refreshPanel();
          }
        },'on'));
      return;
    }
    p.textContent=b?.state==='empty'?"许婶：“喝完啦？空瓶给我，木箱就在这儿。”"
      : b?.state==='full'?"许婶：“喝完记得拿瓶子回来，退你 1 钱。”":S.money<SODA.price+SODA.deposit?"汽水和押瓶一共 4 钱，钱还不够。":"许婶：“橘子汽水 3 钱，瓶押 1 钱。空瓶别丢啊。”";
    if (b?.state==='full') {
      row.append(button('喝汽水',openSodaBottle,'on'));
      return;
    }
    const type=b?.state==='empty'?'return':'buy',quote=shopQuote(S,type,S.gameTime);
    if(quote)row.append(button(type==='buy'?'买橘子汽水':'还空瓶',()=>{
      if(!canUseShop()||panelId!==SHOP.id||document.hidden)return;
      pendingShopQuote=shopQuote(S,type,S.gameTime);
      if(pendingShopQuote && type==='buy' && canPlaySodaMotion())sodaMotion?.prepare(S.gender);
      refreshPanel();
    },'on'));
  }

  function saveMarketChange(reason) {
    if (saveFrozen) return;
    const market = S.market;
    saver.flush(reason).then(saved => {
      if (saved || market !== S.market || !saveError) return;
      message("刚才那笔没存上。点「重试保存」。", 'bad');
      renderButtons();
    });
  }

  const marketFailure = (reason) => ({
    closed: "收摊了，下次开集再来。",
    not_enough_stock: '包里没有这么多。',
    not_enough_money: "钱不够，可以少买一点。",
    expired: "这笔没成，再选一次。",
  })[reason] ?? "这笔没成，东西和钱都没动。";

  function selectMarketItem(key, quantity = 1) {
    if (!started || ctx.mode !== 'playing' || panelId !== MARKET.spot.id || !canUseMarket()) return;
    const result = quoteMarket(S, marketTab, key, S.gameTime, quantity);
    if (!result.ok) { message(marketFailure(result.reason), 'info'); return; }
    marketQuote = result.quote;
    sfx.play('click');
    redrawMarket();
  }

  function redrawMarket() {
    const focus = document.activeElement;
    const label = focus?.tagName === 'BUTTON' && panel.contains(focus)
      ? focus.getAttribute('aria-label') ?? focus.textContent : null;
    refreshPanel(); updateTop(); report();
    panel.scrollTop = 0;
    if (label) {
      const candidates = Array.from(panel.querySelectorAll('button:not(:disabled)'));
      const same = candidates.find(b => (b.getAttribute('aria-label') ?? b.textContent) === label);
      (same ?? candidates[0])?.focus({ preventScroll: true });
    }
  }

  function payAtMarket(quote) {
    if (!started || ctx.mode !== 'playing' || panelId !== MARKET.spot.id || !canUseMarket() || quote !== marketQuote) return;
    const result = confirmMarket(S, quote);
    if (!result.ok) {
      cancelMarketQuote(S, quote);
      marketQuote = null;
      message(marketFailure(result.reason), 'info');
    } else {
      marketQuote = null;
      const { mode, quantity, unit, label, total, key } = result.quote;
      const text = mode === 'sell' ? `卖了 ${quantity} ${unit}${label}，收了 ${total} 钱。`
        : `买了 ${quantity} ${unit}${label}，花了 ${total} 钱。`
          + (key === 'rice' ? `米缸里现在有 ${result.quantityLeft} 份。` : '');
      message(text, 'ok', [[mode === 'sell' ? 'money' : key, mode === 'sell' ? total : quantity]]);
      sfx.play('click');
      saveMarketChange('market-' + mode);
    }
    redrawMarket();
  }

  function waitMarketPlan(target) {
    if (!Number.isFinite(target) || target <= S.gameTime) return null;
    const max = vars.get('energy_max', 100), steps = [];
    let time = S.gameTime, energy = S.energy;
    for (let i = 0; time < target && i < 8; i++) {
      const sleepAt = canSleep(time) ? time : Math.floor(time / 1440) * 1440 + 22 * 60;
      const next = Math.min(target, sleepAt);
      if (next > time) { steps.push({ until: next }); time = next; }
      if (time === target) return steps;
      const sleep = restPlan(time, energy, max, 'sleep');
      if (!sleep || sleep.endedAt > target || sleep.endedAt <= time) return null;
      steps.push({ until: sleep.endedAt, sleep });
      time = sleep.endedAt; energy = sleep.energy;
    }
    return time === target ? steps : null;
  }

  function waitUntilMarket(target) {
    if (!started || ctx.mode !== 'playing' || panelId !== MARKET.spot.id || !canUseMarket() || target !== marketWaitAt) return;
    const schedule = marketAt(S.gameTime);
    const steps = !schedule.open && schedule.nextOpenAt === target ? waitMarketPlan(target) : null;
    if (!steps?.length) {
      marketWaitAt = null;
      redrawMarket();
      return;
    }
    marketWaitAt = null;
    const previouslyCooked=S.pot.delivered;
    for (const { until, sleep } of steps) {
      if (sleep) { S.energy = sleep.energy; S.lastRest = sleep; }
      clock.advance(until - S.gameTime, 'bulk', sleep ?? null, true);
    }
    const marketCooked=!previouslyCooked&&S.pot.delivered;
    message(marketCooked?`开集了。${dishName(S.pot)}也出锅了。`:'开集了，摊上有米、种子和木料。', 'ok',
      marketCooked?[[cookedItemKey(S.pot),1]]:null);
    renderButtons(); redrawMarket();
    saveMarketChange('market-wait');
  }

  const itemIcon = (key) => makeItemIcon(key);

  function fillMarketPanel(h, p, row, heading) {
    const schedule = marketAt(S.gameTime);
    h.textContent = '村口集市';
    panel.dataset.marketView = marketQuote ? 'quote' : marketWaitAt != null ? 'wait' : schedule.open ? 'open' : 'closed';
    if (marketQuote) {
      const q = marketQuote, selling = q.mode === 'sell';
      h.textContent = selling ? `卖${q.label}` : `买${q.label}`;
      const quoteItem = document.createElement('div'); quoteItem.className = 'bs-quote-item';
      const detail = document.createElement('span');
      detail.textContent = `单价 ${q.price} 钱 / ${q.unit} · ${q.key === 'rice' ? '米缸里' : '包里'} ${S.inventory[q.key]} ${q.unit}`
        + (selling ? '' : ` · 手头 ${S.money} 钱`);
      quoteItem.append(itemIcon(q.key), detail);
      p.append(quoteItem);
      const quantities = document.createElement('div'); quantities.className = 'bs-market-quantity';
      const remove = button('−', () => selectMarketItem(q.key, q.quantity - 1));
      const add = button('＋', () => selectMarketItem(q.key, q.quantity + 1));
      remove.setAttribute('aria-label', '减少数量'); add.setAttribute('aria-label', '增加数量');
      remove.disabled = q.quantity <= 1;
      add.disabled = q.quantity >= (selling ? S.inventory[q.key] : Math.floor(S.money / q.price)) || !schedule.open;
      if (!schedule.open) remove.disabled = true;
      const total = document.createElement('span'); total.className = 'bs-market-total bs-quote-money'; total.setAttribute('aria-live', 'polite');
      const amount = document.createElement('span');
      amount.textContent = `${q.quantity} ${q.unit} · ${selling ? '可得' : '合计'} ${q.total} 钱`;
      total.append(itemIcon('money'), amount);
      quantities.append(remove, total, add); p.append(quantities);
      row.append(button('取消交易', () => { cancelMarketQuote(S, q); marketQuote = null; redrawMarket(); }),
        button(selling ? '确认出售' : '确认购买', () => payAtMarket(q), 'on'));
    } else if (marketWaitAt != null) {
      const target = marketWaitAt;
      const nights = waitMarketPlan(target)?.filter(step => step.sleep).length;
      h.textContent = '等到开市';
      p.textContent = `等到 ${fmtTime(target)}。${nights ? `这中间会睡 ${nights} 觉。菜接着长，架好的竿也照常钓。` : "家里没做完的事会接着做。"}`;
      row.append(button('先不等', () => { marketWaitAt = null; redrawMarket(); }), button('确认等待', () => waitUntilMarket(target), 'on'));
    } else if (!schedule.open) {
      p.textContent = `还没开集。\n下次：${fmtTime(schedule.nextOpenAt)}–${hourMinute(schedule.closesAt)}`;
      row.append(button('等到开市', () => { marketWaitAt = marketAt(S.gameTime).nextOpenAt; redrawMarket(); }));
    } else {
      p.textContent = `今天开到 ${hourMinute(schedule.closesAt)} · 手头 ${S.money} 钱`;
      const tabs = document.createElement('div'); tabs.className = 'bs-market-tabs';
      for (const [mode, label] of [['sell', '卖东西'], ['buy', '买东西']]) {
        const tab = button(label, () => { marketTab = mode; redrawMarket(); }, marketTab === mode ? 'on' : '');
        tab.setAttribute('aria-pressed', String(marketTab === mode));
        tabs.append(tab);
      }
      const list = document.createElement('div'); list.className = 'bs-market-list';
      const offers = Object.entries(MARKET_ITEMS);
      if (marketTab === 'sell') offers.sort(([a],[b]) => Number(S.inventory[b] > 0) - Number(S.inventory[a] > 0));
      for (const [key, item] of offers) {
        if (item.mode !== marketTab) continue;
        const buying = item.mode === 'buy', stock = S.inventory[key];
        const label = (buying ? '买' : '卖') + item.label;
        const itemButton = button(label, () => selectMarketItem(key), 'bs-market-item');
        const meta = document.createElement('small');
        meta.textContent = `${item.price} 钱 / ${item.unit} · ${key === 'rice' ? '米缸里' : '包里'} ${stock}`;
        meta.id = `market-price-${key}`;
        itemButton.setAttribute('aria-label', label);
        itemButton.setAttribute('aria-describedby', meta.id);
        const itemName=document.createElement('span');
        itemName.className='bs-market-item-name';
        itemName.textContent=label;
        itemName.append(meta);
        itemButton.replaceChildren(itemIcon(key),itemName);
        itemButton.disabled = buying ? S.money < item.price : stock < 1;
        list.append(itemButton);
      }
      heading.append(tabs);
      p.append(list);
    }
  }

  function workOnStool(finish) {
    if (!started || ctx.mode !== 'playing' || panelId !== BENCH_ID || S.location !== 'yard'
        || restRequired(S.gameTime) || !furnitureApproach(BENCH_ID)?.canUse(S.player.x, S.player.z)
        || S.market.stoolFixed || S.inventory.wood < REPAIR_COST.wood) return;
    if (!finish) stoolStaged = true;
    else {
      if (!stoolStaged || !repairStool(S).ok) return;
      stoolStaged = false;
      message('矮凳修好了。四条腿都能着地。', 'ok');
      saveMarketChange('repair-stool');
    }
    furnitureObjs[BENCH_ID]?.userData.repairStool?.update(S.market.stoolFixed, stoolStaged);
    sfx.play('woodTap', { eventKey: `stool:${finish ? 'fixed' : 'staged'}` });
    redrawMarket();
  }

  function fillRepairPanel(h, p, row) {
    h.textContent = "修矮凳";
    if (S.market.stoolFixed) p.textContent = "凳子不晃了。新换的腿颜色浅些。";
    else if (restRequired(S.gameTime)) p.textContent = "太晚了，明早再修凳子。";
    else if (stoolStaged) {
      p.textContent = `新腿对上了。钉牢要用 ${REPAIR_COST.wood} 份木料。`;
      row.append(button('钉牢凳腿', () => workOnStool(true), 'on'));
    } else {
      p.textContent = `凳子有一条腿坏了。换腿要 ${REPAIR_COST.wood} 份木料，手头有 ${S.inventory.wood} 份。`;
      if (S.inventory.wood >= REPAIR_COST.wood) row.append(button('换个凳腿', () => workOnStool(false), 'on'));
      else p.textContent += '\n木料可以去集市买。';
    }
  }

  function canUseMealTable(x=S.player.x,z=S.player.z) {
    const table = S.world.furniture.find(f=>f.id===TABLE_ID);
    return S.location==='yard' && !buildMode && table && gridA.walkable(...gridA.cellOf(x,z))
      && roomAt(S.world.house,x,z) === roomAt(S.world.house,table.x,table.z) && inReach(x,z,table.x,table.z);
  }

  const mealStock = key => Number.isSafeInteger(S.inventory[key]) ? S.inventory[key] : 0;
  const mealGain = key => Math.max(0,Math.min(MEAL_TIERS[key].recovery,vars.get('energy_max',100)-S.energy));
  const mealGainText = amount => amount < 1 ? '回一点精力' : `回 ${Math.floor(amount)} 点精力`;

  function canUseFridge() {
    return S.location === 'yard' && !buildMode && !!furnitureApproach(FRIDGE_ID)?.canUse(S.player.x,S.player.z);
  }
  function canUseReheatStove() {
    const st = stove();
    return S.location === 'yard' && !buildMode && st && gridA.walkable(...gridA.cellOf(S.player.x,S.player.z))
      && inReach(S.player.x,S.player.z,st.x,st.z);
  }
  const canHandleMeal=()=>started && ctx.mode==='playing' && !document.hidden && !saveFrozen && !saveError;
  function saveMealAction(reason, focus=null) {
    const heldFocus = panel.contains(document.activeElement);
    if (!saveFrozen) saver.flush(reason);
    updateTop(); refreshPanel(); report();
    if (heldFocus && focus) panel.querySelector(focus)?.focus({preventScroll:true});
  }
  function openMealStove() {
    setCameraFrame('kitchen',{quiet:true});
    clickObject('stove');
  }
  function fillFridgePanel(h,p,row) {
    h.textContent='冰箱';
    const storage=S.mealStorage, held=storage.held, phase=heatPhase(storage,S.gameTime);
    p.textContent=held ? `手里有一份${MEAL_TIERS[held.meal.output].name}。`
      : storage.cold.length ? '拿一份去灶台热一热。食物最多放到第二天结束。'
      : '现在是空的。过了饭点，阿粟会把剩菜收进来。';
    if (held) {
      const go=button(phase==='warm'?'去灶台吃':'去灶台加热',openMealStove,'on');
      const put=button('放回冰箱',()=>{
        if (panelId!==FRIDGE_ID || !canUseFridge() || !canHandleMeal() || !returnColdMeal(storage,held.meal.id,S.gameTime)) return;
        saveMealAction('fridge-return','.bs-fridge-take');
      });
      put.disabled=phase==='warming';
      row.append(go,put);
    }
    if (!storage.cold.length) return;
    const list=document.createElement('ul');list.className='bs-fridge-list';
    for (const food of [...storage.cold].sort((a,b)=>a.discardAt-b.discardAt || a.servedAt-b.servedAt)) {
      const dish=MEAL_TIERS[food.output], item=document.createElement('li'), name=document.createElement('div');
      const title=document.createElement('strong'), due=document.createElement('small');
      title.textContent=dish.name;
      const day = Math.floor(food.discardAt/1440);
      due.textContent=`第 ${day} 天结束前吃`;
      name.append(title,due);
      const take=button('拿去加热',()=>{
        if (panelId!==FRIDGE_ID || !canUseFridge() || !canHandleMeal() || !takeColdMeal(storage,food.id,S.gameTime)) return;
        saveMealAction('fridge-take');
        openMealStove();
      },'on bs-fridge-take');
      take.setAttribute('aria-label',`拿${dish.name}去加热（第 ${day} 天到期）`);
      take.disabled=!!held;
      item.append(itemIcon(dish.icon),name,take);list.append(item);
    }
    row.append(list);
  }
  function fillReheatControls(p,row,active) {
    const storage=S.mealStorage, held=storage.held, phase=heatPhase(storage,S.gameTime);
    if (phase==='empty') return;
    const food=held.meal, dish=MEAL_TIERS[food.output];
    const bar=document.createElement('div');bar.className='bs-reheat-controls';
    if (phase==='warming') {
      p.textContent=`正在热${dish.name}，稍等一下。`;
      p.setAttribute('role','status');
      p.tabIndex=-1;
      p.dataset.reheating='';
      return;
    }
    if (phase==='cold') {
      const heat=button(`加热${dish.name}`,()=>{
        if (panelId!=='stove' || !canUseReheatStove() || !canHandleMeal() || potOccupied()
          || restRequired(S.gameTime) || storage.held!==held || heatPhase(storage,S.gameTime)!=='cold') return;
        held.readyAt=S.gameTime+REHEAT_MINUTES;
        sfx.play('pot',{eventKey:`reheat:${food.id}:${held.readyAt}`});
        saveMealAction('fridge-reheat','[data-reheating]');
      },'on');
      heat.disabled=active || restRequired(S.gameTime);
      if (active) {
        const note=document.createElement('small');note.textContent='腾出锅后，就能热冰箱里拿来的菜。';bar.append(note);
      }
      bar.append(heat);
    } else {
      const gain=mealGain(food.output);
      const status=document.createElement('small');status.textContent=gain>0 ? `热好了，${mealGainText(gain)}。` : '热好了。精力已经满了，可以放回冰箱。';
      status.setAttribute('role','status');
      const eat=button(`吃热好的${dish.name}`,()=>{
        if (panelId!=='stove' || !canUseReheatStove() || !canHandleMeal() || storage.held!==held
          || restRequired(S.gameTime) || heatPhase(storage,S.gameTime)!=='warm') return;
        const actual=mealGain(food.output);
        if (actual<=0) return;
        storage.held=null;
        S.energy+=actual;
        recordMeal(S,food.output);
        saveMealView();
        message(`吃了一份热好的${dish.name}，${mealGainText(actual)}。`,'ok');
        saveMealAction('fridge-eat','.bs-cooking-heading button');
      },'on');
      eat.dataset.eatReheated='';
      eat.disabled=gain<=0 || restRequired(S.gameTime);
      bar.append(status,eat);
    }
    bar.append(button('回冰箱',()=>clickObject(FRIDGE_ID)));
    row.append(bar);
  }

  function fillMealPanel(h,p,row) {
    h.textContent = '饭桌';
    if (restRequired(S.gameTime)) { p.textContent = '夜深了，做好的菜留着明早吃。'; return; }
    if (mealReceipt) {
      if (mealReceipt.packed) {
        p.textContent=MEAL_TIERS[mealReceipt.key].name+'装好了。点饭单，挑个喜欢的地方吃吧。';
        row.append(button('打开饭盒',()=>supperBook.open('box'),'on'));
      } else {
        p.textContent='吃了一份'+MEAL_TIERS[mealReceipt.key].name+'，'+mealGainText(mealReceipt.gain)+'。';
        row.append(button('翻翻饭单',()=>supperBook.open('notes')));
      }
      return;
    }
    if (mealSelection) {
      const selected = mealSelection;
      const key = selected.key;
      const gain = mealGain(key);
      p.append(itemIcon(MEAL_TIERS[key].icon),document.createTextNode(
        gain > 0 ? `吃一份${MEAL_TIERS[key].name}，${mealGainText(gain)}。` : "精力是满的，这份先不吃。"));
      const confirm = button('吃一份', () => {
        if (mealSelection !== selected || panelId !== TABLE_ID || !canUseMealTable()
          || ctx.mode !== 'playing' || restRequired(S.gameTime) || mealStock(key) < 1 || mealGain(key) <= 0) return;
        const actual = mealGain(key);
        mealSelection = null;
        const shown = S.catRoutine.table;
        const tracked = S.mealStorage.table.filter(m=>m.output===key);
        if (shown?.output!==key || tracked.some(m=>m.id===shown.jobId) || tracked.length>=mealStock(key)) {
          eatTablePortion(S.mealStorage,key,shown?.jobId);
        }
        S.inventory[key] -= 1; S.energy += actual;
        if (S.catRoutine.table?.output === key) S.catRoutine.table=null;
        recordMeal(S,key);
        saveMealView();
        mealReceipt = { key, gain:actual };
        updateTop(); refreshPanel(); report();
        if (!saveFrozen) saver.flush('eat-meal');
      },'on');
      confirm.disabled = gain <= 0 || mealStock(key) < 1;
      row.append(button('取消', () => { mealSelection = null; refreshPanel(); }),confirm);
      if (!S.supper.box) {
        const pack=button('装进饭盒',()=>{
          if (mealSelection!==selected || panelId!==TABLE_ID || !canUseMealTable() || !canHandleMeal()) return;
          if (!packServing(S,key)) return;
          mealSelection=null;
          mealReceipt={key,packed:true};
          saveMealAction('pack-serving');
        },gain<=0?'on':'');
        row.append(pack);
      } else row.append(button('看看饭盒',()=>supperBook.open('box')));
      return;
    }
    const dishes = Object.keys(MEAL_TIERS).filter(key=>mealStock(key)>0)
      .sort((a,b)=>Number(recipeFor(b)===S.supper.choice)-Number(recipeFor(a)===S.supper.choice));
    const plate = S.catRoutine.table;
    p.textContent = plate && mealStock(plate.output)>0 ? `阿粟端来了${MEAL_TIERS[plate.output].name}。想吃哪份？`
      : S.catRoutine.carry ? '阿粟正在端菜，这份还没上桌。'
      : dishes.length ? '想吃哪份？' : S.mealStorage.cold.length ? '桌上没菜了。冰箱还有剩菜，可以拿去加热。' : "桌上还没菜。可以去灶台做一道。";
    if (!dishes.length && S.mealStorage.cold.length && diningFridge()) row.append(button('去冰箱',()=>clickObject(FRIDGE_ID),'on'));
    if (!dishes.length) row.append(button('翻翻饭单',openSupper));
    for (const key of dishes) {
      const choice = button(`吃${MEAL_TIERS[key].name}`, () => {
        if (mealSelection || !canUseMealTable() || panelId !== TABLE_ID || !mealStock(key)) return;
        mealSelection = { key };
        refreshPanel();
        panel.querySelector('button')?.focus({preventScroll:true});
      });
      choice.classList.add('bs-meal-choice');
      choice.replaceChildren(itemIcon(MEAL_TIERS[key].icon),document.createTextNode(
        `${MEAL_TIERS[key].name} · ${mealStock(key)} 份 · 精力 +${MEAL_TIERS[key].recovery}`));
      choice.setAttribute('aria-label',`吃${MEAL_TIERS[key].name}`);
      row.append(choice);
    }
  }

  function fishingAction(action) {
    if (!started || buildMode || ctx.mode !== 'playing' || panelId !== FISHING_SPOT.id) return;
    if (!canUseFishing()) { closePanel(); return; }
    if ((action === 'cast' || action === 'relaxed-cast' || action === 'set') && fishingRearmAt > performance.now()) return;
    if (action === 'cast' || action === 'relaxed-cast') {
      if (cast || S.fishing.dueAt !== null) return;
      cast = { remaining: BITE_SECONDS + (Math.random() - .5) * 1.7,
        biteRemaining: BITE_WINDOW_SECONDS, relaxed: action === 'relaxed-cast' };
      sfx.play('fishCast');
    } else if (action === 'reel') {
      if (!cast || cast.remaining > 0 || cast.biteRemaining <= 0) return;
      cast = null;
      fishingRearmAt = performance.now() + 650;
      S.inventory.streamFish++;
      const before = S.energy;
      S.energy = Math.min(vars.get('energy_max', 100), before + FISH_REST);
      const gain = Math.round(S.energy - before);
      message(gain ? `收了一条溪鱼。精力 +${gain}。` : '收了一条溪鱼。', 'ok', [['streamFish',1]]);
      sfx.play('fishLift');
    } else if (action === 'set') {
      if (cast || restRequired(S.gameTime) || !leaveLine(S.fishing, S.gameTime)) return;
      message("竿架上了，晚些再来收。", 'info');
      sfx.play('fishCast');
    } else if (action === 'collect') {
      if (!gatherSetLine(S.fishing, S.inventory, S.gameTime)) return;
      message('收了一条小鱼。', 'ok', [['smallFish',1]]);
      sfx.play('fishLift');
    } else if (action === 'unset') {
      if (!clearEmptyLine(S.fishing, S.gameTime)) return;
      message("空竿收起来了。", 'info');
    } else return;
    if (action !== 'cast' && action !== 'relaxed-cast' && !saveFrozen) {
      const fishing = S.fishing;
      saver.flush(`fishing-${action}`).then(saved => {
        if (saved || S.fishing !== fishing || !saveError) return;
        message("钓鱼没存上。点「重试保存」。", 'bad');
        renderButtons();
      });
    }
    report(); updateTop();
    refreshFishingPanel(action === 'cast' || action === 'relaxed-cast' ? 'wait' : null);
  }

  function refreshFishingPanel(focus) {
    const heldFocus = panel.contains(document.activeElement);
    refreshPanel();
    if (!heldFocus || panelId !== FISHING_SPOT.id) return;
    const target = focus === 'wait' ? panel.querySelector('[data-fish-cue]') :
      focus === 'reel' ? panel.querySelector('[data-fish-reel]') : panel.querySelector('button:not([disabled])');
    target?.focus({preventScroll:true});
  }

  function fillFishingPanel(h, p, row) {
    const night = S.timeOfDay === 'night';
    h.textContent = night ? '溪边夜钓' : '溪边钓鱼';
    const phase = setLinePhase(S.fishing, S.gameTime);
    const late = restRequired(S.gameTime);
    if (phase === 'ready') {
      p.textContent = "架着的竿钓了条小鱼，可以收了。";
      row.append(button('收小鱼', () => fishingAction('collect'), 'on'));
    } else if (phase === 'setting') {
      p.textContent = `竿还在岸边。到 ${fmtTime(S.fishing.dueAt)} 再回来收。`;
      row.append(button('收起空竿', () => fishingAction('unset')));
    } else if (cast) {
      const biting = cast.remaining <= 0;
      p.textContent = biting ? "漂沉了！点浮漂或「收线」。" :
        night ? "看水上那点亮的，漂一沉就收线。" : "竿下了。等漂沉，再收线。";
      p.setAttribute('role', 'status');
      p.tabIndex = -1;
      p.dataset.fishCue = '';
      p.classList.toggle('bs-fish-bite', biting);
      const reel = button('收线', () => fishingAction('reel'), biting ? 'on' : '');
      reel.disabled = !biting;
      reel.dataset.fishReel = '';
      row.append(reel);
    } else {
      p.textContent = late ? "这会儿还能下竿。看见漂沉就收线。" :
        night ? "夜里认水上亮着的浮漂，沉了就收。想先走，可以架竿，约六小时后回来。" :
        `下竿后等漂沉，收的是溪鱼。架竿可以先走，约 ${SET_MINUTES / 60} 个游戏小时后回来收一条小鱼。`;
      const prepare = (label, action, style) => {
        const b = button(label, () => fishingAction(action), style);
        b.dataset.fishPrepare = '';
        b.disabled = fishingRearmAt > performance.now();
        return b;
      };
      row.append(prepare('下竿', 'cast', 'on'));
      if (!late) row.append(prepare('架竿先走', 'set'));
      const relaxed = prepare('慢慢看漂', 'relaxed-cast');
      relaxed.title = '浮漂沉下后会等你收线，不限时';
      row.append(relaxed);
      if (!late && S.inventory.streamFish) {
        const selected=S.supper.choice;
        const dish=selected && RECIPES[selected].ingredients.streamFish ? selected : 'stewedFish';
        row.append(button('回家做'+RECIPES[dish].name,()=>supperBook.open('menu',dish)));
      }
      if (!late && S.inventory.smallFish) row.append(button('看看山菇炖小鱼',()=>supperBook.open('menu','mushroomFish')));
    }
  }
  function atNightVeranda(x=S.player.x,z=S.player.z) {
    return S.location==='yard' && zoneOf(x,z)==='veranda' && gridA.walkable(...gridA.cellOf(x,z));
  }

  function goToNightVeranda() {
    if (S.location!=='yard' || buildMode || waitForMorning(S.gameTime)===null) return;
    closePanel();
    if (exteriorMode || frameName==='villageEdge') setCameraFrame('yard',{quiet:true});
    const open = () => {
      if (!atNightVeranda() || waitForMorning(S.gameTime)===null) return;
      setCameraFrame('veranda',{quiet:true});
      openPanel(VERANDA_NIGHT_ID);
      panel.querySelector('button')?.focus({preventScroll:true});
    };
    if (atNightVeranda()) {
      player.goal=null; player.path=[]; player.plan=[];
      open();
      return;
    }
    const [x0,z0,x1,z1] = S.world.house.veranda.rect;
    setGoal(player,{x:x0+(x1-x0)*.29,z:(z0+z1)*.5,radius:1.15,
      accept:atNightVeranda,stepToCellCenter:true,onArrive:open});
  }

  function takeNightWait() {
    if (!started || buildMode || ctx.mode!=='playing') return;
    const atSpot = (panelId===VERANDA_NIGHT_ID && atNightVeranda())
      || (panelId===MOUNTAIN.rest.id && canUseMountainRest());
    const morning = waitForMorning(S.gameTime);
    if (!atSpot || morning===null) return;
    closePanel();
    player.goal=null;player.path=[];player.plan=[];
    hideMarker();
    const previouslyCooked=S.pot.delivered;
    clock.advance(morning-S.gameTime,'bulk',null,true);
    const morningCooked=!previouslyCooked&&S.pot.delivered;
    message(morningCooked?`天亮了。${dishName(S.pot)}出锅了。`:'天亮了。','ok',
      morningCooked?[[cookedItemKey(S.pot),1]]:null);
    renderButtons();updateTop();report();
    if (!saveFrozen) saver.flush('wait-morning');
  }

  let morningRestTarget = null;
  function askMorningRest() {
    if (!started || buildMode || ctx.mode !== 'playing' || panelId !== BED_ID || S.location !== 'yard'
        || !bedApproach()?.canUse(S.player.x, S.player.z)) return;
    morningRestTarget = restPlan(S.gameTime, S.energy, vars.get('energy_max', 100), 'sleep', { atBedAnytime: true }).endedAt;
    refreshPanel();
    panel.querySelector('[data-confirm-morning]')?.focus({ preventScroll:true });
  }

  function takeRest(kind, expectedMorning = null) {
    if (!started || buildMode || ctx.mode !== 'playing') return;
    if (panelId === BED_ID) {
      if (S.location !== 'yard' || !bedApproach()?.canUse(S.player.x, S.player.z)) {
        closePanel();
        message('走到床边再歇。', 'info');
        return;
      }
    } else if (panelId === MOUNTAIN.rest.id) {
      if (kind !== 'nap' || !canUseMountainRest()) { closePanel(); return; }
    } else if (panelId !== LATE_REST_ID || kind !== 'sleep' || !restRequired(S.gameTime)) return;

    const atBedAnytime = kind === 'sleep' && panelId === BED_ID && expectedMorning !== null
      && expectedMorning === morningRestTarget;
    if (expectedMorning !== null && !atBedAnytime) return;
    const rest = restPlan(S.gameTime, S.energy, vars.get('energy_max', 100), kind, { atBedAnytime });
    if (!rest || !(rest.endedAt > rest.startedAt)) return;
    if (atBedAnytime && rest.endedAt !== expectedMorning) {
      morningRestTarget = null;
      refreshPanel();
      return;
    }
    closePanel();
    player.goal = null; player.path = []; player.plan = [];
    hideMarker();
    const wasCooked = S.pot.delivered, hadChick = !!S.poultry.chick, hadBox=!!S.supper.box;
    S.energy = rest.energy;
    S.lastRest = rest;
    // 时钟、精力、锅、鸡窝一起写入。刷新只恢复结果，不重放这次休息。
    clock.advance(rest.endedAt - rest.startedAt, 'bulk', rest);
    const recovery = rest.energyGained > 0 ? `精力 +${Math.round(rest.energyGained)}` : '精力已满';
    const title = kind === 'sleep' ? '睡醒了' : '歇够了';
    const changes = [!wasCooked && S.pot.delivered && `${dishName(S.pot)}出锅了`, !hadChick && S.poultry.chick && '鸡窝里多了一只小鸡'].filter(Boolean);
    if (hadBox && !S.supper.box) changes.push('饭盒里的菜放太久，已经不能吃了');
    const note = changes.length ? `。${changes.join('，')}` : '';
    message(`${title}。${fmtTime(rest.endedAt)}，${recovery}${note}。`, 'ok',
      !wasCooked && S.pot.delivered ? [[cookedItemKey(S.pot),1]] : null);
    renderButtons();
    updateTop();
    report();
    saver.flush(`rest-${kind}`).then(saved => {
      if (S.lastRest !== rest || saved) return;
      message("歇完的进度没存上。点「重试保存」。", 'bad');
      renderButtons();
    });
  }

  function poultryAction(action, eggId) {
    if (S.location !== 'yard' || buildMode || zoneOf(S.player.x, S.player.z)
        || Math.hypot(S.player.x - NEST.x, S.player.z - NEST.z) > NEST.approachRadius) {
      return message('走到鸡窝边再试。', 'info');
    }
    const flock = S.poultry;
    if (action === 'feed') {
      if (flock.feedPending || S.inventory.rice < 1) return;
      if (!henYardReaches(FEED_SPOT)) {
        return message("母鸡过不来，米还没撒。", 'info');
      }
      S.inventory.rice -= 1;
      henFeedRemaining = 0;
      flock.feedPending = true;
      endHenEave('fed');
      hen.goal = null; hen.path = [];
      henPause = 0;
      message("窝边撒了一小撮米。", 'info');
    } else if (action === 'collect') {
      if (!collectYardEgg(flock, S.inventory, eggId, S.gameTime)) return;
      message("捡到一枚鸡蛋。", 'ok', [['egg',1]]);
    } else if (action === 'incubate') {
      if (!incubateYardEgg(flock, eggId, S.gameTime)) return;
      message('把蛋留在窝里，等母鸡来孵。', 'ok');
    } else return;
    savePoultry('yard-' + action);
  }

  function nextRearBed(except) {
    return REAR_GARDEN_BEDS.find(bed => bed.id !== except && !isGardenOpen(S.garden,bed.id)) ?? REAR_GARDEN_BEDS[0];
  }
  function atToolRack() {
    return S.location==='yard' && !zoneOf(S.player.x,S.player.z)
      && gridA.walkable(...gridA.cellOf(S.player.x,S.player.z))
      && Math.hypot(S.player.x-TOOL_RACK.stand.x,S.player.z-TOOL_RACK.stand.z)<=TOOL_RACK.reach;
  }
  function saveGardenChange(reason) {
    commitCount++;
    gardenToolsScene.update(S.tools);
    refreshPanel();renderButtons();updateTop();report();
    const forward=panelId===TOOL_RACK.id ? [...panel.querySelectorAll('button')].find(b=>b.textContent==='去后院菜地') : panel.querySelector('button:not(:disabled)');
    forward?.focus({preventScroll:true});
    if (!saveFrozen) void saver.flush(reason);
  }
  function gardenToolAction(action) {
    if (!started || ctx.mode!=='playing' || buildMode || bikeBusy() || panelId!==TOOL_RACK.id || !atToolRack()) return;
    const result=action==='take'?equipTool(S.tools,'hoe'):action==='return'?returnTool(S.tools):{ok:false};
    if (!result.ok) return;
    message(action==='take'?'拿上锄头了。后院有空地，可以过去翻一块。':'锄头放回架上了。','ok');
    saveGardenChange('garden-tool-'+action);
  }
  function tillBed(id) {
    const bed=gardenBed(id);
    if (id==='garden-5' && !S.farmChores.soil.done) return goFarm('soil');
    if (!started || ctx.mode!=='playing' || S.location!=='yard' || buildMode || bikeBusy() || panelId!==id
        || !bed || restRequired(S.gameTime) || !gardenApproach(bed)?.(S.player.x,S.player.z)) return;
    if (S.tools.equipped!=='hoe') return message('先去农具架拿锄头。','info');
    if (isGardenOpen(S.garden,id)) return;
    const r=gardenRect(bed);
    const within=p=>p&&p.x>r.x0-.12&&p.x<r.x1+.12&&p.z>r.z0-.12&&p.z<r.z1+.12;
    if ([S.cat,S.poultry.hen,(!dogOuting||dogOuting.loc==='yard')?S.dog:null].some(within))
      return message('地上还有小家伙，等它走开再翻土。','info');
    const result=tillGarden(S.garden,S.tools,id);
    if (!result.ok) return refreshPanel();
    S.energy=Math.max(0,S.energy-result.energy);
    // 重新算当前路网，防止猫或自行车沿旧路线穿过新畦。
    player.goal=null;player.path=[];player.plan=[];cat.goal=null;cat.path=[];hen.goal=null;hen.path=[];
    rebuildGardenPaths();
    gardenScene.update(id,cropState(S.garden,id,S.gameTime));
    message('这块土翻好了，可以种东西了。','ok');
    saveGardenChange('garden-till');
  }
  function fillGardenTools(h,p,row) {
    h.textContent='篱笆边的农具';
    const carrying=S.tools.equipped==='hoe';
    p.textContent=carrying?'锄头在你手里。用完可以放回来，下次接着用。':'锄头靠在架上。屋后有四块空地，想多种一些就去翻一块。';
    p.textContent+='\n锄头不损坏，开地也不收钱。浇水仍可直接在菜畦边做。';
    row.append(button(carrying?'放回锄头':'拿起锄头',()=>gardenToolAction(carrying?'return':'take'),'on'));
    row.append(button('去后院菜地',()=>clickObject(nextRearBed().id)));
  }

  function gardenAction(id, action, crop) {
    const bed = gardenBed(id);
    if (!started || ctx.mode !== 'playing' || S.location !== 'yard' || buildMode || panelId !== id || !bed) return;
    if (!gardenApproach(bed)?.(S.player.x, S.player.z)) {
      closePanel();
      message('走到菜畦边再动手。', 'info');
      return;
    }
    if (!isGardenOpen(S.garden,id)) return message('先拿锄头把土翻好。','info');
    if (restRequired(S.gameTime)) {
      message('夜深了，睡醒再来菜地。', 'info');
      return;
    }
    const inv = S.inventory, garden = S.garden, time = S.gameTime;
    const result = action === 'plant' ? plantCrop(garden, inv, id, crop, time)
      : action === 'water' ? waterCrop(garden, id, time) : harvestCrop(garden, inv, id, time);
    if (!result.ok) return refreshPanel();
    if(action==='plant'&&id==='garden-5'&&S.farmChores.soil.fed&&!S.farmChores.soil.fertilized){garden.plots[id].composted=true;S.farmChores.soil.fertilized=true;}
    if (action === 'water' && S.catWater?.bedId === id) clearCatWater('player');
    const label = CROPS[result.crop].label;
    const note = action === 'plant' ? `种下了${label}。`
      : action === 'water' ? "刚浇过，这一阵长得快些。"
      : `收了 ${result.amount} ${result.unit}${label}${result.bonus?'，比平常多收 '+result.bonus+' '+result.unit:''}，另收了一份种子。`;
    sfx.play('click');
    message(note, 'ok',action==='harvest'?[[result.produceKey,result.amount],[result.seedKey,1]]:null);
    refreshPanel();
    updateTop();
    report();
    // 库存的扣种、入库与菜畦变化来自同一次修改，写入同一份存档。
    saver.flush(`garden-${action}`).then(saved => {
      if (S.garden !== garden || saved) return;
      message("菜地没存上。点「重试保存」。", 'bad');
      renderButtons();
    });
  }

  function askCatToWater(id) {
    const bed = gardenBed(id);
    if (!bed || panelId !== id || ctx.mode !== 'playing' || buildMode || S.location !== 'yard'
        || restRequired(S.gameTime) || !gardenApproach(bed)?.(S.player.x,S.player.z)) return;
    if (S.catWater || catHasPot()) return;
    const made = makeCatWatering(S.garden,id,S.gameTime);
    if (!made.ok) return refreshPanel();
    const route = catWaterRoute(bed);
    if (!route || !gridA.walkable(...gridA.cellOf(S.cat.x,S.cat.z))
        || (!route.accept(S.cat.x,S.cat.z) && !findPath(gridA,S.cat,route).reached)) {
      message("阿粟过不去，这畦还没浇。", 'info');
      return;
    }
    cat.goal = null; cat.path = []; cat.plan = [];
    S.catWater = made.job;
    catWaterLast = null;
    saveCatWater('asked');
  }

  function cancelCatWater(id) {
    if (panelId !== id || S.catWater?.bedId !== id || ctx.mode !== 'playing') return;
    clearCatWater('cancelled');
    saveCatWater('cancelled');
  }

  function fillGardenPanel(bed, h, p, row) {
    const state = cropState(S.garden, bed.id, S.gameTime);
    const late = restRequired(S.gameTime);
    const title = bed.needsTilling ? `后院菜畦 ${REAR_GARDEN_BEDS.indexOf(bed)+1}` : `菜畦 ${GARDEN_BEDS.indexOf(bed) + 1}`;
    h.textContent = title;
    if (!state.open) {
      h.textContent=`后院空地 ${REAR_GARDEN_BEDS.indexOf(bed)+1}`;
      p.textContent=late?'夜深了，明天再来翻土。':'这里还长着草。翻成菜畦以后，八种作物都能种。';
      if (!late) {
        if(S.tools.equipped==='hoe'){
          p.textContent+=`\n锄头带着呢。翻好这一块消耗 ${TILL_ENERGY} 点精力，累了也可以慢慢做。`;
          row.append(button('开垦这块地',()=>tillBed(bed.id),'on'));
        }else{
          p.textContent+='\n先到篱笆旁拿锄头，来回的路会自己走。';
          row.append(button('去拿锄头',()=>clickObject(TOOL_RACK.id),'on'));
        }
      }
      const other=REAR_GARDEN_BEDS.filter(b=>b.id!==bed.id);
      for(const b of other)row.append(button(`看后院${REAR_GARDEN_BEDS.indexOf(b)+1}号地`,()=>clickObject(b.id)));
      return;
    }
    if (state.phase === 'empty') {
      p.textContent = late ? '这块地空着，明早再来挑种子。' : '八种种子，向下翻看。收完会留种，下回接着种。';
      if (!late) {
        const catalogue=document.createElement('div');catalogue.className='bs-seed-catalogue';catalogue.setAttribute('role','group');catalogue.setAttribute('aria-label','可种的八种作物');catalogue.tabIndex=0;
        const wants=RECIPES[S.supper.choice]?.ingredients ?? {};
        const preferred=k=>S.inventory[k]<(wants[k]??0);
        const seeds=Object.keys(CROPS).sort((a,b)=>Number(preferred(b))-Number(preferred(a)));
        for (const key of seeds) {
          const spec = CROPS[key];
          const caption = `种${spec.label}`;
          const plant = button(caption, () => gardenAction(bed.id, 'plant', key), 'bs-seed-item');
          plant.title=spec.hint;
          plant.setAttribute('aria-label', caption);
          const label = document.createElement('span');
          label.textContent = caption;
          const amount = document.createElement('small');
          amount.id = `garden-stock-${key}`;
          const days=spec.stageMinutes.reduce((a,b)=>a+b,0)/1440;
          const extra=bed.id==='garden-5' && S.farmChores.soil.fed && !S.farmChores.soil.fertilized ? 1 : 0;
          amount.textContent = `种子 ${S.inventory[spec.seedKey]} · 约${Number(days.toFixed(1))}天 · 收${spec.yield+extra}${spec.unit??'份'}`;
          if(preferred(key)) amount.textContent='饭单要用 · '+amount.textContent;
          label.append(amount);
          plant.setAttribute('aria-describedby', amount.id);
          plant.replaceChildren(itemIcon(spec.seedKey), label);
          plant.disabled = S.inventory[spec.seedKey] < 1;
          catalogue.append(plant);
        }
        row.append(catalogue);
      }
    } else {
      const spec = CROPS[state.crop];
      if (state.phase === 'ready') {
        p.textContent = `${spec.label}可以收了，有 ${state.harvestAmount} ${spec.unit??'份'}${state.bonus?'，比平常多 '+state.bonus+' '+(spec.unit??'份'):''}。不赶时间，过会儿来也行。`;
        if (!late) row.append(button(`收${spec.label}`, () => gardenAction(bed.id, 'harvest'), 'on'));
      } else {
        p.textContent = `${spec.label}${spec.phaseText?.[state.phase]??CROP_PHASE_TEXT[state.phase]}，约 ${fmtTime(Math.ceil(state.readyAt))} 能收。`
          + (state.canWater ? "这一段可以浇一次，浇了长得快些。" : "这段已经浇过了。");
        if (S.garden.plots[bed.id].composted) p.textContent += '\n拌过落叶肥，这一茬能多收一'+(spec.unit??'份')+'。';
        p.textContent += state.careStages.length>=2 ? '\n这回亲手照料了两段，会多收一'+(spec.unit??'份')+'。' : '\n亲手浇过两个生长阶段，会多收一'+(spec.unit??'份')+'。';
        if (!late) {
          const water = button(state.canWater ? '浇水' : '已浇水', () => gardenAction(bed.id, 'water'));
          water.disabled = !state.canWater;
          row.append(water);
          if (state.canWater) {
            if (S.catWater?.bedId === bed.id) {
              p.textContent += "阿粟在路上。你也可以先浇。";
              row.append(button("不用阿粟浇了", () => cancelCatWater(bed.id)));
            } else {
              const ask = button('请猫帮浇', () => askCatToWater(bed.id));
              ask.disabled = !!S.catWater || catHasPot();
              p.textContent += catHasPot() ? "阿粟在灶边，这畦得自己浇。" : S.catWater ? "阿粟正往另一畦去。"
                : "可以请阿粟浇。想快些就自己浇。";
              row.append(ask);
            }
          }
        }
      }
    }
    if (bed.id==='garden-5' && S.farmChores.compost && !S.farmChores.soil.fed) {
      row.append(button('给这畦拌落叶肥',()=>goFarm('soil')));
    }
    if (late) p.textContent += '\n夜深了，睡醒再来菜地。';
    if (late && S.catWater?.bedId === bed.id) row.append(button("不用阿粟浇了", () => cancelCatWater(bed.id)));
  }

  let lastProposal = null;
  let lastAttempt = null;

  /** 猫管家此刻读到的真实上下文（版本按任务/库存/布局，不按秒） */
  function catContextNow() {
    const w = catWorkState();
    const st = stove();
    const per = vars.get('cat_job_minutes', CAT.jobMinutesDefault) / 3;
    return buildCatContext(
      { pot: S.pot, inventory: S.inventory, world: S.world, gameTime: S.gameTime, money: S.money, cat: S.cat, location: S.location },
      {
        catReachable: w.phase !== 'blocked',
        catAtStove: w.phase === 'working',
        stove: st ? { x: st.x, z: st.z } : null,
        minutesToFinish: S.pot.jobId && !S.pot.delivered ? +Math.max(0, (4 - S.pot.stage) * per - S.pot.progressMin).toFixed(1) : 0,
        clockText: fmtTime(S.gameTime),
        recipeName: S.pot.jobId ? recipeOf(S.pot.recipeId).name : null,
      },
    );
  }

  /** 显式模拟响应：与真实接口同一套解析，失败一律无副作用、不报"做好了" */
  async function catSimulate(kind) {
    const ctx = catContextNow();
    let res;
    if (kind === 'ok') res = parseProposal(SIMULATED.ok(ctx), ctx);
    else if (kind === 'expired') res = parseProposal(SIMULATED.expired(ctx), ctx);
    else if (kind === 'malformed') res = parseProposal(SIMULATED.malformed(), ctx);
    else if (kind === '401') res = await requestProposal(ctx, { url: 'sim://propose', fetchImpl: async () => ({ ok: false, status: 401 }) });
    else res = await requestProposal(ctx, { url: 'sim://propose', fetchImpl: async () => { throw new TypeError('Failed to fetch'); } });
    lastProposal = res.status === 'ok' ? res.proposal : null;
    lastAttempt = { kind, status: res.status, reason: res.reason, applied: false, at: Date.now() };
    if (res.status === 'ok') message(`建议：${res.proposal.action.type}（待你确认，未执行）`, 'info');
    else message(`提议失败：${res.reason}（没有执行，什么都没改）`, 'warn');
    refreshPanel();
    return { ...lastAttempt, proposal: lastProposal };
  }

  function catApply() {
    if (!lastProposal) return { applied: false, reason: 'no_proposal' };
    const ctx = catContextNow();
    const r = applyCatAction({ ...lastProposal.action, contextVersion: lastProposal.contextVersion }, ctx, {
      ledgerHas,
      handover: (actionId) => cook.handToCat(actionId),
      takeBack: (actionId) => cook.takeBack(actionId),
    });
    lastAttempt = { ...(lastAttempt || {}), status: r.applied ? 'applied' : 'not_applied', reason: r.reason, applied: r.applied, at: Date.now() };
    message(r.applied ? '已按建议执行（状态真的变了）' : `没执行：${r.reason}`, r.applied ? 'ok' : 'warn');
    refreshPanel();
    return r;
  }

  let chestNotice = '';
  function transferChestItem(key, direction) {
    const item = homeActions.get(CHEST_ID);
    if (panelId !== CHEST_ID || !started || ctx.mode !== 'playing' || !item?.play.active
        || !homeAvailable(item) || !canUseHome(item)) return;
    if (!moveChestItem(S.inventory, S.storageChest, key, direction)) return;
    const { label: name, unit = '份' } = CHEST_ITEMS.find(entry => entry.key === key);
    chestNotice = direction === 'store' ? `收好了一${unit}${name}。` : `拿回了一${unit}${name}。`;
    commitCount++;
    if (!saveFrozen) void saver.flush('wooden-chest');
    refreshPanel();
    updateTop();
    const choices = panel.querySelector(`[data-chest-item="${key}"]`);
    const same = choices?.querySelector(`[data-chest-move="${direction}"]:enabled`);
    (same || choices?.querySelector('button:enabled') || panel.querySelector('header button'))?.focus({ preventScroll: true });
  }

  function repairDryingRack() {
    const item = homeActions.get(DRYING_RACK_ID);
    if (!started || ctx.mode !== 'playing' || panelId !== DRYING_RACK_ID || !homeAvailable(item) || !canUseHome(item)) return;
    if (!tieDryingRack(S)) return;
    item.group.userData.setLashing(true);
    commitCount++;
    if (!saveFrozen) void saver.flush('drying-rack-tied');
    refreshPanel();
    updateTop();
    panel.querySelector('button')?.focus({ preventScroll:true });
  }

  function syncRiceJarStock(stock = panel.querySelector('[data-rice-stock]')) {
    if (!stock || stock.dataset.riceStock === String(S.inventory.rice)) return;
    stock.dataset.riceStock = String(S.inventory.rice);
    stock.textContent = S.inventory.rice ? `还剩 ${S.inventory.rice} 份米` : '米缸空了';
    stock.nextElementSibling.textContent = S.inventory.rice ? '炒一锅蛋炒饭要用 1 份。' : '去村口集市买米。';
  }

  function refreshPanel() {
    const unfolded=panel.querySelector('.bs-world-note[data-story-for="'+panelId+'"]')?.open;
    fillActivityPanel();
    if (panelId) mountWorldNote(panel.querySelector('.bs-cooking-body') || panel, panelId,
      {garden:!!gardenBed(panelId),open:unfolded});
  }
  function fillActivityPanel() {
    if (!panelId) return;
    panel.classList.toggle('bs-home-detail',panelId===HOUSEHOLD_PANEL || homeActions.has(panelId));
    panel.classList.toggle('bs-rice-jar-panel',panelId===RICE_JAR_ID);
    panel.innerHTML = '';
    panel.classList.remove('bs-seed-picker','bs-farm-tools-panel');
    if (panelId === CHEST_ID) {
      fillStorageChest({ panel, button, inventory: S.inventory, chest: S.storageChest,
        transfer: transferChestItem, close: closePanel, notice: chestNotice });
      const farmMaterials=document.createElement('div');farmMaterials.className='row';
      farmMaterials.append(button('阿公的长稻草',()=>goFarm('supply:shoes')),button('补篱笆的旧料',()=>goFarm('supply:fence')));
      panel.append(farmMaterials);
      return;
    }
    const h = document.createElement('h3');
    const isMarket = panelId === MARKET.spot.id, isBay = panelId === BAY_PANEL;
    const heading = isMarket ? document.createElement('header') : h;
    const p = document.createElement(isMarket ? 'div' : 'p');
    if (isMarket) { heading.className = 'bs-market-heading'; heading.append(h); p.className = 'bs-market-copy'; }
    const row = document.createElement('div'); row.className = 'row';
    const pot = S.pot;
    const garden = gardenBed(panelId);
    if(panelId===BENCH_ID)row.append(button('用长稻草编鞋',()=>goFarm('shoes'),'on'));
    delete panel.dataset.marketView;
    if(isLanternPanel()){
      panel.dataset.lantern=panelId;
      const timeLabel=hourMinute(fishLampHours(S.gameTime).next);
      if(panelId===FISH_TABLE.id){
        fillLanternWorkbench({h,p,row,button,state:S.fishLantern,preview:lanternPreview,changing:lanternChanging,
          hours:fishLampHours(S.gameTime),cue:lanternCue?.type,note:lanternNote,timeLabel,act:doFishStep,
          canWait:['day','dusk'].includes(S.timeOfDay)&&fishLampHours(S.gameTime).sameDay,
          close:closePanel,wait:waitAtLanternTable,change:()=>{
            lanternChanging=true;lanternPreview=null;lanternNote='';refreshPanel();
            focusFishAction(panel.querySelector('[data-cloth]'));
          },choose:id=>{
            lanternPreview=id;lanternNote='';refreshPanel();
            focusFishAction(panel.querySelector('[data-cloth="'+id+'"]'));
          }});
      }else fillEaveLantern({h,p,row,button,state:S.fishLantern,preview:hangerPreview,canHang:!!lanternHangerAnchor(),act:doEaveStep,close:closePanel});
      if(saveError)row.append(button('重试保存',retrySave));
      h.id='bs-lantern-title';
      panel.setAttribute('role','dialog');
      panel.setAttribute('aria-labelledby',h.id);
      panel.append(heading,...(h.lanternSteps?[h.lanternSteps]:[]),p,row);
      panel.style.display='block';
      return;
    }
    if(panelId===HOUSEHOLD_PANEL){
      h.textContent='手边物件';
      const nearby=nearbyHousehold();
      p.textContent=nearby.length?"想用哪件？选了就走过去。":"到屋里或檐下，才够得着这些东西。";
      for(const e of nearby) row.append(button(e.label,()=>approachHome(e)));
    } else if(homeActions.has(panelId)){
      const item=homeActions.get(panelId);
      h.textContent=item.label;
      if (item.id === DRYING_RACK_ID) {
        row.append(button('摊晒茄子干',()=>goFarm('drying'),'on'));
        p.textContent = S.dryingRackTied ? '绳结扎紧了。'
          : S.inventory[ROPE_KEY] > 0 ? '架子脚上的绳松了。用一卷麻绳，重新绑紧。'
          : S.storageChest[ROPE_KEY] > 0 ? '架子脚上的绳松了。工作角的木箱里有麻绳。' : '架子脚上的绳松了。手边没有麻绳。';
        if (!S.dryingRackTied) {
          const repair = button('绑好晒架',repairDryingRack);
          repair.disabled = S.inventory[ROPE_KEY] < 1;
          row.append(repair);
        }
      } else if (item.id === RICE_JAR_ID) {
        p.className = 'bs-rice-jar-stock';
        const icon = makeItemIcon('rice', {size:34});
        const count = document.createElement('strong'), note = document.createElement('span');
        count.dataset.riceStock = '';
        count.setAttribute('aria-live','polite');
        const copy = document.createElement('span');
        copy.append(count, note);
        p.append(icon, copy);
        syncRiceJarStock(count);
      } else p.textContent='蒲扇和西瓜就在桌上。';
      for (const action of item.play.actions) {
        const control = button(action.label, () => {
          if (!useHome(item,action)) return;
          refreshPanel();
          if (item.id === RICE_JAR_ID) panel.querySelector('[data-rice-lid]')?.focus({preventScroll:true});
        });
        if (item.id === RICE_JAR_ID) control.dataset.riceLid = '';
        row.append(control);
      }
      if (item.id === RICE_JAR_ID) row.append(button('去集市买米',goBuyRice,'on'));
    } else if(panelId === SHOP.id || panelId === SHOP.drinkId) {
      fillShopPanel(h,p,row);
    } else if (isNightWalkPanel(panelId)) {
      const activity = panelId;
      if (activity === NIGHT_WALK.moon.id) {
        h.textContent = '桥上看月影';
        p.textContent = nightWalk.far ? "下游水快。月亮碎成几截，往桥外漂。" : "桥脚水慢。一道水纹过来，月亮就断一下。";
        row.append(button(nightWalk.far ? '看桥边' : '看下游', () => {
          nightWalk.toggleView();
          placeCamera();
          refreshPanel();
          panel.querySelector('button')?.focus({preventScroll:true});
        },'on'));
      } else {
        h.textContent = '林间看萤火';
        p.dataset.nightWalkStatus = '';
        p.setAttribute('role','status');
        p.textContent = nightWalk.phase()==='lit' ? "草尖上亮了几下，有几只飞起来了。" : nightWalk.phase()==='waiting' ? "脚先别挪，看干石旁边的草。" : "在干石边站一会儿。别踩进草里。";
        const wait = button('等一等', () => {
          if (!nightWalk.waitForFlies()) return;
          p.textContent = "脚先别挪，看干石旁边的草。";
          wait.setAttribute('aria-disabled','true');
        },'on');
        wait.dataset.nightWalkWait = '';
        row.append(wait);
      }
      row.append(button('继续走路', () => {
        closePanel();
        const opener = activity===NIGHT_WALK.moon.id ? fieldActions?.moon : fieldActions?.glade;
        opener?.focus({preventScroll:true});
      }));
      panel.append(h,p,row);
      panel.style.display = 'block';
      return;
    } else if (panelId === WALL_STONES.id) {
      h.textContent = '墙脚石槽';
      p.textContent = S.fieldPlay.stones === MAX_STONES ? "兜里已经有三颗扁石。到桥上能丢一颗。" :
        S.fieldPlay.stones ? `兜里有 ${S.fieldPlay.stones} 颗扁石。到桥上能丢一颗。` :
        "槽底有几颗扁石。捡一颗，过桥时能往水里丢。";
      const take = button('捡一颗扁石', () => {
        if (S.fieldPlay.stones >= MAX_STONES || S.location!=='field' || Math.abs(S.player.x-WALL_STONES.stand)>.17) return;
        S.fieldPlay.stones += 1;
        message('捡了一颗扁石。','ok',[['stones',1]]);
        sfx.play('woodTap');
        refreshPanel();
        (panel.querySelector('button:not([disabled])'))?.focus({preventScroll:true});
        if(!saveFrozen) saver.flush('wall-stone');
      },'on');
      take.disabled = S.fieldPlay.stones >= MAX_STONES;
      row.append(take);
    } else if (panelId === FIELD_SLUICE.id) {
      h.textContent = '分水口';
      if (helpingSluice) {
        p.dataset.sluiceAction = '';
        p.setAttribute('role','status');
        p.textContent = "蹲下，手扶在板边。";
        row.append(button('先不帮了', () => {
          helpingSluice = null;
          refreshPanel();
          focusSluicePanel();
        }));
      } else {
        const present = isZhouAtSluice();
        if (S.fieldPlay.sluiceSecured) {
          p.textContent = S.fieldPlay.sluiceOpen ? "板抬高了，水流也宽了些。" : "楔石卡住了。水从板底的缝里往外淌。";
        } else if (present) {
          p.textContent = "周姨：“来，扶着这块板，别让它晃。”";
          row.append(button('帮周姨扶板', startSluiceHelp, 'on'));
        } else {
          p.textContent = S.fieldPlay.sluiceOpen ? '木板抬开了，水顺着沟往田里流。' : "早上九点到十一点，周姨会到水口。";
        }
        row.append(button(S.fieldPlay.sluiceOpen ? '放下木板' : '抬起木板', () => {
          S.fieldPlay.sluiceOpen = !S.fieldPlay.sluiceOpen;
          sfx.play('woodTap');
          refreshPanel();
          focusSluicePanel();
          if (!saveFrozen) saver.flush('field-sluice');
        },present && !S.fieldPlay.sluiceSecured ? '' : 'on'));
      }
      row.append(button('继续走', () => {
        closePanel();
        placeCamera();
        btns.querySelector('.on')?.focus({ preventScroll: true });
      }));
      panel.append(h, p, row);
      panel.style.display = 'block';
      return;
    }
    if(panelId===PASSAGE_PANEL && passageDraft!==null) {
      h.textContent='门前短廊';h.tabIndex=-1;
      p.textContent=passageReason || (passageDraft?"地上铺了石头，顺着走就是大门。车停廊外。":"大门外能接一截瓦廊。廊口的木门一直开着。");
      row.append(button(passageDraft?'拆下短廊':'搭一段短廊',()=>changePassage(!passageDraft),'on'));
      panel.append(h,p,row);panel.style.display='block';
      return;
    }
    if (isBay) {
      const isHigh = selectedPartSlot === HIGH_LATTICE.id;
      const current = isHigh ? latticeMode(S.world.house) : S.world.house.roomBay || 'wall';
      h.textContent = '部件盘';
      const places = document.createElement('div'); places.className = 'bs-tray-locations';
      places.setAttribute('role','group'); places.setAttribute('aria-label','选择墙段');
      for (const slot of PART_SLOTS) {
        const control = button(slot.label, () => selectPartSlot(slot.id));
        control.setAttribute('aria-pressed', String(slot.id === selectedPartSlot));
        control.disabled = !slotEnabled(slot.id);
        if (control.disabled) control.title = '原有门窗占着这一段';
        places.append(control);
      }
      const location = document.createElement('p'); location.className = 'bs-tray-place';
      location.textContent = `${partSlot(selectedPartSlot).title} · 1 × ${WALL_H} 米`;
      if (isHigh) {
        const {paneWidth,clearHeight} = highWindowDimensions;
        const size = `${Math.round(paneWidth*100)} × ${Math.round(clearHeight*100)} 厘米`;
        const help = current === 'wall' ? '高格木窗能往厨房看，人仍走原门。' : '三格都能往厨房看，人仍走原门。';
        p.textContent = `${current === 'wall' ? '实墙' : '高格木窗'} · ${help}\n每格开口约 ${size}。确认才保存。`;
      } else p.textContent = `${BAY_MODES[current].label} · ${current === 'open' ? '现在可以从这里走过去。' : '走原来的门。'}\n先看看，点「确认」才会保存。`;
      const options = document.createElement('div'); options.className = 'bs-bay-options';
      options.setAttribute('role','group'); options.setAttribute('aria-label','选择部件');
      const list = isHigh ? [['wall','装实墙'],[HIGH_LATTICE.kind,'换高格木窗']]
        : [['wall','装实墙'],['window','换木窗'],['open','拆下隔板']];
      for (const [mode,label] of list) {
        const control = button(label,() => {
          if (isHigh ? changeHighWindow(mode) : changeRoomBay(mode)) panel.querySelector('.bs-bay-options [aria-pressed="true"]')?.focus({preventScroll:true});
        });
        control.setAttribute('aria-pressed', String(mode === current));
        options.append(control);
      }
      const back = button('回到总览', () => { closePanel(); setCameraFrame('overview', { quiet:true }); });
      row.append(back);
      panel.append(heading,places,location,p,options,row);
      panel.style.display = 'block';
      return;
    }
    if (isMarket) {
      fillMarketPanel(h, p, row, heading);
    } else if (panelId === BIKE_ID) {
      h.textContent='二八自行车';
      p.textContent="田路、村巷、溪边和集市都能骑。上山先停在山脚，进屋也要下车。";
      row.append(button('上车',startBikeRide,'on'));
    } else if (panelId === DOG_ID) {
      h.textContent = '檐下的小狗';
      const alert = dogResponse(S.dog, S.gameTime).alert;
      p.textContent = petRun && !petRun.touched ? '蹲下来，轻轻摸一下。' : alert ? '它抬头看你。' : S.dog.site === DOG_REST.bed ? "它蜷在垫上，眼睛眯着。" : '它趴在阴凉里。';
      p.setAttribute('aria-live', 'polite');
      if (!alert && !petRun && !bikeBusy() && !restRequired(S.gameTime)) row.append(button('摸摸它', touchDog, 'on'));
    } else if (panelId === BENCH_ID) {
      fillRepairPanel(h, p, row);
    } else if (panelId === FISHING_SPOT.id) {
      fillFishingPanel(h, p, row);
    } else if (panelId===TOOL_RACK.id) {
      fillGardenTools(h,p,row);
    } else if (garden) {
      fillGardenPanel(garden, h, p, row);
    } else if (panelId === 'trail-basket') {
      h.textContent = '山路边';
      const left = TRAIL_SPOTS.filter(spot => !harvestTaken(spot.id));
      p.textContent = left.length ? '点路边的亮光，或选一样走过去采。' : '这一带都采过了，明天再来吧。';
      row.classList.add('bs-gather-list');
      for (const spot of left) {
        const item = MARKET_ITEMS[spot.key];
        const take = button(spot.verb, () => clickObject(spot.id));
        take.replaceChildren(itemIcon(spot.key),document.createTextNode(spot.verb));
        take.setAttribute('aria-label',spot.verb);
        const price = document.createElement('small');
        price.textContent = item.price + ' 钱／' + item.unit;
        take.append(price);
        row.append(take);
      }
      if (!left.length) row.append(button('回小屋',()=>walkMountainTo('yard'),'on'));
    } else if (panelId === MOUNTAIN.rest.id) {
      h.textContent = '石坎边歇脚';
      const nap = restPlan(S.gameTime, S.energy, vars.get('energy_max',100), 'nap');
      if (nap) {
        const minutes = Math.ceil(nap.endedAt-nap.startedAt-1e-8);
        p.textContent = `在这儿坐一会儿。\n歇 ${minutes} 分钟，最多恢复 ${Math.round(nap.energyGained)} 点精力。`;
        row.append(button(minutes === 30 ? '歇半小时' : `歇 ${minutes} 分钟`, () => takeRest('nap')));
      } else p.textContent = "夜里还能走；想等天亮，就在这儿坐。";
      if (waitForMorning(S.gameTime)!==null) {
        p.textContent += "等到早上 07:00，精力不会增加。";
        row.append(button('等到早上',takeNightWait));
      }
    } else if (panelId === VERANDA_NIGHT_ID) {
      h.textContent = '檐下歇脚';
      p.textContent = waitForMorning(S.gameTime)===null
        ? '天已经亮了。' : "在檐下等到早上 07:00。精力不会增加。";
      if(waitForMorning(S.gameTime)!==null)row.append(button('等到早上',takeNightWait,'on'));
    } else if (panelId === BED_ID || panelId === LATE_REST_ID) {
      const max = vars.get('energy_max', 100);
      const nap = panelId === BED_ID ? restPlan(S.gameTime, S.energy, max, 'nap') : null;
      const sleep = restPlan(S.gameTime, S.energy, max, 'sleep');
      h.textContent = panelId === BED_ID ? '床边' : '现在要睡吗？';
      const notes = [];
      if (panelId === BED_ID && morningRestTarget !== null) {
        notes.push(`醒来就是 ${fmtTime(morningRestTarget)}。有事可以明早再做。`);
        const target = morningRestTarget;
        const confirm = button('确认歇到明早', () => takeRest('sleep', target), 'on');
        confirm.dataset.confirmMorning = '';
        row.append(confirm, button('再想想', () => {
          morningRestTarget = null;
          refreshPanel();
          panel.querySelector('[data-ask-morning]')?.focus({ preventScroll:true });
        }));
      } else if (nap) {
        const minutes = Math.ceil(nap.endedAt - nap.startedAt - 1e-8);
        const gain = Math.round(nap.energyGained);
        notes.push(gain ? `歇 ${minutes} 分钟，恢复 ${gain} 点精力。` : `精力已满，也可以歇 ${minutes} 分钟。`);
        row.append(button(minutes === 30 ? '歇半小时' : `歇 ${minutes} 分钟`, () => takeRest('nap')));
      }
      if (morningRestTarget === null && sleep) {
        if(panelId===LATE_REST_ID)notes.push("想接着走，就点「关闭」。");
        notes.push(`睡到 ${fmtTime(sleep.endedAt)}，精力回满。阿粟手上的活会接着做，窝里的蛋也照常孵。`);
        if (setLinePhase(S.fishing, S.gameTime) === 'setting') notes.push('溪边的竿还架着，醒了可以去看看。');
        row.append(button('睡到早上', () => takeRest('sleep'), restRequired(S.gameTime) ? 'on' : ''));
      } else if (morningRestTarget === null && panelId === BED_ID) {
        notes.push("想等到明天早上，可以选「歇到明早」。");
        const morning = button('歇到明早', askMorningRest);
        morning.dataset.askMorning = '';
        row.append(morning);
      }
      p.textContent = notes.join('\n');
    } else if (panelId === NEST.id) {
      const { egg, chick, feedPending, fedCount } = S.poultry;
      h.textContent = '鸡窝';
      const notes = [feedPending ? "米在窝边，母鸡走过来了。"
        : fedCount ? "母鸡认得你了。没米的时候，它也会在院里找食。"
          : "母鸡在院里找食，想喂就撒一小撮米。"];
      if (chick) notes.push("小鸡出壳了，就在窝边。");
      if (egg?.hatchAt != null) notes.push(`蛋留在窝里，约到 ${fmtTime(egg.hatchAt)} 出壳。`);
      else if (egg) notes.push(chick ? '窝里又多了一枚蛋，可以捡起来。' : '窝里有一枚蛋，可以捡起，也可以留给母鸡孵。');
      else if (!chick) notes.push('窝里暂时还没有蛋。');
      const feedButton = button('撒一点米（米 1）', () => poultryAction('feed'));
      feedButton.disabled = feedPending || S.inventory.rice < 1;
      if (S.inventory.rice < 1) notes.push("没米了，下次再喂。");
      row.append(feedButton);
      if (egg) {
        row.append(button(egg.hatchAt == null ? '捡起这枚蛋' : '取蛋（停止孵化）',
          () => poultryAction('collect', egg.id)));
        if (!chick && egg.hatchAt == null) row.append(button('把蛋留窝孵化', () => poultryAction('incubate', egg.id)));
      }
      if (!S.farmChores.fence.done) row.append(button('看看鸡窝旁的篱笆',()=>goFarm('fence')));
      p.textContent = notes.join('\n');
    } else if (panelId === 'stove') {
      const active = pot.jobId && !pot.delivered, recipe = recipeOf(pot.recipeId);
      const heating = plateHeating();
      h.textContent = active ? recipe.name : '灶台';
      if (active) h.prepend(itemIcon(pot.recipeId));
      if (heating) {
        fillReheatControls(p,row,false);
      } else if (!active) {
        if (S.farmChores.pantry || S.inventory.driedEggplant) row.append(button('打开茄子干菜罐',()=>goFarm('pantry')));
        const newest = S.mealStorage.table.at(-1);
        if (newest || Object.keys(MEAL_TIERS).some(k=>mealStock(k))) {
          row.append(button('去饭桌',()=>clickObject(TABLE_ID),'on'));
        }
        if (!restRequired(S.gameTime)) {
          const progress = document.createElement('small');
          progress.textContent = '拿手菜 ' + S.masteredRecipes.length + '／' + Object.keys(RECIPES).length;
          h.append(progress);
        }
        p.textContent = restRequired(S.gameTime) ? '夜深了，睡醒再开锅。'
          : S.inventory.rice === 0 ? '米缸空了，炒饭得先买米。'
          : newest ? '桌上有' + MEAL_TIERS[newest.output].name + '。'
          : '自己掌好火候，就能记上一道拿手菜。';
        fillReheatControls(p,row,false);
        if (!restRequired(S.gameTime)) {
          if (S.inventory.rice === 0) row.append(button('去集市买米',goBuyRice));
          if (!S.mealStorage.held && S.mealStorage.cold.length && diningFridge()) row.append(button('去冰箱取剩菜',()=>clickObject(FRIDGE_ID)));
          fillRecipeBook({
            row, button, inventory:S.inventory, mastered:S.masteredRecipes, hasRecipe, tab:recipeTab, choice:S.supper.choice,
            switchTab(tab) {
              recipeTab = tab;
              refreshPanel();
              panel.querySelector('[data-recipe-tab="'+tab+'"]')?.focus({preventScroll:true});
            },
            start(key, delegated) {
              if (panelId === 'stove' && canUseReheatStove() && canHandleMeal() && !potOccupied()) {
                cook.start(key,delegated);
              }
            },
          });
        }
      } else if (pot.owner === 'cat') {
        const work = catWorkState();
        p.textContent = work.phase === 'blocked' ? "灶前让东西挡住了，阿粟过不去。"
          : work.phase === 'working' ? '阿粟正看着火。' : '阿粟正在往灶边来。';
        row.append(button('我来',()=>cook.takeBack()));
      } else {
        const step = pot.stage;
        const heat = HEAT_STEPS[recipe.cookingStep];
        if (step === 2 && heat && pot.recipeId !== 'stewedFish') {
          fillHeatStep({row,p,recipe,button,choose(correct) {
            if (panelId !== 'stove' || S.pot !== pot || pot.stage !== 2 || pot.owner !== 'player') return;
            cook.next(pot,correct);
            panel.querySelector('[data-pan-serve]')?.focus({preventScroll:true});
          }});
        } else if (step === 2) {
          const fish = pot.recipeId === 'stewedFish';
          p.textContent = fish ? '沿着锅边轻轻搅，别碰散鱼肉。' : '锅铲贴着锅底，左右各翻一下。';
          const swipe = document.createElement('div');
          swipe.className = 'bs-pan-swipe'; swipe.dataset.panSwipe='';
          swipe.textContent = fish ? "在这里往两边各搅一下" : "在这里往两边各划一下";
          const cue = document.createElement('span'); cue.className = 'bs-pan-cue'; cue.setAttribute('aria-live','polite');
          const entry = document.createElement('div'); entry.className = 'bs-pan-controls';
          const left = button(fish?'向左搅':'向左翻',() => stroke(-1));
          const right = button(fish?'向右搅':'向右翻',() => stroke(1));
          entry.append(left,right); let touch = null;
          function drawStrokes() {
            const n = panStroke?.count || 0;
            cue.textContent = n === 0 ? '先划一下，也可以点下面的按钮。' :
              panStroke.direction < 0 ? '再向右一下。' : '再向左一下。';
            swipe.dataset.stroke = n;
            left.disabled = n > 0 && panStroke.direction < 0;
            right.disabled = n > 0 && panStroke.direction > 0;
          }
          function stroke(sign) {
            if (S.pot !== pot || pot.owner !== 'player' || pot.stage !== 2
                || panelId !== 'stove' || ctx.mode !== 'playing') return;
            const next = nextPanStroke(panStroke,sign);
            if (!next) return;
            panStroke = next;
            if (next.count === 2) {
              cook.next(pot,true);
              panel.querySelector('[data-pan-serve]')?.focus({preventScroll:true});
            }
            else {
              drawStrokes();
              if (document.activeElement === left || document.activeElement === right) (sign < 0 ? right : left).focus();
            }
          }
          swipe.addEventListener('pointerdown',event=>{
            if (!event.isPrimary || event.button !== 0) return;
            touch={id:event.pointerId,x:event.clientX,y:event.clientY};
            swipe.setPointerCapture?.(event.pointerId);
          });
          swipe.addEventListener('pointercancel',()=>{touch=null;});
          swipe.addEventListener('pointerup',event=>{
            if (!touch || touch.id !== event.pointerId) return;
            const sign = stirDirection(event.clientX-touch.x,event.clientY-touch.y);
            touch=null; if (sign) stroke(sign);
          });
          drawStrokes(); row.append(swipe,cue,entry);
        } else {
          p.textContent = step === 1 ? recipe.prep : recipe.finish;
          if (step === 3 && heat && pot.recipeId !== 'stewedFish' && typeof pot.handTended === 'boolean') {
            p.textContent = heat[pot.handTended ? 2 : 3];
          }
          if (step === 3) {
            const done = MEAL_TIERS[cookedItemKey(pot)];
            p.textContent += '\n' + done.name + ' · 精力 +' + done.recovery;
          }
          const move = button(`下一步：${NEXT_LABEL[step]}`,()=>{
            if (S.pot === pot && pot.stage === step) cook.next(pot);
          },'on');
          if (step===3) move.dataset.panServe='';
          row.append(move);
        }
        row.append(button('让猫管家接手',()=>cook.handToCat()));
      }
      if (active && !heating) fillReheatControls(p,row,true);
    } else if (panelId === 'cat') {
      h.textContent = '猫管家阿粟';
      const work = catWorkState();
      p.textContent = S.catWater ? "阿粟去菜畦了，到了就浇。"
        : work.phase === 'walking' ? '阿粟正往灶台走。'
        : work.phase === 'working' ? "阿粟在灶前守着。"
        : work.phase === 'blocked' ? "阿粟到不了灶台，先看看灶前挡了什么。"
        : "阿粟常在灶台和菜地两头跑。要它浇菜，就到菜畦边叫它；要它看锅，到灶台边叫。";
      if (S.location === 'yard' && (!houseOutside() || !roomAt(S.world.house,S.cat.x,S.cat.z))) {
        row.append(button('看看阿粟', () => {closePanel();setCameraFrame('catWatch',{quiet:true,lock:true});}));
      }
      if (!S.catWater && work.phase === 'idle' && !S.catCookRequest) {
        const status=document.createElement('span');
        status.dataset.catTask='';
        status.textContent=catTaskText+'。';
        p.replaceChildren(status);
      }
      const meal = currentCatMeal(S.catRoutine,S.gameTime);
      if (meal?.plan.status === 'scheduled' && meal.plan.answer === 'asking') {
        row.append(button('回去吃',()=>answerCatMeal(meal.slot.key,true),'on'),
          button('这顿不回',()=>answerCatMeal(meal.slot.key,false)));
      }
      const toggle = button(autoMealsOn() ? '暂停自动备餐' : '恢复自动备餐', () => {
        if (panelId !== 'cat' || ctx.mode !== 'playing' || buildMode || saveFrozen) return;
        const enabled = !autoMealsOn();
        S.settings.catAutoMeals = enabled;
        if (!enabled) disableCatMeal(S.catRoutine,S.gameTime);
        message(enabled ? '阿粟会从下一顿开始备餐。' : '阿粟暂停备餐。已经开锅的这一顿照做。','info');
        catSaveDay('meal-setting');
        refreshPanel();
      });
      row.append(toggle);
      if (S.location === 'yard' && !catBedtime(S.gameTime) && !S.catCookRequest) {
        const order=button('请阿粟做蛋炒饭',requestCatPanelCook);
        order.disabled=!restoredKitchenFree()||!hasRecipe('friedRice');
        row.append(order);
      }
      if (S.catCookRequest) {
        p.textContent = "你上次交代的蛋炒饭还没做。等锅空了、米和蛋都齐了，阿粟再开锅。";
        row.prepend(button("不请阿粟做了", () => {
          if (panelId !== 'cat' || ctx.mode !== 'playing' || buildMode || !S.catCookRequest
              || !allowRestoredCook || saveFrozen) return;
          clearRestoredCook();
          refreshPanel();
          saver.flush('cat-restored-order-cancelled');
        }));
      }
    } else if (panelId === TABLE_ID) {
      fillMealPanel(h,p,row);
    } else if (panelId === FRIDGE_ID) {
      fillFridgePanel(h,p,row);
    } else if (panelId === 'lamp') {
      h.textContent = '灯';
      p.textContent = S.lampOn ? '灯亮着。' : '灯还没开。';
      row.append(button(S.lampOn ? '关灯' : '开灯', () => { S.lampOn = !S.lampOn; applyTimeOfDay(); commit('lamp'); refreshPanel(); }));
      row.append(button('搬动（布置）', () => { enterBuild(); select('lamp'); }));
    }
    const exit = button('关闭', closePanel);
    const seedCatalogue=row.querySelector('.bs-seed-catalogue');
    if (panelId === RICE_JAR_ID) {
      const header = document.createElement('header');
      header.append(heading,exit);
      panel.append(header,p,row);
      panel.style.display='block';
    } else if(seedCatalogue){
      panel.classList.add('bs-seed-picker');
      const header=document.createElement('header');header.className='bs-seed-heading';header.append(heading,exit);
      panel.append(header,p,seedCatalogue);panel.style.display='flex';
    } else if (panelId===TOOL_RACK.id || (garden && !isGardenOpen(S.garden,garden.id))) {
      panel.classList.add('bs-farm-tools-panel');
      const header=document.createElement('header');header.className='bs-farm-tools-heading';header.append(heading,exit);
      const body=document.createElement('div');body.className='bs-farm-tools-body';body.tabIndex=0;body.append(p,row);
      panel.append(header,body);panel.style.display='flex';
    } else if (panelId === 'stove' || panelId === TABLE_ID || panelId === FRIDGE_ID || panelId === 'cat' || panelId === 'trail-basket') {
      const titleBar = document.createElement('div');
      titleBar.className = 'bs-cooking-heading';
      titleBar.append(heading,exit);
      const body = document.createElement('div');
      body.className = 'bs-cooking-body';
      body.append(p,row); panel.append(titleBar,body);
      panel.style.display='flex';
    } else {
      row.append(exit);
      panel.append(heading,p,row);
      panel.style.display='block';
    }
  }

  // ---------------- 指针：点击 / 长按 / 拖动 / 轻推 ----------------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const el = renderer.domElement;
  const setRay = (cx, cy) => {
    const r = el.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, displayedCamera());
  };
  const groundHit = (cx, cy) => {
    setRay(cx, cy);
    const o = raycaster.ray.origin, d = raycaster.ray.direction;
    if(S.location==='field'){
      if(ridgeLooking)return null;
      const l=worldWalk.hit(raycaster,S.walkLink?.id,S.player.x);
      if (l && (S.walkLink || l.meters>.55)) return {x:l.point.x,z:l.point.z,walkLink:l.id,meters:l.meters};
      const main=fieldRoute.hit(raycaster);
      if (!main && l) return {x:l.point.x,z:l.point.z,walkLink:l.id,meters:l.meters};
      return main && S.walkLink ? {...main,viaFork:true} : main;
    }
    if(S.location==='backroads'){
      const region=S.backroad, grid=gridOf(player);
      let y=playerGroundY(),x,z;
      for(let i=0;i<5;i++){
        const t=(y-o.y)/d.y;
        x=o.x+d.x*t;z=o.z+d.z*t;
        y=backroadSurface(x,z);
      }
      const point={x,z,y};
      return roadHasNearGround(grid,point) ? point : null;
    }
    if (S.location === 'mountain') {
      const hit=mountainGroundHit(o,d);
      return roadHasNearGround(gridMountain,hit) ? hit : null;
    }
    if (Math.abs(d.y) < 1e-5) return null;
    const t = -o.y / d.y;
    return { x: o.x + d.x * t, z: o.z + d.z * t };
  };
  const castTouchCenter = new THREE.Vector3();
  const pickAt = (cx, cy) => {
    if (S.location==='stream' && panelId===FISHING_SPOT.id
        && !buildMode && canUseFishing() && (cast || fishingRearmAt > performance.now())) {
      fishingScene.floatPick.getWorldPosition(castTouchCenter);
      const q = toScreen(castTouchCenter.x,castTouchCenter.y,castTouchCenter.z);
      if (Math.hypot(q.x-cx,q.y-cy)<=22) return 'fishing-float';
    }
    raycaster.params.Line.threshold = 0.02;
    setRay(cx, cy);
    const list = pickables.filter((p) => p.loc === S.location && (!p.canPick || p.canPick())).map((p) => p.obj);
    const hits = raycaster.intersectObjects(list, true);
    for (const h of hits) {
      let o = h.object;
      // 装饰用的描边（Line/LineSegments）与文字精灵不参与拾取：
      // 线段的 raycast 有 1 m 的默认阈值，会把旁边 1 m 内的物件全抢走
      if (o.isSprite || o.isLine || o.isLineSegments) continue;
      while (o && !o.userData.pickId) o = o.parent;
      if (o) return o.userData.pickId;
    }
    return null;
  };
  const wallAt = (cx, cy) => {
    setRay(cx, cy);
    const h = raycaster.intersectObjects(wallProxies, false)[0];
    return h ? h.object.userData.segId : null;
  };

  let down = null;
  el.addEventListener('pointerdown', (e) => {
    if (ctx.mode !== 'playing' || gallerySitting || reading() || panelId === BAY_PANEL || panelId===PASSAGE_PANEL || frameName === 'villageEdge') return;
    if(isLanternPanel()){fishPointerStart(e);return;}
    guide.cancel();
    el.setPointerCapture?.(e.pointerId);
    const id = pickAt(e.clientX, e.clientY);
    lastTrialInput = { pickedId: id, screen: { x: e.clientX, y: e.clientY }, ground: groundHit(e.clientX, e.clientY), before: clone(S.player), at: performance.now() };
    const tapSlop = e.pointerType==='touch' && !id && !buildMode && !bikeBusy()
      && (S.location==='field' || onRoadGrid()) ? 14 : INPUT.clickMaxMovePx;
    down = { x: e.clientX, y: e.clientY, id, t: performance.now(), moved: 0, panning: false, long: null,
      lastX: e.clientX, lastY: e.clientY, tapSlop };
    if (buildMode && id && (isDoorId(id) || S.world.furniture.find((f) => f.id === id)?.movable)) {
      down.dragReady = true;
    } else if (!buildMode && !restRequired(S.gameTime) && id && S.world.furniture.find((f) => f.id === id)?.movable) {
      down.long = setTimeout(() => {
        if (!down || down.moved >= INPUT.clickMaxMovePx) return;
        enterBuild();
        if (buildMode && startDrag(id)) down.dragging = true;
        down.long = null;
      }, INPUT.longPressSec * 1000);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if(isLanternPanel()){fishPointerMove(e);return;}
    if (!down) return;
    down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (down.dragReady && !down.dragging && down.moved >= 3) {
      if (startDrag(down.id)) down.dragging = true;
      down.dragReady = false;
    }
    if (down.dragging) {
      const g = groundHit(e.clientX, e.clientY);
      if (g) updateDrag(g.x, g.z);
      return;
    }
    if (down.long && down.moved >= INPUT.clickMaxMovePx) { clearTimeout(down.long); down.long = null; }
    if (!down.id && !down.panning && down.moved >= Math.max(CAMERA.panDeadzonePx, down.tapSlop)) down.panning = true;
    if (down.panning && S.location!=='field' && S.location!=='backroads') {
      const dx = e.clientX - down.lastX, dy = e.clientY - down.lastY;
      const mpp = (CAMERA.projection === 'perspective' ? 2 * CAMERA.distance * Math.tan(THREE.MathUtils.degToRad(CAMERA.fovDeg / 2)) : CAMERA.viewHeightMeters) / viewportHeight;
      pan.addScaledVector(camRightH, -dx * mpp);
      pan.addScaledVector(camFwdH, (dy * mpp) / Math.sin(pitch));
      if (pan.length() > CAMERA.panLimit) pan.setLength(CAMERA.panLimit);
    }
    down.lastX = e.clientX; down.lastY = e.clientY;
  });
  const onUp = (e) => {
    if(isLanternPanel()){fishPointerFinish(e);return;}
    if (!down) return;
    const d = down;
    down = null;
    if (d.long) clearTimeout(d.long);
    if (d.dragging) {
      if (d.moved < INPUT.clickMaxMovePx && drag) { endDrag(); select(d.id); return; }
      dropDrag();
      return;
    }
    if (d.panning || d.moved >= d.tapSlop) return; // 不是点击
    handleClick(e.clientX, e.clientY, d.id);
  };
  el.addEventListener('pointerup', onUp);
  // 画面已在 pointerup 处理。不要让同一次触摸又点到刚打开的面板。
  el.addEventListener('touchend', e => {
    if (started && ctx.mode === 'playing' && e.cancelable) e.preventDefault();
  }, { passive: false });
  el.addEventListener('pointercancel', () => { lanternDrag=null; if (down?.long) clearTimeout(down.long); down = null; endDrag(); });

  function handleClick(cx, cy, id) {
    if (buildMode) {
      if (selected && isDoorId(selected) && !id) {
        const seg = wallAt(cx, cy);
        if (seg) { applyDoorMove(selected, seg); return; }
        message("点要装门的墙，也可以把门拖过去。", 'info');
        return;
      }
      if (id) { select(id); message(isDoorId(id) ? "要装在哪段墙？点那段墙，或者把门拖过去。" : `选中了${S.world.furniture.find((f) => f.id === id)?.name || id}：拖动来搬`, 'info'); return; }
      return;
    }
    if (ridgeLooking||gallerySitting) return;
    // 纯摆设保留长按布置的拾取；轻点它时，按原地面规则行走。
    if (id && !(householdEnabled && furnitureObjs[id] && !isLifeFurniture(id))) { clickObject(id); return; }
    const g = groundHit(cx, cy);
    if(g?.walkLink){takeWalkLink(g.walkLink,g.meters);return;}
    if (g?.viaFork) {
      aimAlongBranch(0,{main:Math.min(g.x,FIELD_MOUNTAIN_X)});return;
    }
    if(!g&&S.walkLink){message("走干路。想回去，到岔口转回去。",'info');return;}
    if(g && WALK_LINKS[S.location]){
      const edge=WALK_LINKS[S.location].exit;
      if(Math.abs(g.x-edge.x)<.8 && Math.abs(g.z-edge.z)<.74){walkBackToAlley();return;}
    }
    if (g) clickWorld(g.x, g.z);
    else if (aimingAtCreek && onStoneBridge()) {
      setRay(cx,cy);
      const water = fieldRoute.hitCreek?.(raycaster);
      if (water?.point) throwStone(water.point);
      else message('点桥边露出来的水面。','info');
    }
    else if (S.location==='field') message('点干土或桥面。','info');
    else if (S.location==='backroads') message('点脚边的干路。','info');
  }

  // ---------------- 键盘 ----------------
  function keyboardMove(dt, a, pace) {
    if (buildMode || gallerySitting || frameName === 'villageEdge') return false;
    if (!a.x && !a.y) return false;
    if (petRun) closePanel();
    player.goal = null; player.path = [];
    hideMarker();
    const sp = pace * dt;
    const forward=S.location==='backroads'?fieldFacing:camFwdH, right=S.location==='backroads'?fieldRight:camRightH;
    let dx = (forward.x * a.y + right.x * a.x) * sp;
    let dz = (forward.z * a.y + right.z * a.x) * sp;
    if (S.location==='mountain'||S.location==='backroads') {
      const rise=playerGroundY(S.player.x+dx,S.player.z+dz)-playerGroundY();
      const ratio=Math.hypot(dx,dz)/Math.hypot(dx,rise,dz);
      if (Number.isFinite(ratio)) { dx*=ratio; dz*=ratio; }
    }
    const grid = gridOf(player);
    const p = S.player;
    if (onRoadGrid()) {
      const next=roadSteerStep(grid,p,dx,dz);
      if (next) Object.assign(p,next);
      return true;
    }
    const ok = (x, z) => grid.walkable(...grid.cellOf(x, z));
    if (ok(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; }
    else if (ok(p.x + dx, p.z)) p.x += dx;
    else if (ok(p.x, p.z + dz)) p.z += dz;
    return true;
  }
  function interactNearest() {
    if (ridgeLooking) return;
    if (!buildMode && (!panelId || panelId === BIKE_ID)) {
      if (S.bike.riding) { getOffBike(); return; }
      if (!bikeTransition && bikeHere()
          && Math.hypot(S.player.x-S.bike.x,S.player.z-S.bike.z)<1.2) {
        bikeApproach(); return;
      }
    }
    let best = null, bd = INPUT.interactRadiusM + 0.6;
    for (const p of pickables) {
      if (p.loc !== S.location || (p.canPick && !p.canPick())) continue;
      if(householdEnabled && furnitureObjs[p.id] && !isLifeFurniture(p.id)) continue;
      const info = OBJ_INFO(p.id);
      if (!info) continue;
      const d = Math.hypot(info.x - S.player.x, info.z - S.player.z);
      if (d < bd) { bd = d; best = p.id; }
    }
    if (best) clickObject(best);
    else message("走到物件旁边再试。", 'info');
  }

  // ---------------- 状态桥 ----------------
  const v3 = new THREE.Vector3();
  const toScreen = (x, y, z) => {
    v3.set(x, y, z).project(displayedCamera());
    return { x: (v3.x * 0.5 + 0.5) * viewportWidth, y: (-v3.y * 0.5 + 0.5) * viewportHeight };
  };
  let farmUI = null, farmSweepPreview = null;
  function farmStation(id){
    if(id.startsWith('supply:')){const f=S.world.furniture.find(f=>f.id===CHEST_ID);return f?{...f,object:CHEST_ID}:null;}
    if(id==='compost')return COMPOST_SITE.stand;
    if(id==='pantry'){const f=S.world.furniture.find(f=>f.id==='stove');return f?{...f,object:'stove'}:null;}
    const spec=CHORE_SPECS[id];if(!spec)return null;
    if(id==='drying' && !homeActions.has(spec.object))return null;
    if(spec.object && homeActions.has(spec.object)){const item=homeActions.get(spec.object);return {...householdPosition(item),object:spec.object};}
    if(spec.object){const f=S.world.furniture.find(f=>f.id===spec.object);if(f)return {...f,object:f.id};}
    return {x:spec.x,z:spec.z,object:spec.object};
  }
  function canTipHere(x,z){
    const {stand} = COMPOST_SITE;
    return Math.hypot(x-stand.x,z-stand.z)<.18 && gridA.walkable(...gridA.cellOf(x,z));
  }
  function canFarmWork(id){
    if(!started||ctx.mode!=='playing'||S.location!=='yard'||buildMode||bikeBusy())return false;
    const at=farmStation(id);if(!at)return false;
    if(id==='compost')return canTipHere(S.player.x,S.player.z);
    if(id==='soil')return !!gardenApproach(gardenBed('garden-5'))?.(S.player.x,S.player.z);
    const home=homeActions.get(at.object);if(home)return homeAvailable(home)&&canUseHome(home);
    if(at.object){const approach=furnitureApproach(at.object);return !!approach?.canUse(S.player.x,S.player.z);}
    return !zoneOf(S.player.x,S.player.z)&&gridA.walkable(...gridA.cellOf(S.player.x,S.player.z))&&Math.hypot(S.player.x-at.x,S.player.z-at.z)<1.05;
  }
  function goFarm(id){
    if(!started||ctx.mode!=='playing'||S.location!=='yard'||buildMode||bikeBusy())return {ok:false};
    if(id==='hoe') {farmUI.close();return clickObject(TOOL_RACK.id);}
    if(id==='plant'){farmUI.close();return clickObject('garden-5');}
    if(id==='nest'){farmUI.close();return clickObject(NEST.id);}
    if(id==='cook-dried')id='pantry';
    if(id==='sweep'&&S.farmChores.sweep.carrying&&!S.farmChores.sweep.done)id='compost';
    const at=farmStation(id);if(!at){message('这里被家具占住了。先把附近的家具挪开，再来。','info');return {ok:false};}
    closePanel();
    const arrived=()=>{
      if(!canFarmWork(id))return;
      haltWalking();
      if(id==='sweep')setCameraFrame('farmSweep',{quiet:true,lock:true});
      else if(id==='compost')setCameraFrame('farmCompost',{quiet:true,lock:true});
      else if(id==='soil')setCameraFrame('backGarden',{quiet:true});
      else if(id==='shoes'||id.startsWith('supply:'))setCameraFrame('storage',{quiet:true});
      else if(id==='drying')setCameraFrame('veranda',{quiet:true});
      if (id==='compost') {
        showCompostCorner(true);
        turnBoy(COMPOST_SITE.x-S.player.x,COMPOST_SITE.z-S.player.z);
      }
      if(id==='pantry'||id==='compost'){farmUI.open(id);return;}
      if(CHORE_SPECS[id]){S.farmChores.active=S.farmChores[id].done?null:id;S.farmChores.introSeen=true;}
      farmUI.open(id);
    };
    if(canFarmWork(id)){arrived();return {ok:true,immediate:true};}
    const stand = at.object && !homeActions.has(at.object) ? furnitureApproach(at.object) : null;
    const destination = stand?.point ?? at;
    const radius=id==='soil'?GARDEN_REACH+Math.hypot(.72,.55):stand?BED_REACH:at.object?INPUT.interactRadiusM:1.0;
    setGoal(player,{...destination,radius,accept:(x,z)=>{
      if(id==='compost')return canTipHere(x,z);
      if(id==='soil')return !!gardenApproach(gardenBed('garden-5'))?.(x,z);
      const home=homeActions.get(at.object);if(home)return canUseHome(home,x,z);
      if(at.object)return !!stand?.canUse(x,z);
      return !zoneOf(x,z)&&gridA.walkable(...gridA.cellOf(x,z))&&Math.hypot(x-at.x,z-at.z)<1.05;
    },stepToCellCenter:true,onArrive:arrived});
    if(!player.reached){haltWalking();message('这边被挡住了。挪开旁边的家具，再试试。','info');return {ok:false};}
    const place = id === 'compost' ? '鸡窝旁的堆肥角' : id === 'pantry' ? '灶边的菜罐'
      : id.startsWith('supply:') ? '工作角的木箱' : CHORE_SPECS[id].place;
    message('去' + place + '。', 'info');
    return {ok:true,cells:player.plan.length};
  }
  function doFarmAction(id,action,value){
    if(id==='pantry'){
      if(!canFarmWork('pantry'))return {ok:false,text:'先走到灶边。'};
      if(action==='store'&&S.inventory.driedEggplant>0){S.inventory.driedEggplant--;S.farmChores.pantry++;}
      else if(action==='take'&&S.farmChores.pantry>0){S.farmChores.pantry--;S.inventory.driedEggplant=(S.inventory.driedEggplant||0)+1;}
      else return {ok:false,text:'这里已经拿空了。'};
      commitCount++;if(!saveFrozen)void saver.flush('farm-pantry');return {ok:true,text:action==='store'?'茄子干收进菜罐了。':'拿了一袋茄子干，装进行囊了。'};
    }
    const supply=action==='take';
    if(!canFarmWork(action==='compost'?'compost':supply?'supply:'+id:id))return {ok:false,text:'走近物件再动手，刚才的工序都还在。'};
    if(id==='soil'&&action==='finish'&&!isGardenOpen(S.garden,'garden-5')){
      const r=gardenRect(gardenBed('garden-5'));
      const within=p=>p&&p.x>r.x0-.12&&p.x<r.x1+.12&&p.z>r.z0-.12&&p.z<r.z1+.12;
      if([S.cat,S.poultry.hen,(!dogOuting||dogOuting.loc==='yard')?S.dog:null].some(within))return {ok:false,text:'地里还有小家伙，等它走开再整畦。'};
    }
    const result=farmAction(S.farmChores,id,action,value,{time:S.gameTime,tools:S.tools,inventory:S.inventory});
    if(!result.ok)return result;
    if(id==='soil'&&action==='feed'&&S.garden.plots['garden-5']&&!S.farmChores.soil.fertilized){S.garden.plots['garden-5'].composted=true;S.farmChores.soil.fertilized=true;}
    if(result.done==='sweep') farmScene.tipPan(lessMotion.matches);
    if(result.done==='soil'&&!isGardenOpen(S.garden,'garden-5')){
      tillGarden(S.garden,S.tools,'garden-5');spendEnergy(TILL_ENERGY);rebuildGardenPaths();gardenScene.update('garden-5',cropState(S.garden,'garden-5',S.gameTime));
    }else if(result.done)spendEnergy(2);
    if (result.done === 'soil') leaveGardenView();
    sfx.play(id==='fence'||id==='soil'?'woodTap':'lanternPaper');
    commitCount++;if(!saveFrozen)void saver.flush('farm-'+id+'-'+action);updateTop();report();
    return result;
  }
  farmUI=mountFarmChores(root,{state:()=>S,saveIssue:()=>!!saveError,retry:retrySave,act:doFarmAction,go:goFarm,canWork:canFarmWork,
    project:id=>{
      const p=farmStation(id);
      if(!p || (houseOutside() && distance(S.player,p)>3.3))return null;
      return toScreen(p.x,id==='fence'?.8:id==='sweep'?.15:.7,p.z);
    },
    worldPoint:(x,y)=>{
      const r=el.getBoundingClientRect();const ndc=new THREE.Vector2((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(ndc,displayedCamera());
      const hit=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.025),new THREE.Vector3());
      if(!hit)return null;const p=[hit.x-SWEEP_SITE.x,hit.z-SWEEP_SITE.z];return Math.abs(p[0])<1.4&&Math.abs(p[1])<1.1?p:null;
    },previewSweep:value=>{farmSweepPreview=value;},
    onClose: id => {
      if (id==='compost') showCompostCorner(false);
      if (id === 'soil') leaveGardenView();
      if (id && ['farmSweep','farmCompost'].includes(frameName)) {
        frameLock=null;
        applyZoneFrame(true);
      }
    },
  });
  const pxHeight = (o, h) => {
    if (!o) return 0;
    const a = toScreen(o.position.x, 0, o.position.z), b = toScreen(o.position.x, h, o.position.z);
    return +Math.hypot(a.x - b.x, a.y - b.y).toFixed(1);
  };
  let meshCount = 0, reportedMeshVersion = -1, reportedMeshTime = -Infinity;
  let reportedLayoutVersion = -1, blockedCells, currentLayoutHash;
  const countMeshes = () => { let n = 0; scene.traverse((o) => { if (o.isMesh || o.isLineSegments || o.isSprite) n++; }); return n; };
  function report() {
    const gp = gridOf(player);
    const pc = gp.cellOf(S.player.x, S.player.z);
    const cc = gridA.cellOf(S.cat.x, S.cat.z);
    const now = performance.now();
    if (reportedMeshVersion !== worldVersion || now - reportedMeshTime >= 1000) {
      meshCount = countMeshes();
      reportedMeshVersion = worldVersion;
      reportedMeshTime = now;
    }
    if (reportedLayoutVersion !== worldVersion) {
      blockedCells = gridA.blockedCount();
      currentLayoutHash = layoutHash(S.world);
      reportedLayoutVersion = worldVersion;
    }
    ctx.report({
      sceneId: `scene_${S.location}`,
      animalVisit: describeRabbit(),
      location: S.location,
      gender: S.gender,
      player: { x: +S.player.x.toFixed(3), z: +S.player.z.toFixed(3), cell: pc },
      cat: { x: +S.cat.x.toFixed(3), z: +S.cat.z.toFixed(3), cell: cc },
      playerPath: player.plan,
      playerPathLeft: player.path.length,
      playerGoal: player.goal ? { x: player.goal.x, z: player.goal.z, radius: player.goal.radius || 0 } : null,
      catPath: cat.plan,
      catPathLeft: cat.path.length,
      doors: (S.world.doors || []).map((x) => ({ id: x.id, wallId: x.wallId })),
      house: { version: S.world.house.version, rooms: S.world.house.rooms.map((r) => r.id), areaM2: S.world.house.rooms.reduce((n, r) => n + (r.rect[2] - r.rect[0]) * (r.rect[3] - r.rect[1]), 0) },
      zones: { player: zoneAt(S.world.house, S.player.x, S.player.z), cat: zoneAt(S.world.house, S.cat.x, S.cat.z) },
      brokenPoints: brokenPairs,
      furniture: S.world.furniture.map((f) => ({ id: f.id, x: f.x, z: f.z, rot: f.rot })),
      lights: [
        { id: 'sun', intensity: +sun.intensity.toFixed(2) },
        { id: 'lamp', on: S.lampOn, intensity: lampLight ? +lampLight.intensity.toFixed(2) : 0, ...(lampLight ? (() => { lampLight.getWorldPosition(v3); return { x: +v3.x.toFixed(3), y: +v3.y.toFixed(3), z: +v3.z.toFixed(3) }; })() : {}) },
      ],
      timeOfDay: S.timeOfDay,
      gameTime: +S.gameTime.toFixed(2),
      clock: fmtTime(S.gameTime),
      energy: +S.energy.toFixed(1),
      restRequired: restRequired(S.gameTime),
      lastRest: S.lastRest ? clone(S.lastRest) : null,
      inventory: { ...S.inventory },
      money: S.money,
      pot: {
        jobId: S.pot.jobId, recipeId: S.pot.recipeId, stage: S.pot.stage, owner: S.pot.owner, phase: S.pot.phase || 'idle',
        consumed: S.pot.consumed, delivered: S.pot.delivered,
        progressMin: +(S.pot.progressMin || 0).toFixed(2), blocked: !!S.pot.blocked,
        blockedReason: S.pot.blockedReason || null, actSeq: S.pot.actSeq || 0,
      },
      catWork: (() => { const w = catWorkState(); return { phase: w.phase, distM: w.distM ?? null, reason: w.reason || null }; })(),
      catWater: S.catWater ? { ...S.catWater } : null,
      catWaterStatus: !S.catWater ? 'idle' : cat.goal?.waterJob ? 'walking' : 'waiting',
      catWaterLast,
      save: {
        phase: saver.status?.phase || 'idle', ok: saver.status?.ok ?? null,
        version: (lastPersist || saver.last)?.saveVersion ?? 0,
        backend: (lastPersist || saver.last)?.backend ?? null,
        degraded: !!(lastPersist || saver.last)?.degraded,
        pendingRetry: !!saver.status?.pendingRetry, error: saver.status?.error || null,
        backends: saver.status?.backends || null,
      },
      cameraViewH: viewH,
      catAI: lastAttempt ? { ...lastAttempt, hasProposal: !!lastProposal } : { status: 'idle', hasProposal: false },
      poultryTrial: { state: poultryState, visible: S.location === 'yard',
        instances: [henFigure, eggFigure, chickFigure].filter(o => o?.visible).map(o => ({
          id: o.userData.liveId, assetId: o.userData.assetId, heightM: o.userData.heightM, x: o.position.x, z: o.position.z,
          cssHeightPx: pxHeight(o, o.userData.heightM),
        })), nest: { x: NEST.x, z: NEST.z }, life: clone(S.poultry), animation: poultry?.describeHen(HEN_ID)?.status === 'ready',
          gait: poultry?.describeHen(HEN_ID), chickWalk: poultry?.describeChick('yard_chick_display'), behaviour: true },
      saveVersion: (lastPersist || saver.last)?.saveVersion ?? 0,
      lastSavedAt: (lastPersist || saver.last)?.savedAt ?? null,
      commits: commitCount,
      buildMode, selected, panel: panelId, message: lastMessage,
      destination:guide.target ?? null,
      supper:{choice:S.supper.choice,box:S.supper.box,meals:S.supper.notes.length},
      walkHash, blockedCells, layoutHash: currentLayoutHash, sceneMeshCount: meshCount,
      worldVersion,
      frontWallOpacity: frontOpacity,
      roomBay: roomBayState(),
      buildParts: buildPartsState(),
      indoor: { light: indoorLight.describe(), props: insideWallProps.map(p => ({ name: p.group.name, visible: p.group.visible })),
        foregroundRackHidden: !!furnitureObjs.bowlrack?.userData.hiddenByCutaway },
      ruralComponents: { exterior: exteriorMode, roofVersion: ruralHouseState?.schema || null, supportCount: ruralHouseState?.supportPosts.length || 0, stove: furnitureObjs.stove?.userData.componentSpec?.version || null },
      camera: { projection: CAMERA.projection, pitchDeg: CAMERA.pitchDeg, yawDeg: CAMERA.yawDeg, viewHeightMeters: viewH },
      walkCycleTrial: { requested: walkTrialRequested, enabled: boyWalkReady(), frame: playerObj?.userData.frameIndex ?? null,
        anim: playerObj?.userData.anim ?? null, direction: boyWalkReady() ? playerObj?.userData.face : null,
        requestedDirection: boyWalkReady() ? requestedBoyFacing : null,
        availableDirections: boyWalkReady() ? [...boyFacings.keys()] : [],
        walkingDirections: boyWalkReady() ? [...boyFacings].filter(([, e]) => e.strideM).map(([key]) => key) : [],
        speedMpsTrial: boyWalkReady() ? walkSpeed() : null, distanceInCycle: playerObj?.userData.distanceInCycle ?? 0 },
      pxHeights: { kid: pxHeight(playerObj, playerObj?.userData.heightM || 0), cat: pxHeight(catObj, catObj?.userData.heightM || 0), viewport: [viewportWidth, viewportHeight] },
      art: Object.fromEntries(Object.entries(billboardTextures).map(([k, v]) => [k, v.src])),
      offline: offlineInfo,
      garden: { opened:[...S.garden.opened], plots: GARDEN_BEDS.map(bed => ({ ...bed, ...cropState(S.garden, bed.id, S.gameTime) })) },
      tools: {...S.tools,...gardenToolsScene.describe()},
      fishing: { spot: FISHING_SPOT, dueAt: S.fishing.dueAt, unattended: setLinePhase(S.fishing, S.gameTime), manual: cast ? (cast.remaining > 0 ? 'waiting' : 'bite') : 'idle' },
      dog: { id: DOG_ID, ...S.dog, pose: dogPose, ...(dogRoamEnabled ? { outing:dogOuting, call:dogLastBark, seen:dogScene.group.visible } : {}), targetSite: dogTarget?.site ?? null, sites: dogArea?.sites, reach: DOG_REACH,
        response: dogResponse(S.dog, S.gameTime), reachable: canTouchDogAt(), pathLeft: dogPath.length, scene: dogScene.describe(),
        ...(petVisual ? { petAction:petVisual.describe(), petApproaching:!!player.goal?.dogPetApproach } : {}) },
      market: { ...marketAt(S.gameTime), ...S.market, spot: MARKET.spot, quote: marketQuote, waitingUntil: marketWaitAt,
        stool: furnitureObjs[BENCH_ID]?.userData.repairStool?.group.userData.phase ?? null,
        scene: marketScene.describe() },
      audio: { state: sfx.state, groups: { ...S.settings.audio }, ...sfxStats },
    });
  }

  // ---------------- 音效 ----------------
  const sfxRaw = ctx.sfx;
  const musicLocation = createPhaseTwoMusicLocator({ roomAt });
  const footsteps = createFootstepTrack(sfxRaw.playFootstep);
  function updateSceneMusic(mode=ctx.mode) {
    music.update(musicLocation(S,mode));
  }
  function addRouteAudioToggles() {
    for (const [key, label] of [['music', '音乐'], ['ambient', '环境声'], ['action', '动作']]) {
      btns.append(button(`${label}：${S.settings.audio[key] ? '开' : '关'}`, () => {
        S.settings.audio[key] = !S.settings.audio[key];
        if (key === 'music') music.configure(S.settings.audio, true);
        if (key === 'ambient') ambient.configure(S.settings.audio, true);
        if (key === 'action') sfxRaw.setGroup(key, S.settings.audio[key]);
        commit('audio'); renderButtons();
      }));
    }
  }
  const music = ctx.music;
  function updateMusicNotice(text) {
    const status = btns.querySelector('[data-music-status]');
    if (status) status.textContent = text;
    // 出错时在已展开的音频区提供重试，不改动场景交互。
    if (audioOpen.v && /没载入|重试/.test(text)) renderButtons();
  }
  const ambient = ctx.ambient;
  function updateAmbientNotice(text) {
    const status = btns.querySelector('[data-ambient-status]');
    if (status) status.textContent = text;
  }
  const eaveChime=createEaveChime({
    ring:(level,manual)=>manual ? sfxRaw.playEaveBell(level) : ambient.playEaveBell(level),
    silence:()=>{ambient.stopEaveBell();sfxRaw.stopEaveBell();},
  });
  const sfxStats = { played: 0, dropped: 0 };
  const sfx = {
    play(name, options) { const ok = sfxRaw.play(name, 'action', options); if (ok) { sfxStats.played++; music.duck(); ambient.duck(); } else sfxStats.dropped++; return ok; },
    setGroup: (k, v) => sfxRaw.setGroup(k, v),
    get state() { return sfxRaw.state; },
  };

  // ---------------- 每帧 ----------------
  let frontOpacity = 1;
  let reportT = 0;
  let zoneT = 0;
  let autoSaveT = 0;
  let calibT = 0, lastStoveCatPhase = '';
  const occluders = () => wallMeshes.filter((w) => w.front).map((w) => w.mesh);
  const fadeV = new THREE.Vector3();
  // 剖切规则（只改显示，不改数据/碰撞）：
  //  - 房间/檐廊机位：取景中心朝相机一侧的墙截到 CUT_NEAR 高（不透明），门楣、梁、檐、门扇隐藏；门框、窗保留作参照
  //  - 建造总览：所有墙截到 CUT_OVERVIEW 高，梁、檐、门楣隐藏，看清全屋分隔
  //  - 院子跟随：完整显示建筑；进入檐廊或房间后再处理遮挡
  const CUT_NEAR = 0.3, CUT_OVERVIEW = 0.9;
  const ROOM_FRAMES = ['hall', 'kitchen', 'bedroom', 'storage', 'repair', 'veranda', 'dog'];
  const INDOOR_FRAMES = ['hall', 'kitchen', 'bedroom', 'storage', 'repair'];
  const INDOOR_ACTIONS = new Set(['stove', 'bed', 'workbench', 'lamp', 'table', FRIDGE_ID]);
  function houseOutside() {
    // 院中保留屋顶和马头墙；人物实际走到檐廊或房间后才剖开。
    // 布置模式需要查看屋内，继续沿用原来的建造剖切。
    return S.location === 'yard' && !buildMode && !zoneAt(S.world.house, S.player.x, S.player.z);
  }
  function nightOutside() {
    return started && S.location === 'yard' && S.timeOfDay === 'night' && !buildMode
      && !roomAt(S.world.house, S.player.x, S.player.z);
  }
  const indoorView = () => started && S.location === 'yard' && !exteriorMode && !houseOutside()
    && camMode === 'preset' && INDOOR_FRAMES.includes(frameName);
  const rackBounds = new THREE.Box3(), sightStart = new THREE.Vector3(), sightDirection = new THREE.Vector3(), sightHit = new THREE.Vector3();
  const sightLine = new THREE.Ray(sightStart, sightDirection);
  let testedRack = null;
  function showBedroomCharacter() {
    const rack = furnitureObjs.bowlrack;
    if (!rack) return;
    let occluded = false;
    if (indoorView() && frameName === 'bedroom' && !buildMode && zoneOf(S.player.x,S.player.z) === 'bedroom') {
      // 只有前一间房的碗架确实遮住头/肩时，才随近侧剖切隐藏。
      if (testedRack !== rack) {
        rack.updateWorldMatrix(true,true);
        rackBounds.setFromObject(rack.getObjectByName('kitchen-interior:bowlrack') ?? rack);
        testedRack = rack;
      }
      sightStart.set(S.player.x, .92, S.player.z);
      if (cam.isOrthographicCamera) sightDirection.copy(viewDir).negate();
      else sightDirection.copy(cam.position).sub(sightStart).normalize();
      occluded = !!sightLine.intersectBox(rackBounds, sightHit);
    }
    rack.userData.hiddenByCutaway = occluded;
    rack.visible = !occluded;
  }
  let cutState = '';
  function applyCut(entry, cutH) {
    const m = entry.mesh;
    const baseH = m.userData.baseH || 1, baseY = m.userData.baseY ?? m.position.y;
    if (cutH === null) { m.visible = true; m.scale.y = 1; m.position.y = baseY; return; }
    if (cutH === 0) { m.visible = false; return; }
    const bottom = baseY - baseH / 2;
    if (bottom >= cutH - 1e-3) { m.visible = false; return; }
    const h = Math.min(baseH, cutH - bottom);
    m.visible = true;
    m.scale.y = h / baseH;
    m.position.y = bottom + h / 2;
  }
  function setOpacity(entry, op) {
    const mt = entry.mesh.material;
    if (!mt) return;
    mt.opacity = op;
    mt.transparent = op < 0.999;
    mt.depthWrite = op > 0.98;
    for (const child of entry.mesh.children) if (child.userData.trialId === TRIAL_WALL.id || child.userData.interiorWallFace) {
      child.material.opacity = op; child.material.transparent = op < 0.999; child.material.depthWrite = op > 0.98;
    }
  }
  function updateFade(dt) {
    const closedHouse = exteriorMode || houseOutside();
    if (ruralHouse) {
      ruralHouse.setViewMode(closedHouse ? 'exterior' : 'cutaway');
      ruralHouse.setExteriorLight(S.timeOfDay);
    }
    if (closedHouse) {
      if (cutState !== 'exterior:' + worldVersion) {
        cutState = 'exterior:' + worldVersion;
        for (const w of wallMeshes) { applyCut(w, null); setOpacity(w, 1); w.op = 1; }
      }
      frontOpacity = 1;
      return;
    }
    const roomFrame = camMode === 'preset' && ROOM_FRAMES.includes(frameName);
    const overview = camMode === 'preset' && (frameName === 'overview' || frameName === 'bay');
    let faded = 0;
    if (roomFrame || overview) {
      const curtain=curtainInView();
      const key = `${frameName}:${worldVersion}:${frameName==='bay' ? selectedPartSlot : ''}:${curtain??''}`;
      if (cutState !== key) {
        cutState = key;
        const t = framePreset(frameName).target;
        for (const w of wallMeshes) {
          setOpacity(w, 1);
          let cut = null;
          // 只露窗帘、框和窗台；近侧蓝玻璃原从屋外看，会把布完全挡住。
          if (curtain && w.curtainId===curtain) cut = w.front && w.kind==='pane' ? 0 : null;
          else if (frameName === 'bay' && w.mesh.userData.fittingSlot === selectedPartSlot) cut = null;
          else if (overview) {
            if (['lintel', 'beam', 'eave', 'leaf'].includes(w.kind)) cut = 0;
            else if (['wall', 'sill', 'post', 'pillar'].includes(w.kind)) cut = CUT_OVERVIEW;
            else if (['pane', 'window-frame'].includes(w.kind)) cut = 0;
          } else {
            w.mesh.getWorldPosition(fadeV);
            const rel = (fadeV.x - t[0]) * camFwdH.x + (fadeV.z - t[1]) * camFwdH.z;
            const near = rel < -0.05;
            if (near && ['pane', 'window-frame'].includes(w.kind)) cut = 0;
            else if (w.kind === 'beam') cut = 0;                                    // 梁会横在操作区前方，房间机位一律隐藏
            else if (near && ['lintel', 'eave', 'leaf'].includes(w.kind)) cut = 0;
            else if (near && ['wall', 'sill', 'post', 'pillar'].includes(w.kind)) cut = CUT_NEAR;
          }
          if (cut !== null) faded++;
          applyCut(w, cut);
        }
        frontOpacity = faded;
      }
      return;
    }
    if (cutState) { cutState = ''; for (const w of wallMeshes) applyCut(w, null); }
    // 院子跟随：主角被前墙挡住或在屋里时，朝相机的墙淡出
    const inside = !!roomAt(S.world.house, S.player.x, S.player.z);
    let occluded = false;
    if (S.location === 'yard' && !inside) {
      const from = new THREE.Vector3(S.player.x, 0.6, S.player.z);
      raycaster.set(from, viewDir.clone().negate());
      raycaster.far = 30;
      occluded = raycaster.intersectObjects(occluders(), false).length > 0;
      raycaster.far = Infinity;
    }
    const want = inside || occluded ? 0.18 : 1;
    for (const w of wallMeshes) {
      const target = w.front ? want : 1;
      w.op = w.op === undefined ? 1 : w.op + (target - w.op) * Math.min(1, dt * 8);
      if (Math.abs(w.op - target) < 0.01) w.op = target;
      if (w.op < 1) faded++;
      setOpacity(w, w.op);
    }
    frontOpacity = faded;
  }

  const homeTagsCovered = () => worldMap.isOpen() || inventoryView.isOpen();
  const homeLabelPoint = new THREE.Vector3();
  function updateLabelVisibility() {
    // 房间尺寸标签只在总览里出现：近景里它们会互相压住，挡视线
    const outside = houseOutside();
    const showRoom = S.location === 'yard' && !outside && !interiorClean && camMode === 'preset' && frameName === 'overview';
    roomLabels.visible = showRoom;
    const nightMarkers = S.timeOfDay === 'night';
    root.classList.toggle('bs-yard-night', outside && nightMarkers);
    if (S.location === 'yard') {
      const foot = toScreen(S.player.x,0,S.player.z);
      const head = toScreen(S.player.x,1.28,S.player.z);
      const pixels = viewportHeight/viewH;
      const localCreek = distance(S.player, signA.position)<3.1;
      for (const sign of yardSigns) {
        const pt = toScreen(sign.position.x,1.18*sign.scale.y,sign.position.z);
        const clear = Math.abs(pt.x-foot.x)>pixels*(.78*sign.scale.x+.32)
          || pt.y<head.y-pixels*.3 || pt.y>foot.y+pixels*.3;
        const nearby = sign===signA ? localCreek
          : sign===fieldGateSign ? distance(S.player, sign.position)<2.1
          : !(localCreek && sign.userData.pickId==='home-road:stream');
        sign.visible = outside && !panelId && !farmUI?.isOpen() && clear && nearby;
        sign.userData.face.material.color.setHex(nightMarkers ? 0xbeb4ac : 0xffffff);
      }
    }
    if (S.location==='stream'||S.location==='market') {
      const creek = S.location==='stream';
      const sign = creek ? signB : marketSign;
      const caption = creek ? signBCaption : marketSignCaption;
      const at = toScreen(sign.position.x,1.85,sign.position.z);
      const child = toScreen(S.player.x,.75,S.player.z);
      caption.visible = panelId !== (creek ? FISHING_SPOT.id : MARKET.spot.id)
        && (Math.abs(at.x-child.x)>80 || Math.abs(at.y-child.y)>viewportHeight/viewH+.5);
      for (const part of sign.children) if (part.isLineSegments) part.visible = S.settings.calib || buildMode;
    }
    const quietRoom = indoorView() && !buildMode && !S.settings.calib;
    const editingBay = panelId === BAY_PANEL;
    const actualRoom = roomAt(S.world.house, S.player.x, S.player.z);
    const night = S.timeOfDay === 'night';
    const canShowHomeTags = started && S.location === 'yard' && ctx.mode === 'playing' && !buildMode && !exteriorMode
      && !interiorClean && !S.settings.calib && !panelId && !homeTagsCovered();
    const labelRoom = indoorView() ? frameName === 'repair' ? 'storage' : frameName : null;
    if (!canShowHomeTags) homeTouch.close();
    for (const id of homeTouch.labels.keys()) {
      if (id === DRYING_RACK_ID) {
        const item = homeActions.get(id);
        const allowed = canShowHomeTags && frameName === 'veranda' && item?.room === 'veranda'
          && zoneOf(S.player.x,S.player.z) === 'veranda' && homeAvailable(item);
        const at = item?.group.position;
        homeTouch.placeLabel(id,allowed && toScreen(at.x,at.y+.96,at.z),night,viewportWidth,viewportHeight);
        continue;
      }
      const obj = furnitureObjs[id];
      const allowed = canShowHomeTags && actualRoom && labelRoom === actualRoom && obj && !obj.userData.hiddenByCutaway
        && roomAt(S.world.house, obj.position.x, obj.position.z) === actualRoom && !outside;
      const anchor = allowed && obj.userData.caption?.getWorldPosition(homeLabelPoint);
      homeTouch.placeLabel(id, anchor && toScreen(anchor.x, anchor.y, anchor.z), night, viewportWidth, viewportHeight);
    }
    showBedroomCharacter();
    for (const mesh of indoorFloors) mesh.visible = !outside;
    if (outside && furnitureObjs[panelId]?.userData.enclosed) closePanel();
    for (const [id, object] of Object.entries(furnitureObjs)) {
      const concealed = outside && object.userData.enclosed;
      object.visible = !concealed && !object.userData.hiddenByCutaway;
      if (object.userData.outline) object.userData.outline.visible = !interiorClean && !editingBay
        && (S.settings.calib || buildMode);
      const { caption } = object.userData;
      if (caption) caption.visible = !outside && !(petStance && panelId === DOG_ID && (id === 'dogbed' || id === 'fan'))
        && !homeTouch.labels.has(id) && !night && !concealed && !interiorClean && !editingBay && !(id === BENCH_ID && panelId === BENCH_ID)
        && (!quietRoom || INDOOR_ACTIONS.has(id)) && !(quietRoom && panelId === id);
    }
    const lamp = furnitureObjs.lamp;
    const lampRoom = lamp?.userData.enclosed && S.lampOn ? roomAt(S.world.house, lamp.position.x, lamp.position.z) : null;
    yardLight.windows(outerPanes, outside || exteriorMode, lampRoom, ruralHouse?.entrancePosition);
    const room = indoorView() ? (frameName === 'repair' ? 'storage' : frameName) : null;
    indoorLight.update(room, S.timeOfDay, S.lampOn);
    const shownCurtain=curtainInView();
    for (const { group, anchor, front, bulb, curtainId, roomOnly } of insideWallProps) {
      // 跟随剖切结果；操作中的帘布只借用原窗口短暂显示。
      group.visible = !outside && !exteriorMode && !buildMode && !showRoom
        && (!roomOnly || (quietRoom && room === roomOnly))
        && ((curtainId && shownCurtain===curtainId) || (anchor.visible && anchor.scale.y >= .99
          && (camMode === 'preset' || !front || anchor.material.opacity > .87)));
      if (bulb) bulb.material.emissiveIntensity = room === 'kitchen' && S.timeOfDay !== 'day' ? .95 : 0;
    }
    calibGroup.visible = !outside && S.settings.calib && S.location === 'yard';
    if (calibRooms) calibRooms.visible = camMode === 'preset' && frameName === 'overview';
    const showDoors = !outside && (S.settings.calib || (buildMode && !editingBay));
    for (const dl of doorLabels) dl.visible = showDoors;
  }

  function syncObjects(raw) {
    if (television.active && !canWatchTelevision()) closeTelevision();
    tvButton.hidden = true;
    tvButton.classList.remove('bs-tv-launch-edge');
    if (televisionReachable() && !television.active && !panelId) {
      const pos = toScreen(hallTV.position.x, hallTV.position.y + .79, hallTV.position.z - .20);
      if (pos.x >= 48 && pos.x < viewportWidth - 48 && pos.y > 70 && pos.y < viewportHeight - 74) {
        tvButton.style.left = pos.x + 'px'; tvButton.style.top = pos.y + 'px'; tvButton.hidden = false;
      } else if (pos.x >= 48 && pos.x < viewportWidth - 48 && pos.y >= 0 && pos.y <= 70) {
        // 窄横屏机位里电视偏上，把入口放在它旁边，留开实际屏幕供点按。
        const x = pos.x + 72 < viewportWidth - 48 ? pos.x + 72 : pos.x - 72;
        tvButton.style.left = x + 'px'; tvButton.style.top = '104px'; tvButton.hidden = false;
      } else {
        tvButton.classList.add('bs-tv-launch-edge');
        tvButton.style.left = ''; tvButton.style.top = ''; tvButton.hidden = false;
      }
    }
    const bikeCue = started && ctx.mode==='playing' && !buildMode && !exteriorMode && !panelId
      && !gallerySitting && !worldMap.isOpen() && !inventoryView.isOpen() && !bikeBusy()
      && bikeHere() && bikeMap(S.location)
      && (S.location!=='yard' || !roomAt(S.world.house,S.player.x,S.player.z));
    const bikeAnchor = bikeCue ? toScreen(S.bike.x,1.12,S.bike.z) : null;
    const dockHeight = observedDockHeight ?? btns.offsetHeight;
    bikeButton.hidden = !bikeAnchor || bikeAnchor.x<60 || bikeAnchor.x>viewportWidth-60
      || bikeAnchor.y<106 || bikeAnchor.y>viewportHeight-dockHeight-24;
    if (!bikeButton.hidden) {
      bikeButton.style.left=bikeAnchor.x+'px'; bikeButton.style.top=bikeAnchor.y+'px';
      const cueLabel = player.goal?.bikeMount ? '取消上车' : '上车';
      if (bikeButton.textContent!==cueLabel) bikeButton.textContent=cueLabel;
    }
    const outsideAtNight = nightOutside();
    const effectDt = document.hidden || ctx.mode !== 'playing' ? 0 : raw;
    const eaveOut=started && S.location==='yard' && !buildMode && !exteriorMode
      && !roomAt(S.world.house,S.player.x,S.player.z);
    eaveChime.update({dt:effectDt,show:eaveOut,active:!!effectDt&&eaveOut,
      reduced:lessMotion.matches,night:S.timeOfDay==='night',x:S.player.x,z:S.player.z,
      ambient:S.settings.audio.ambient,action:S.settings.audio.action});
    if(householdEnabled) {
      for(const item of homeActions.values()) {
        if (item.id === RICE_JAR_ID) item.play.setRiceStock?.(S.inventory.rice);
        if(item.id==='sink' && (!canUseHome(item) || S.location!=='yard' || buildMode || exteriorMode)) item.play.reset?.();
        else if(S.location==='yard' && !buildMode && !exteriorMode && item.group.visible)
          item.play.update?.(effectDt,lessMotion.matches);
      }
    }
    if (panelId === RICE_JAR_ID) syncRiceJarStock();
    fireflies.update({ visible: outsideAtNight, dt: effectDt, reducedMotion: lessMotion.matches, pixelRatio: renderer.getPixelRatio() });
    yardBirds.update({ visible: started && S.location === 'yard' && S.timeOfDay === 'day' && !buildMode
      && !roomAt(S.world.house, S.player.x, S.player.z), dt: effectDt, reducedMotion: lessMotion.matches });
    rabbitScene.update({ visible: !!rabbitRun && playerOutsideForRabbit() && !buildMode && !exteriorMode,
      ...(rabbitRun?.position || {}), yaw:rabbitRun?.yaw||0, ...(rabbitRun?.pose || {}),
      response:rabbitRun?.phase==='responding'?rabbitRun.phaseTime/RESPONSE_SECONDS:0,
      turning:rabbitRun?.phase==='turning',reduceMotion:lessMotion.matches });
    const rabbitAnchor=toScreen(rabbitPosition().x,.88,rabbitPosition().z);
    rabbitButton.hidden=!(started&&rabbitRun?.phase==='watching'&&!buildMode&&!exteriorMode&&playerOutsideForRabbit()
      && rabbitAnchor.x>30&&rabbitAnchor.x<viewportWidth-30&&rabbitAnchor.y>65&&rabbitAnchor.y<viewportHeight-70);
    if(!rabbitButton.hidden){rabbitButton.style.left=rabbitAnchor.x+'px';rabbitButton.style.top=rabbitAnchor.y+'px';}

    if (S.location === 'stream') fishingScene.update(document.hidden ? 0 : raw,
      cast ? (cast.remaining > 0 ? 'waiting' : 'bite') : 'idle', setLinePhase(S.fishing, S.gameTime),
      { night: S.timeOfDay === 'night' });
    if (S.location === 'market') {
      marketScene.update(marketAt(S.gameTime).open, document.hidden ? 0 : raw);
      if(shopScene) shopScene.update(shopHours(S.gameTime).open);
    }
    let dogAnchor = null;
    const dogInThisScene = dogOuting
      ? dogOuting.loc===S.location && (S.location!=='backroads'||dogOuting.area===S.backroad) : S.location==='yard';
    // 扫地特写不让路过的小狗遮住落叶。院里的行走和停留照常计算。
    dogScene.group.visible = dogInThisScene && frameName !== 'farmSweep';
    dogScene.pickTarget.visible = !dogOuting;
    if (dogInThisScene) {
      const dog = dogOuting ?? S.dog, bed = dogOuting ? null : dogArea?.bed, rest = dogResponse(S.dog, S.gameTime);
      const pitch = S.gameTime - dogBarkImageAt;
      const barks = pitch>=0&&pitch<.34 ? Math.max(0,Math.sin(pitch/.153*Math.PI)**2) : 0;
      let y = dogOuting?.y ?? (zoneOf(dog.x, dog.z) === 'veranda' ? .012 : 0);
      if (bed) {
        const box = footprint(bed);
        const inside = Math.min(dog.x - box.x0, box.x1 - dog.x, dog.z - box.z0, box.z1 - dog.z);
        y += .10 * THREE.MathUtils.clamp(inside / .18, 0, 1);
      }
      const x = S.player.x - dog.x, z = S.player.z - dog.z;
      const look = Math.atan2(x, z) - dog.yaw;
      dogScene.update({ x: dog.x, y, z: dog.z, yaw: dog.yaw, pose: dogPose, responseProgress: rest.progress,
        lookYaw: rest.alert ? Math.atan2(Math.sin(look), Math.cos(look)) : 0,
        walkDistance: dogOuting?.distance ?? dogTravel, bark:barks, reduceMotion: lessMotion.matches, dt: document.hidden ? 0 : raw,
        petLift: petRun?.touched ? (lessMotion.matches ? 1 : THREE.MathUtils.smoothstep(petRun.t,PET_CONTACT,PET_CONTACT+.29)) : null,
        cameraYaw: Math.atan2(cam.position.x - dog.x, cam.position.z - dog.z), tint: TOD[S.timeOfDay].tint });
      const anchor = toScreen(dog.x, y + .6, dog.z);
      const badgeX = anchor.x - 27;
      const show = !dogOuting && started && !buildMode && !exteriorMode && !panelId && !player.goal?.dog
        && (frameName === 'yard' || frameName === 'veranda') && !roomAt(S.world.house, S.player.x, S.player.z)
        && badgeX >= 48 && badgeX <= viewportWidth - 45 && anchor.y > 58 && anchor.y < viewportHeight - 85;
      dogButton.hidden = !show;
      if (show) dogAnchor = anchor;
    } else dogButton.hidden = true;
    gardenToolsScene.update(S.tools);
    yardLandscape.userData.setGardenView(S.location==='yard'&&!exteriorMode&&frameName==='backGarden');
    for (const bed of GARDEN_BEDS) gardenScene.update(bed.id, cropState(S.garden, bed.id, S.gameTime));
    const flock = S.poultry;
    const feedPose = henFeedRemaining > 0 ? henPeckPose(HEN_FEED_DISPLAY_SECONDS - henFeedRemaining) : null;
    if (henFigure) {
      henFigure.position.set(flock.hen.x, 0, flock.hen.z);
      const motion = { ...henMotion, dt: document.hidden ? 0 : raw, active: started && ctx.mode === 'playing' && S.location === 'yard' };
      motion.sleeping=henNight.phase==='sleeping';
      motion.attention=henAttention.phase==='watching'&&henNight.phase==='day'?henAttention.target:null;
      motion.reduceMotion=lessMotion.matches;
      motion.active=motion.active && !buildMode;
      if (henPeckTrial) {
        motion.active = motion.active && !buildMode;
        if (feedPose) {
          motion.feedPose = feedPose;
          const [dx,dz] = FEED_GRAIN_OFFSETS[motion.feedPose.index * 2];
          motion.feedTarget = { x: FEED_SPOT.x + dx, y: .018, z: FEED_SPOT.z + dz };
        }
      }
      poultry?.updateHen(HEN_ID, motion, cam);
    }
    syncHenEaveCue();
    if (eggFigure) {
      eggFigure.visible = !!flock.egg;
      eggFigure.userData.liveId = flock.egg?.id;
    }
    if (chickFigure) {
      chickFigure.visible = !!flock.chick;
      chickFigure.userData.liveId = flock.chick?.id;
      poultry?.updateChick('yard_chick_display', { chickId: flock.chick?.id, dt: chickStepDt,
        active: started && ctx.mode === 'playing' && S.location === 'yard' && !buildMode && !exteriorMode
          && (!henNight.night || !['sleeping','returning','settling'].includes(henNight.phase)),
        walkable: poultryPoint, nest: NEST }, cam);
    }
    if (raw > 0) {
      const henHere = flock.hen, chickHere = chickFigure?.position;
      const closeAndInYard = p => p && inPoultryYard(S.world, p.x, p.z)
        && Math.hypot(S.player.x - p.x, S.player.z - p.z) <= 5;
      poultryVoice.update(raw, { audience: eaveAudience() && inPoultryYard(S.world, S.player.x, S.player.z),
        hen: henFigure?.visible && closeAndInYard(henHere), chick: flock.chick && chickFigure?.visible && closeAndInYard(chickHere),
        quiet: !!henEaveRun || flock.feedPending || henFeedQuiet > 0 || henFeedRemaining > 0 || henAttention.remaining > 0,
        play: name => sfxRaw.play(name, 'action') });
    }
    grain.visible = flock.feedPending || henFeedRemaining > 0;
    if (henPeckTrial && grain.visible) {
      const eaten = (feedPose?.contacts || 0) * 2;
      grain.children.forEach((seed, i) => { seed.visible = i >= eaten; });
    }
    if (S.location === 'yard') poultry?.faceCamera(cam, TOD[S.timeOfDay].tint);
    const pNest = toScreen(NEST.x, .64, NEST.z);
    const pHen = toScreen(flock.hen.x, .3, flock.hen.z);
    // 鸡走到窝后时，提示偏向空处，避免文字盖住鸡身。
    const henNearLabel = Math.abs(pHen.x - pNest.x) < 76 && Math.abs(pHen.y - (pNest.y - 23)) < 53;
    const nestLabelX = pNest.x + (henNearLabel ? (pHen.x <= pNest.x ? 58 : -58) : 0);
    const showNest = started && S.location === 'yard' && !buildMode && !exteriorMode && !panelId
      && !zoneOf(S.player.x, S.player.z) && nestLabelX >= 54 && nestLabelX <= viewportWidth - 54
      && pNest.y > 60 && pNest.y < viewportHeight - 66;
    nestButton.hidden = !showNest;
    if (showNest) {
      const label = flock.egg?.hatchAt != null ? '鸡窝 · 在孵蛋'
        : flock.egg ? '鸡窝 · 有蛋' : flock.chick ? '鸡窝 · 有小鸡' : '鸡窝';
      if (nestButton.textContent !== label) setButtonLabel(nestButton,label);
    }
    const guide = GARDEN_BEDS[0];
    const gardenAt = toScreen(guide.x, .6, guide.z - .55);
    const showGarden = started && S.location === 'yard' && !buildMode && !exteriorMode && !panelId
      && frameName === 'yard' && !zoneOf(S.player.x, S.player.z) && gardenAt.x >= 41
      && gardenAt.x <= viewportWidth - 62 && gardenAt.y >= 65 && gardenAt.y < viewportHeight - 68;
    gardenButton.hidden = !showGarden;
    if (S.location === 'yard' && started && !farmUI?.isOpen() && !panelId) {
      const foot = toScreen(S.player.x,0,S.player.z);
      const head = toScreen(S.player.x,1.26,S.player.z);
      const actor = {x:foot.x,y:(head.y+foot.y)/2,w:Math.max(28,(foot.y-head.y)*.72),h:foot.y-head.y};
      const hints = [
        {button:nestButton, near:!!flock.egg || !!flock.chick || distance(S.player,NEST)<2.5, x:flock.egg || flock.chick ? pNest.x : nestLabelX, y:pNest.y-7},
        {button:gardenButton, near:distance(S.player,guide)<2.7, ...gardenAt},
      ];
      if (dogAnchor) hints.push({button:dogButton, near:distance(S.player,S.dog)<2.1, ...dogAnchor});
      if (!bikeButton.hidden) {
        bikeButton.hidden = !player.goal?.bikeMount && distance(S.player,S.bike)>1.6;
        hints.push({button:bikeButton,near:true,...bikeAnchor});
      }
      placeYardHints(hints, actor, viewportWidth, viewportHeight, viewportHeight-dockHeight-12);
    }
    const showingBikeRider = syncBike();
    const idleArtActive = started && !buildMode && !bikeBusy() && ctx.mode === 'playing';
    if (playerObj) {
      const replacedAtSluice=S.location==='field'&&panelId===FIELD_SLUICE.id&&sluiceHelpScene.childIllustrated;
      // 上下车过渡沿用骑行模型；完成下车才恢复步行人物和脚影。
      playerObj.visible = !showingBikeRider && !ridgeLooking && !gallerySitting && !helpingSluice && !replacedAtSluice;
      const mountainY=playerGroundY();
      playerObj.position.set(S.player.x, mountainY, S.player.z);
      const sp = playerObj.userData.sprite;
      const inField=S.location==='field';
      // 角色保留 1.2 米原高，场景之间的大小只由相机产生。
      sp.scale.y = 1;
      const farmTilt=(frameName==='farmSweep'||frameName==='farmCompost')?-Math.atan2(cam.position.y,Math.hypot(cam.position.x-S.player.x,cam.position.z-S.player.z)):0;
      sp.rotation.order='YXZ';sp.rotation.x=farmTilt;
      sp.rotation.y = inField ? Math.atan2(-fieldFacing.x,-fieldFacing.z)
        : Math.atan2(cam.position.x - S.player.x, cam.position.z - S.player.z);
      const onSlope = S.location === 'mountain';
      if (playerObj.userData.internal) positionContactBillboard(playerObj, S.player.x, S.player.z, sp.rotation.y, onSlope);
      const portrait = playerObj.userData.idleArtTrial?.model;
      if (S.gender === 'girl' && portrait && girlVideoPrepared && !girlVideoRig
          && (!girlLocalRig || girlLocalRig.status().phase === 'idle')) {
        girlLocalRig?.dispose();
        girlLocalRig = null;
        girlVideoRig = makeGirlWalkVideo(portrait, girlVideoPrepared);
      }
      const girlMotion = girlVideoRig || girlLocalRig;
      const route = inField || S.location === 'backroads';
      const motionRay = route ? fieldViewDir : viewDir;
      const floorAt = route || onSlope ? (x,z) => playerGroundY(x,z) - mountainY : trialFloorY;
      let walking;
      if (portrait) {
        const { x, z } = S.player;
        const cameraRight = route ? fieldRight : camRightH;
        const previous = girlFacingPosition;
        if (previous?.location === S.location && idleArtActive) {
          const dx = x - previous.x, dz = z - previous.z;
          const distance = Math.hypot(dx, dz);
          const sideways = dx * cameraRight.x + dz * cameraRight.z;
          // 转弯看相对镜头的方向。近乎直来直去时沿用上一次朝向，避免左右抖动。
          if (distance > .001 && Math.abs(sideways) > distance * .18) girlFacingLeft = sideways < 0;
        }
        girlFacingPosition = { x, z, location:S.location };
        portrait.userData.sprite.scale.x = girlFacingLeft ? -1 : 1;
        walking = girlMotion?.update({ x, z, yaw:sp.rotation.y, ray:motionRay,
          floor:floorAt(x,z), floorAt, dt:raw, location:S.location, mirrored:girlFacingLeft,
          active:idleArtActive && playerObj.visible, reduced:lessMotion.matches });
      }
      const idle = updateIdleArtTrial(playerObj, raw, S.player.x, S.player.z, S.location, !ridgeLooking,
        player.path.length > 0 || (inField && (fieldGoal!==null||branchGoal!==null)), S.gender === 'girl' && Boolean(portrait));
      if (idle){
        idle.userData.sprite.rotation.order='YXZ';
        idle.userData.sprite.rotation.x=farmTilt;
        positionContactBillboard(idle, S.player.x, S.player.z, sp.rotation.y, onSlope);
      }
      if (walking && idle) girlMotion.placeShadows(S.player.x, S.player.z, floorAt, motionRay);
      if (petRun && petStillPossible() && S.gender === 'boy') {
        const crown = dogScene.crown();
        if (petVisual.draw(petRun.t, {player:S.player, floor:trialFloorY(S.player.x,S.player.z),
          yaw:sp.rotation.y, camera:cam, crown, tint:TOD[S.timeOfDay].tint, reduced:lessMotion.matches})) {
          if (petHiddenSprite && petHiddenSprite !== sp) petHiddenSprite.visible = true;
          petHiddenSprite = sp;
          sp.visible = false;
          if (!petRun.touched && petRun.t >= PET_CONTACT) {
            const hand = new THREE.Vector3().fromArray(petVisual.describe().hand);
            const palm = toScreen(hand.x,hand.y,hand.z), point = toScreen(crown.x,crown.y,crown.z);
            const pixelGap = Math.hypot(palm.x-point.x,palm.y-point.y);
            // 透视下以同屏的掌缘和头顶对齐为接触条件。臂展过大时直接取消。
            if (pixelGap < 2 && petVisual.describe().armSpanM < .41 && respondToTouch()) {
              petRun.touched = true;
              refreshPanel();
            } else {
              closePanel();
              message("够不着，再走近一点。", 'info');
            }
          }
        } else closePanel();
      } else if (petHiddenSprite) showStandingBoy();
    }
    if (catObj) {
      const insideCat = roomAt(S.world.house, S.cat.x, S.cat.z);
      const visibleCat = S.location === 'yard' && !(houseOutside() && insideCat);
      catObj.visible = visibleCat && !catMotionRig;
      catMotionRig?.update({visible:visibleCat && !exteriorMode, ...S.cat,
        y:visibleCat ? trialFloorY(S.cat.x,S.cat.z) : 0, ...catStep,
        dt:document.hidden || ctx.mode !== 'playing' ? 0 : raw,
        reducedMotion:lessMotion.matches, tint:TOD[S.timeOfDay].tint,duty:buildMode?null:catDuty});
      catObj.position.set(S.cat.x, 0, S.cat.z);
      catObj.userData.sprite.rotation.y = Math.atan2(cam.position.x - S.cat.x, cam.position.z - S.cat.z);
      const idle = updateIdleArtTrial(catObj, raw, S.cat.x, S.cat.z, S.location, idleArtActive, cat.path.length > 0);
      if (idle) positionContactBillboard(idle, S.cat.x, S.cat.z, catObj.userData.sprite.rotation.y);
    }
    yardLight.follow(playerObj, playerObj?.visible && !petRun && !farmUI?.isOpen(), TOD[S.timeOfDay].tint);
    const routineTable = diningTable();
    const routineStove = stove();
    const plate = S.catRoutine.table;
    const displayedFood = S.mealStorage.table.at(-1)?.output ?? plate?.output;
    const stoveTarget = routineStove && (plateHeating() || (potOccupied() && S.pot.stage >= 2))
      ? catLocalPoint(routineStove,0,0,routineStove.h-.028) : null;
    furnitureObjs[FRIDGE_ID]?.userData.fridge?.update(panelId===FRIDGE_ID,S.mealStorage.cold.length,raw,lessMotion.matches);
    catRoutineProps.updateWorld({
      visible:started && S.location==='yard' && !buildMode && !exteriorMode,
      insideVisible:!houseOutside(),
      sweep:catLitterSpot,litterGone:S.catRoutine.chores.sweep==='done',
      table:routineTable && catTablePoint(routineTable),
      placeSet:S.catRoutine.chores.setTable==='done',
      dishName:displayedFood && mealStock(displayedFood)>0 ? displayedFood : null,
      cooking:stoveTarget ? {...stoveTarget,name:plateHeating() ? S.mealStorage.held.meal.output : cookedItemKey(S.pot)}
        : catDuty?.kind==='cook' && routineStove ? {...catDuty.target,name:cookedItemKey(S.pot)} : null,
      bed:catDuty?.kind==='sleep' ? {x:S.cat.x,y:.014,z:S.cat.z,outdoor:zoneOf(S.cat.x,S.cat.z)==='veranda'} : null,
    });
    syncCatMealCard();
    if (kidRuler && playerObj) kidRuler.position.set(S.player.x - 0.45 * camRightH.x, playerObj.position.y, S.player.z - 0.45 * camRightH.z);
    if (catRuler && catObj) catRuler.position.set(S.cat.x - 0.45 * camRightH.x, 0, S.cat.z - 0.45 * camRightH.z);
    if (buildMode && selected && furnitureObjs[selected]) {
      selRing.visible = true;
      selRing.position.set(furnitureObjs[selected].position.x, 0.04, furnitureObjs[selected].position.z);
    } else if (buildMode && selected && doorProxies[selected]) {
      selRing.visible = true;
      selRing.position.set(doorProxies[selected].position.x, 0.04, doorProxies[selected].position.z);
    } else selRing.visible = false;
    if (marker.visible) marker.material.opacity = 0.35 + 0.25 * Math.sin(performance.now() / 200);
  }

  function syncHenEaveCue() {
    const r = henEaveRun;
    henEaveNote.hidden = true;
    if (r?.phase !== 'waiting' || !eaveAudience() || henMotion.distanceM > 1e-7) return;
    const p = toScreen(S.poultry.hen.x, .56, S.poultry.hen.z);
    const seen = p.x > 36 && p.x < viewportWidth - 36 && p.y > 76 && p.y < viewportHeight - 72
      && Math.hypot(S.player.x - S.poultry.hen.x, S.player.z - S.poultry.hen.z) <= 5;
    if (!seen) return;
    if (!r.cueDone && r.remaining > HEN_EAVE_WAIT_SEC - .7) {
      r.cueDone = true;
      r.cueUntil = r.remaining - HEN_EAVE_CUE_SEC;
      henEaveCueCount++;
      if (sfxRaw.play('henCluck', 'action', { eventKey: `hen-eave:${r.day}` })) henEaveSoundCount++;
    }
    if (!r.cueDone || r.remaining <= r.cueUntil) return;
    henEaveNote.style.left = p.x + 'px'; henEaveNote.style.top = p.y + 'px';
    henEaveNote.hidden = false;
  }

  function updateTop() {
    const {choice,box}=S.supper;
    const supperHint=box ? '饭盒里有'+MEAL_TIERS[box.output].name : choice ? '饭单 · '+RECIPES[choice].name : '';
    const place=backroadWhere()?.label || (S.location==='field' ?
      (S.walkLink?'通'+WALK_LINKS[S.walkLink.id].title+'的小路':fieldLabel(S.player.x)):PLACE_LABELS[S.location]);
    publishBishanUIState(S, {buildMode,panel:panelId,saveError,supperHint,place});
  }
  function updateCalibText() {
    if (!S.settings.calib) return;
    calibEl.style.display = 'block';
    const r = renderer.getPixelRatio();
    calibEl.textContent = [
      `投影 ${CAMERA.projection}  俯角 ${CAMERA.pitchDeg}°  方位 ${CAMERA.yawDeg}°`,
      CAMERA.projection === 'perspective' ? `FOV ${CAMERA.fovDeg}°` : `正交视高 ${viewH.toFixed(1)} m（${(viewportHeight / viewH).toFixed(1)} px/m）`,
      `视口 ${viewportWidth}×${viewportHeight} css px（DPR ${r}）`,
      `孩子 ${playerObj?.userData.heightM} m → ${pxHeight(playerObj, playerObj?.userData.heightM || 0)} px`,
      `猫 ${catObj?.userData.heightM} m → ${pxHeight(catObj, catObj?.userData.heightM || 0)} px`,
      `地面细格 0.5 m · 可走格 ${CELL} m`,
    ].join('\n');
  }

  function updateAmbient(mode = ctx.mode) {
    const backroadAmbience=S.backroad==='farms'?'field':S.backroad==='village' ? (['23','24'].includes(backroadWhere()?.spot)?'stream':'yard'):'stream';
    ambient.update({
      location: gallerySitting?'gallery':S.location==='backroads'?backroadAmbience:S.location==='mountain'?'yard':S.location,
      routeX: S.location==='field'?S.player.x:S.backroad==='farms'?18.1:undefined,
      gameTime: S.gameTime,
      mode,
      indoor: S.location === 'yard' && indoorView(),
    });
  }

  function update(dt, info = {}) {
    const raw = info.raw ?? dt;
    henMotion = { distanceM: 0, dx: 0, dz: 0 };
    chickStepDt = 0;
    music.configure(S.settings.audio);
    ambient.configure(S.settings.audio);
    updateSceneMusic();
    updateAmbient();
    if (msgTimer > 0) { msgTimer -= raw; if (msgTimer <= 0) msgEl.style.display = 'none'; }
    root.style.display = ctx.mode === 'playing' ? 'block' : 'none';
    if (petVisual && (ctx.mode !== 'playing' || document.hidden || worldMap.isOpen() || inventoryView.isOpen())) {
      if (player.goal?.dogPetApproach) haltWalking();
      if (petStance || petRun) closePanel();
    }
    if (!started) {
      // 开始界面背景
      camTarget.set(2, 0, 2);
      placeCamera();
      syncObjects(raw);
      return;
    }
    if (dt > 0 && !sodaMotion?.active && !helpingSluice && !reading()) {
      const shopWasOpen = panelId===SHOP.id ? shopHours(S.gameTime).open : null;
      const oldHours=panelId===FISH_TABLE.id?fishLampHours(S.gameTime):null;
      if (!buildMode && marketQuote == null && marketWaitAt == null && pendingShopQuote == null && !oldHours?.open) clock.tick(dt);
      if(oldHours&&!oldHours.open&&fishLampHours(S.gameTime).open)refreshPanel();
      if(shopWasOpen!==null && shopWasOpen!==shopHours(S.gameTime).open) refreshPanel();
      chickStepDt = Math.min(dt, 1 / 15);
      dt = Math.min(dt, 1 / 15); // 移动步长上限：低帧率时也逐步走，不会一帧跨过门洞
      if (guide.target && (input.pressed('build') || input.pressed('interact'))) guide.cancel();
      if (!isLanternPanel()&&!farmUI.isOpen()&&input.pressed('build')) (buildMode ? exitBuild(true) : enterBuild());
      if (input.pressed('undo') && buildMode) undo();
      if (!isLanternPanel()&&!farmUI.isOpen()&&input.pressed('interact')) interactNearest();
      if (input.pressed('calib')) toggleCalib();
      const { x, z } = S.player, locationBeforeMove = S.location;
      const watchingBeforeMove = television.active;
      const axis = (gallerySitting||isLanternPanel()||farmUI.isOpen())?{x:0,y:0}:input.axis();
      const onBike = bikeBusy();
      const manual = !buildMode && !!(axis.x || axis.y);
      if (manual) guide.cancel();
      let dist;
      if (onBike) {
        if (manual && !bikeTransition && bikeClock<=0) {
          const right=S.location==='field'||S.location==='backroads'?fieldRight:camRightH;
          const forward=S.location==='field'||S.location==='backroads'?fieldFacing:camFwdH;
          chooseBikeRoute(x+(right.x*axis.x+forward.x*axis.y)*1.6,
            z+(right.z*axis.x+forward.z*axis.y)*1.6,null,'axis');
          bikeClock=.25;
        }
        bikeClock=Math.max(0,bikeClock-dt);
        dist=advanceBike(dt);
      } else if (locationBeforeMove==='field') {
        const frameBefore=fieldFrame(x);
        dist=player.goal?.bikeMount ? stepAgent(player,dt,walkSpeed()) || 0 : panelId || ridgeLooking ? 0 : stepFieldMovement(dt,axis);
        if(player.goal?.bikeMount)S.walkLink=fieldBikeSurface(S.player).walkLink;
        if (S.location==='field' && fieldFrame(S.player.x)!==frameBefore) {
          renderButtons();
          commit('field-view');
        }
      } else {
        const pace = paceForMovement(dt, manual);
        keyboardMove(dt, axis, pace);
        const manualHeight=S.location===locationBeforeMove ? playerGroundY()-playerGroundY(x,z) : 0;
        const manualDistance = Math.hypot(S.player.x - x, manualHeight, S.player.z - z);
        const pathDistance = stepAgent(player, dt, pace) || 0;
        dist=manualDistance+pathDistance;
        // 院门只通往岔路口；真正到外侧出口才换地点，不能刚出门就截走左右两条路。
        if(!buildMode&&locationBeforeMove==='yard'&&S.location==='yard'&&z>=GARDEN_MOUTH.z&&S.player.z<GARDEN_MOUTH.z
            &&Math.abs(S.player.x-GARDEN_MOUTH.x)<GARDEN_MOUTH.half)switchLocation('field',{link:'garden'});
        if (!buildMode && locationBeforeMove==='yard' && S.location==='yard' &&
            z<RIDGE_YARD_MOUTH.z && S.player.z>=RIDGE_YARD_MOUTH.z) {
          const crossX = x+(S.player.x-x)*(RIDGE_YARD_MOUTH.z-z)/(S.player.z-z);
          if (Math.abs(crossX-RIDGE_YARD_MOUTH.x)<RIDGE_YARD_MOUTH.halfWidth) switchLocation('mountain','backPath');
        }
        if (ridgeReturning && locationBeforeMove==='yard' && S.location==='yard' && S.player.z<RIDGE_YARD_MOUTH.z) {
          ridgeReturning=false;
        }
        if(manual && WALK_LINKS[locationBeforeMove] && S.location===locationBeforeMove){
          const edge=WALK_LINKS[S.location].exit;
          if(x>edge.x && S.player.x<=edge.x && Math.abs(S.player.z-edge.z)<.62) switchLocation('field',S.location);
        }
        if(manual&&S.location===locationBeforeMove){
          const crossing=activeBackroadPorts().find(p=>{
            const gate=backroadDoor(p);
            return distance({x,z},gate)>=.25&&distance(S.player,gate)<.25;
          });
          if(crossing)crossBackroadPort(crossing);
        }
        if (manual && locationBeforeMove==='mountain' && S.location==='mountain') {
          if (nearMountainJoint(RIDGE_BENCH_GATE)) crossMountainJoint('ridge');
          else if (nearMountainJoint(RIDGE_MOUNTAIN_EXIT)) crossMountainJoint('yard');
        }
      }
      guide.tick();
      if (watchingBeforeMove && dist > 1e-7) closeTelevision();
      if (dist > 0) S.energy = Math.max(0, S.energy - (onBike ? .045 : .15) * dist);
      if (panelId === FISHING_SPOT.id && !canUseFishing()) closePanel();
      if (panelId === TABLE_ID && !canUseMealTable()) closePanel();
      if (panelId === FRIDGE_ID && !canUseFridge()) closePanel();
      if (panelId === MOUNTAIN.rest.id && !canUseMountainRest()) closePanel();
      if (panelId === VERANDA_NIGHT_ID && !atNightVeranda()) closePanel();
      if (panelId === MARKET.spot.id && !canUseMarket()) closePanel();
      if ((panelId === SHOP.id && !canUseShop()) || (panelId === SHOP.drinkId && dist>.001)) closePanel();
      if (panelId === DOG_ID && !canTouchDogAt()) closePanel();
      if (dist>0 && homeActions.has(panelId) && !canUseHome(homeActions.get(panelId))) closePanel();
      if (panelId === BENCH_ID && dist > 0 && !furnitureApproach(BENCH_ID)?.canUse(S.player.x, S.player.z)) closePanel();
      if (fishingRearmAt && performance.now() >= fishingRearmAt) {
        fishingRearmAt = 0;
        if (panelId === FISHING_SPOT.id) {
          panel.querySelectorAll('[data-fish-prepare]').forEach(b => { b.disabled = false; });
        }
      }
      if (cast && !document.hidden) {
        const cue = stepFishingCast(cast,dt);
        if (cue === 'bite') {
          sfx.play('fishBite');
          refreshFishingPanel('reel');
        } else if (cue === 'escaped') {
          cast = null;
          fishingRearmAt = 0;
          message("鱼跑了。还能再下一竿。",'info');
          refreshFishingPanel();
        }
      }
      checkHomeRoadExit(locationBeforeMove,{x,z});
      const catX = S.cat.x, catZ = S.cat.z;
      const catMoved = buildMode ? 0 : stepCatDay(dt,marketQuote==null && marketWaitAt==null && pendingShopQuote==null);
      if (!buildMode) stepHen(dt);
      advanceBoyPet(dt);
      stepDog(dt);
      if (!buildMode) stepRabbit(dt);
      if (S.location==='field') placeCamera();
      if (locationBeforeMove === S.location && !(panelId === DOG_ID && atBoyPetSide())) turnBoy(S.player.x - x, S.player.z - z);
      if (dist <= 1e-5 || locationBeforeMove !== S.location) boyMoveSpeed = 0;
      setFrame(playerObj, dt, !onBike && locationBeforeMove === S.location ? dist : 0);
      if (buildMode || document.hidden || locationBeforeMove !== S.location || S.bike?.riding) {
        footsteps.reset(); sfxRaw.stopFootstep();
      } else {
        footsteps.advance({ world: S.world, version: worldVersion, location: S.location,
          from: { x, z }, to: S.player, distance: dist, dt, linkId: S.walkLink?.id,
          gait: spriteStepGait(playerObj?.userData) });
      }
      Object.assign(catStep, {dx:S.cat.x-catX, dz:S.cat.z-catZ, distanceM:catMoved});
      if (!catMotionRig) setFrame(catObj, dt, catMoved);
      autoSaveT += dt;
      if (autoSaveT > 3) { autoSaveT = 0; commit('auto'); }
      if (panelId === 'stove' && S.pot.owner === 'cat' && !S.pot.delivered) {
        calibT += dt;
        if (calibT > .5) {
          calibT = 0;
          const phase = catWorkState().phase;
          if (lastStoveCatPhase !== phase) { lastStoveCatPhase = phase; refreshPanel(); }
        }
      } else lastStoveCatPhase = '';
    }
    if (started && !buildMode) {
      zoneT -= raw;
      if (zoneT <= 0) { zoneT = 0.25; applyZoneFrame(); }
    }
    // 相机：跟随主角 + 轻推
    const k = 1 - Math.exp(-4 * raw);
    if (!started) { /* 标题界面：相机已在上面摆好 */ }
    else if (camMode === 'preset') {
      const p = framePreset(frameName);
      const tx = p ? p.target[0] : S.player.x, tz = p ? p.target[1] : S.player.z;
      camTarget.x += (tx - camTarget.x) * (1 - Math.exp(-2 * raw));
      camTarget.z += (tz - camTarget.z) * (1 - Math.exp(-2 * raw));
    } else {
      camTarget.x += (S.player.x - camTarget.x) * k;
      camTarget.z += (S.player.z - camTarget.z) * k;
    }
    if (S.location === 'field') {
      const active = ctx.mode === 'playing' && !document.hidden;
      const sluice = updateSluiceHelp(raw, active);
      fieldSluice.update(raw, active && !lessMotion.matches, S.fieldPlay.sluiceOpen, sluice);
      if (active) fieldRoute.updateCreek?.(raw,{light:S.timeOfDay,flow:!lessMotion.matches});
      fieldRoute.tickPlants(performance.now()/1000,active&&!lessMotion.matches);
      fieldRoute.updateRain(lessMotion.matches ? .27 : performance.now()/1000,active&&fieldFrame(S.player.x)==='fallen');
      fieldPlay.update(active ? raw : 0,S.fieldPlay.stones);
      if (S.timeOfDay!=='night' && isNightWalkPanel(panelId)) closePanel();
      const previous = nightWalk.phase();
      nightWalk.update(raw,{playing:active,reduced:lessMotion.matches,pixelRatio:renderer.getPixelRatio()});
      if (panelId===NIGHT_WALK.glade.id && previous!=='lit' && nightWalk.phase()==='lit') {
        const text = panel.querySelector('[data-night-walk-status]');
        if (text) text.textContent = "草尖上亮了几下，有几只飞起来了。";
        const wait = panel.querySelector('[data-night-walk-wait]');
        wait?.setAttribute('aria-disabled','false');
        if (wait) setButtonLabel(wait,'再等一会儿');
      }
    }
    if(S.location==='backroads'){
      if(S.backroad==='village')backroadScene.gallery.update(S.timeOfDay);
      backroadScene.update(S.backroad,S.timeOfDay,performance.now()/1000,
        ctx.mode==='playing'&&!document.hidden&&!lessMotion.matches);
      if(backroadControlsKey!==backroadKey(backroadControls()))renderButtons();
    }
    tickFishLamp(dt,raw);
    if(panelId!==EAVE_LAMP&&fieldDayFrame==='lantern-eave'&&S.location==='yard'){fieldDayFrame=null;applyZoneFrame(true);}
    placeCamera();
    if(S.location==='field')sluiceHelpScene.face(displayedCamera(),S.timeOfDay);
    tuneLanternHints();
    if(curtainView) {
      if(S.location!=='yard' || zoneOf(S.player.x,S.player.z)!==curtainView.room || exteriorMode || buildMode)
        curtainView=null;
      else if(ctx.mode==='playing' && !document.hidden) {
        curtainView.left-=raw;
        if(curtainView.left<=0) curtainView=null;
      }
    }
    updateFade(raw);
    updateLabelVisibility();
    if(passageBuilt&&S.location==='yard'){
      const outside=!inPassage(S.player.x,S.player.z);
      const covered=exteriorMode||(outside&&(nightOutside()||
        (frameName==='yard'&&Math.hypot(S.player.x-passagePlan.door.x,S.player.z-passagePlan.door.z)>1.9)));
      const mode=buildMode?'overview':covered?'exterior':'cutaway', night=S.timeOfDay==='night';
      const key=mode+':'+night;
      if(key!==passageVisualKey){updateShortPassageScene(passageBuilt,{mode,night,camFwdX:camFwdH.x,camFwdZ:camFwdH.z});passageVisualKey=key;}
    }
    syncObjects(raw);
    waterWindGuest.update(raw, {location:S.location,player:S.player,timeOfDay:S.timeOfDay,
      active:started && ctx.mode==='playing' && dt>0 && !document.hidden && !buildMode && !panelId
        && !worldMap.isOpen() && !inventoryView.isOpen(), reducedMotion:lessMotion.matches});
    syncFieldActions();
    settleDrying(S.farmChores,S.gameTime);
    farmScene.update(S,{bench:farmStation('shoes'),dry:{...farmStation('drying'),yaw:homeActions.get('drying')?.group.rotation.y??0,root:homeActions.get('drying')?.group}},raw,farmSweepPreview);
    const showChores=started&&ctx.mode==='playing'&&S.location==='yard'&&!buildMode&&!exteriorMode&&!bikeBusy()&&!worldMap.isOpen()&&!inventoryView.isOpen();
    let playerBounds;
    if (showChores) {
      const foot=toScreen(S.player.x,0,S.player.z), head=toScreen(S.player.x,1.3,S.player.z);
      const half=Math.max(17,(foot.y-head.y)*.35);
      playerBounds={left:foot.x-half,right:foot.x+half,top:head.y-6,bottom:foot.y+5};
    }
    farmUI.tick({visible:showChores,playerBounds,
      otherPanel:!!panelId || television.active || audioOpen.v || !catMealCard.hidden,
      width:viewportWidth,height:viewportHeight,zone:zoneOf(S.player.x,S.player.z)});
    reportT -= raw;
    if (reportT <= 0) { reportT = 0.1; report(); updateTop(); updateCalibText(); inventoryView.update(); }
  }

  // ---------------- 标题菜单项 ----------------
  function selectTitleRole(gender) {
    if (S.gender === gender) return;
    S.gender = gender;
    setPlayerSprite();
    prepareGirlWalk();
  }
  GAME.titleItems = () => [
    { label: `切换角色（当前：${S.gender === 'girl' ? '女孩' : '男孩'}）`, onSelect: () => {
      music.startChooser();
      selectTitleRole(S.gender === 'girl' ? 'boy' : 'girl');
      for (const b of document.querySelectorAll('.kit-menu button')) if (b.textContent.startsWith('切换角色')) setButtonLabel(b,`切换角色（当前：${S.gender === 'girl' ? '女孩' : '男孩'}）`);
    } },
    { label: '新游戏（清空存档）', onSelect: async () => {
      const cleared = await clearSaveChecked();
      if (!cleared?.ok) return;
      const g = S.gender;
      S = defaultState(g);
      resetCatDayRuntime();
      homeVisualState.clear(); lastHomeAction=null; homeActionSeq=0;
      dogOuting=null;dogCompletedOuting=null;dogLastBark=null;dogBarkImageAt=-Infinity;dogSoundCursor=S.gameTime;
      stopCatWaterPath(); catWaterLast = null;
      Object.assign(S.settings.audio, music.readPreferences(S.settings.audio), ambient.readPreferences(S.settings.audio));
      S.visitors = newAnimalVisits(S.gameTime, visitorSeed);
      rabbitRun = null; rabbitSavePending = false;
      endHenEave('reset'); henEaveReason = 'idle'; henEaveCueCount = 0; henEaveSoundCount = 0;
      poultryVoice = createYardPoultryVoice();
      hen.goal = null; hen.path = []; hen.plan = []; henPause = .8;
      henFeedRemaining = henFeedQuiet = 0;
      henNight = newHenNight();
      henAttention = newHenAttention();

      dogTravel = 0; dogPose = 'resting'; dogWasAlert = false;
      freshRequested = true;
      started = hadSave = false;
      hiddenAt = offlineInfo = null;
      rebuildWorld();
      document.querySelector('.kit-menu button')?.click();
    } },
  ];

  function setPlayerSprite() {
    girlVideoRig?.dispose(); girlVideoRig = null;
    girlLocalRig?.dispose(); girlLocalRig = null;
    girlFacingLeft = false; girlFacingPosition = null;
    if (playerObj) { scene.remove(playerObj); }
    if (kidRuler) scene.remove(kidRuler);
    requestedBoyFacing = 'image_front_right';
    boyMoveSpeed = 0;
    playerObj = boyWalkReady() ? boyModel('image_front_right')
      : makeBillboard(S.gender === 'girl' ? 'char_girl' : 'char_boy', CHAR.kidHeightM);
    if (S.gender === 'girl') {
      addIdleArt(playerObj, 'char_girl', CHAR.kidHeightM);
      const portrait = playerObj.userData.idleArtTrial?.model;
      if (portrait && girlVideoPrepared) girlVideoRig = makeGirlWalkVideo(portrait,girlVideoPrepared);
      else if (portrait && (girlWalkVideo || girlWalkLocal)) girlLocalRig = makeGirlWalkLocal(THREE,portrait);
    }
    Object.assign(playerObj.userData, { anim: 'idle', stillFor: 0, distanceInCycle: 0, incomingPhase: null, frameT: 0 });
    setFrame(playerObj, 0, 0);
    scene.add(playerObj);
    kidRuler = makeRuler(CHAR.kidHeightM, `孩子 ${CHAR.kidHeightM} m`, 0.62);
    kidRuler.visible = S.settings.calib;
    scene.add(kidRuler);
    applyTimeOfDay();
  }

  function localBillboardFoot(visual, [px, py]) {
    const { sprite, slot: s, mpp } = visual.userData;
    return new THREE.Vector3((px - s.footX) * mpp * sprite.scale.x, (s.footY - py) * mpp * sprite.scale.y + sprite.position.y, 0)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), sprite.rotation.y);
  }

  function fieldSupportSole({ slot, frameContacts, frameIndex }) {
    const y = frameContacts.get(frameIndex)?.filter(c => c.support_inferred).map(c => c.point_runtime_px[1]) ?? [];
    return slot.visibleSoleY?.[frameIndex] ?? (y.length ? Math.max(...y) : undefined);
  }

  function positionContactBillboard(visual, x, z, yaw, onSlope = false) {
    const u = visual.userData, s = u.slot, inField=S.location==='field' && visual!==catObj;
    const floorY = inField ? 0 : trialFloorY(x, z);
    const sole = inField ? fieldSupportSole(u) : s.visibleSoleY?.[u.frameIndex];
    // 田路已有自己的地面高度。让当帧支撑鞋底贴回实地，而不是整张画一直悬在脚点上。
    const lift = Number.isFinite(sole)
      ? inField ? (sole - s.footY) * u.mpp + .004
        : Math.max(-.02, Math.min(.12, (sole - s.footY) * u.mpp * u.sprite.scale.y + .005))
      : u.renderOffsetY;
    u.sprite.rotation.y = yaw;
    u.sprite.position.y = lift + floorY;
    for (const shadow of u.shadows) {
      const foot = localBillboardFoot(visual, shadow.userData.contactPx);
      const ray=inField?fieldViewDir:viewDir;
      foot.addScaledVector(ray, (floorY + .001 - foot.y) / ray.y);
      if (onSlope) {
        const sx = x + foot.x, sz = z + foot.z;
        const normal = mountainGroundNormal(sx, sz);
        foot.y = mountainGroundY(sx, sz) - mountainGroundY(x, z) + .004;
        shadow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(normal.x, normal.y, normal.z));
      } else {
        shadow.rotation.set(-Math.PI / 2, 0, 0);
        if (inField) foot.y=fieldY(x+foot.x)-fieldY(x)+.004;
      }
      shadow.position.copy(foot);
    }
  }

  function describeIdleArt(id, base) {
    const trial = base?.userData.idleArtTrial;
    const eligible = base?.userData.slotId === id;
    const visual = eligible && trial?.model;
    const rootPos = eligible ? base.position.toArray() : null;
    const worldPoint = p => ({ x: p.x, y: p.y, z: p.z });
    const screenPoint = p => { const v = toScreen(p.x, p.y, p.z); return { x: v.x, y: v.y }; };
    const localFloorY = eligible ? trialFloorY(base.position.x, base.position.z) : null;
    const floorY = eligible ? base.position.y + localFloorY : null;
    return { status: idleArt.status[id] || 'off', attached: Boolean(visual),
      visible: Boolean(eligible && base.visible && visual?.visible), moving: Boolean(trial?.moving),
      stillSeconds: trial?.still || 0, root: rootPos, heightM: eligible ? base.userData.heightM : null,
      originalSpriteVisible: Boolean(eligible && base.visible && base.userData.sprite.visible),
      floorY, liftM: visual ? visual.userData.sprite.position.y - localFloorY : null,
      tint: visual ? visual.userData.sprite.material.color.r : null,
      contacts: visual ? visual.userData.shadows.map(shadow => {
        const pixel = shadow.userData.contactPx;
        const foot = localBillboardFoot(visual, pixel).add(base.position);
        const shaded = shadow.position.clone().add(base.position);
        return { pixel, world: worldPoint(foot), shadowWorld: worldPoint(shaded), screen: screenPoint(foot), shadowScreen: screenPoint(shaded) };
      }) : [], visualHeightPx: eligible ? pxHeight(base, base.userData.heightM) : null };
  }


  // 试装的画面地面高度，不改角色逻辑坐标或寻路。
  function trialFloorY(x, z) {
    if (S.location !== 'yard') return 0;
    const zone = zoneAt(S.world.house, x, z);
    let y = zone === 'veranda' ? 0.012 : zone ? 0.01 : 0;
    for (const d of S.world.doors) {
      const seg = wallSegments(S.world.house).find(s => s.id === d.wallId);
      if (!seg) continue;
      const cx=(seg.x0+seg.x1)/2, cz=(seg.z0+seg.z1)/2;
      const along=seg.axis==='x', a=along?Math.abs(x-cx):Math.abs(z-cz), t=along?Math.abs(z-cz):Math.abs(x-cx);
      if (a<=DOOR.clearW/2 && t<=(WALL_T+0.04)/2) y=Math.max(y,DOOR.threshold);
    }
    const b=TRIAL_BOARD;
    if(trialBoard&&Math.abs(x-b.x)<=b.widthM/2&&Math.abs(z-b.z)<=b.lengthM/2) y=Math.max(y,b.floorY+b.thicknessM+0.001);
    return y;
  }
  function boyAppearanceInfo() {
    const model = playerObj?.userData.slotId === 'char_boy' ? playerObj : null;
    const entry = boyFacings.get(model?.userData.face) || billboardTextures.char_boy;
    const s = entry.slot, u = model?.userData;
    return { slotId: 'char_boy', source: entry.src, file: entry.tex.userData.fromFile,
      direction: u?.face, framePx: [s.atlas.frameW, s.atlas.frameH], footX: s.footX, footY: s.footY, headY: s.headY,
      heightM: u?.heightM, metersPerPixel: u?.mpp, renderOffsetY: u?.renderOffsetY,
      effectiveOffsetY: u?.sprite.position.y, floorY: S.location === 'mountain' ? mountainGroundY(S.player.x,S.player.z) : trialFloorY(S.player.x, S.player.z), heightCssPx: pxHeight(model, CHAR.kidHeightM),
      worldFloorY: S.location === 'mountain' ? mountainGroundY(S.player.x,S.player.z) : trialFloorY(S.player.x,S.player.z),
      rootY:model?.position.y, frameIndex:u?.frameIndex, anim:u?.anim, cycleM:u?.activeCycle,
      spriteScaleY:u?.sprite.scale.y, routeCamera: S.location === 'field' ? fieldDayFrame : null,
      fieldSoleY:S.location === 'field' && u ? fieldSupportSole(u) ?? null : null,
      alphaCore: u?.sprite.material.alphaTest, edgeDepthWrite: u?.edge?.material.depthWrite, walkingAnimationReady: !!u?.strideM };
  }
  window.__assetTrial = {
    info: () => ({ enabled:trialAssetsEnabled, baseline:'original build/v4 local copy', user_style_adopted:false,
      boy:boyAppearanceInfo(),
      wall:describeTrialSurface(trialWall),board:describeTrialSurface(trialBoard),frame:{name:frameName,viewH,mode:camMode},load:{wall:!!trialTextures.wall?.image,wood:!!trialTextures.wood?.image} }),
    input: () => ({last:lastTrialInput,goal:player.goal?{x:player.goal.x,z:player.goal.z,radius:player.goal.radius||0}:null,reached:player.reached,pathLeft:player.path.length,position:clone(S.player)}),
    pick: (x,y) => ({pickedId:pickAt(x,y),ground:groundHit(x,y)}),
    clean: (v) => {interiorClean=v;root.style.visibility=v?'hidden':'';ctx.ui.setVisible(!v);for(const e of document.querySelectorAll('.kit-stick'))e.style.visibility=v?'hidden':'';roomLabels.visible=!v&&frameName==='overview';for(const l of labelSprites)l.visible=!v;if(v){calibGroup.visible=false;if(kidRuler)kidRuler.visible=false;if(catRuler)catRuler.visible=false;}},
    visible: (v) => {if(playerObj)playerObj.userData.sprite.visible=!!v;},
    pixel: (px,py) => {const u=playerObj.userData,s=u.slot,v=new THREE.Vector3((px-s.footX)*u.mpp,(s.footY-py)*u.mpp,0);playerObj.updateMatrixWorld(true);u.sprite.localToWorld(v);return {world:{x:v.x,y:v.y,z:v.z},screen:toScreen(v.x,v.y,v.z)};},
    surfacesVisible: (v) => {if(trialWall)trialWall.visible=!!v;if(trialBoard)trialBoard.parent.visible=!!v;}
  };

  function describeRabbit() {
    return { schedule:clone(S.visitors), status:rabbitLastStatus,savePending:rabbitSavePending,
      active:rabbitRun?{id:rabbitRun.id,phase:rabbitRun.phase,phaseTime:rabbitRun.phaseTime,
        position:{...rabbitRun.position},responseCount:rabbitRun.responseCount}:null,
      scene:rabbitScene.describe(),route:clone(RABBIT_ROUTE),routeSafe:gridA?rabbitSpaceSafe():false,
      visible:rabbitScene.group.visible,canWatch:canWatchRabbit(),source:'independent-procedural-rabbit' };
  }
  // ---------------- 调试接口（只给自检用） ----------------
  window.__bishan = {
    shortPassage:()=>{
      const cut=passageBuilt?.userData.cut??[];
      return {built:savedShortPassage(S.world.shortPassage),draft:passageDraft,plan:clone(passagePlan),
        visual:{mode:passageVisualKey?.split(':')[0]??null,roof:cut.some(p=>p.kind==='roof'&&p.mesh.visible),
          window:cut.some(p=>p.mesh.name==='east-window'&&p.mesh.visible),
          lamp:passageBuilt?.userData.fittings.some(f=>f.light.intensity>0)??false,preview:passageGhost.children.length>0}};
    },
    gardenTools:()=>({state:{...S.tools},canopyCut:yardLandscape.userData.gardenCanopyCut(),...gardenToolsScene.describe(),beds:GARDEN_BEDS.map(b=>({...b,open:isGardenOpen(S.garden,b.id),centerWalkable:gridA.walkable(...gridA.cellOf(b.x,b.z))}))}),
    householdPlay:()=>({enabled:householdEnabled,last:lastHomeAction,curtain:curtainInView(),
      actions:[...homeActions.values()].map(e=>({id:e.id,label:e.label,room:e.room,visible:Boolean(e.group.visible),
        position:householdPosition(e),play:e.play.describe()}))}),
    waterWindGuest: () => waterWindGuest.describe(),
    roadCover: () => clone(roadCoverStatus),
    homeRoads:()=>({roads:Object.values(HOME_ROADS).map(road=>({...road,walkable:gridA.walkable(...gridA.cellOf(road.exit.x,road.exit.z)),bikeable:bikeYardGrid.walkable(...bikeYardGrid.cellOf(road.exit.x,road.exit.z))})),returning:S.homeRoadReturn}),
    bike: bikeReport,
    catRoutine: () => ({...clone(S.catRoutine),action:catDuty?.kind??null,task:catTaskText}),
    catMotionTrial: () => ({originalVisible:!!catObj?.visible, realStep:{...catStep}, rig:catMotionRig?.describe() || null}),
    dogOutings: day => dogRoamEnabled ? dogTours.timetable(S.dog.outingSeed,
      Number.isInteger(day) ? day : Math.floor(S.gameTime/1440),worldVersion,S.dog.outingNotBefore) : [],
    dogOutingGround: (loc,x,z,area) => {
      if(loc==='field')return (x>=FIELD_START&&x<=FIELD_END&&Math.abs(z-fieldZ(x))<.05)
        || Object.values(WALK_LINKS).some(l=>projectLink(l,x,z).distance<.05);
      const g=loc==='backroads'?backroads.regions[area]?.grid:{yard:dogArea?.grid,stream:gridB,market:gridMarket,mountain:gridMountain}[loc];
      return !!g && g.walkable(...g.cellOf(x,z));
    },
    footstepStatus: () => ({ ...footsteps.status(), signal: sfxRaw.footstepSignal() }),
    musicStatus: () => music.status(),
    actionStatus: () => sfxRaw.status(),
    ambientStatus: () => ambient.status(),
    moveDoorTo: (segId) => applyDoor(segId),
    clickWorld: (x, z) => clickWorld(x, z),
    clickObject: (id) => clickObject(id),
    handOverToCat: () => { const r = cook.handToCat(); return { ...r, pot: r.pot || clone(S.pot) }; },
    takeBack: () => { const r = cook.takeBack(); return { ...r, pot: r.pot || clone(S.pot) }; },
    cookStart: () => { cook.start(); return clone(S.pot); },
    cookNext: () => { cook.next(); return clone(S.pot); },
    forceSave: async () => {
      const r = await saver.flush('force');
      return {
        ok: !!r, saveVersion: r?.saveVersion ?? (lastPersist || saver.last)?.saveVersion ?? 0,
        backend: r?.backend ?? null, degraded: !!r?.degraded,
        status: clone(saver.status), backends: clone(saver.status?.backends || null),
      };
    },
    saveStatus: () => clone(saver.status),
    lastSave: () => (lastPersist ? { saveVersion: lastPersist.saveVersion, backend: lastPersist.backend, degraded: lastPersist.degraded, savedAt: lastPersist.savedAt } : null),
    retrySave: () => retrySave(),
    potState: () => ({ ...clone(S.pot), work: catWorkState() }),
    setViewHeight: (m) => setViewHeight(m),
    setFrame: (n) => setCameraFrame(n, { quiet: true }),
    frame: () => ({ name: frameName, mode: camMode, viewH }),
    mountainHeight: (x,z) => mountainGroundY(x,z),
    mountain: () => ({ ...mountainScene.describe(), gridHash:gridMountain.hash(), canRest:canUseMountainRest(),
      active:S.location === 'mountain',playerGroundY:S.location === 'mountain' ? mountainGroundY(S.player.x,S.player.z) : null, rootY:S.location === 'mountain' ? playerObj?.position.y : null,
      contacts:(S.location === 'mountain' ? playerObj?.userData.shadows || [] : []).map(shadow=>({
        x:S.player.x+shadow.position.x,z:S.player.z+shadow.position.z,
        y:(playerObj?.position.y || 0)+shadow.position.y,
        groundY:mountainGroundY(S.player.x+shadow.position.x,S.player.z+shadow.position.z),
      })),
      walkableAtPlayer:gridMountain.walkable(...gridMountain.cellOf(S.player.x,S.player.z)) }),
    framing: () => ({ viewH, presets: FRAMING.presets, frames: Object.keys(FRAME_PRESETS), kidPx: pxHeight(playerObj, playerObj?.userData.heightM || 0), catPx: pxHeight(catObj, catObj?.userData.heightM || 0) }),
    idlePortraitTrial: () => ({ requested: idleArtRequested, girl: describeIdleArt('char_girl', playerObj), cat: describeIdleArt('char_cat', catObj) }),
    girlWalkVideo: () => girlVideoRig?.status() || null,
    girlWalkLocal: () => girlLocalRig?.status() || null,
    house: () => describeHouse(S.world),
    rooms: () => S.world.house.rooms.map((r) => ({ id: r.id, name: r.name, rect: r.rect })),
    zone: (x, z) => zoneAt(S.world.house, x, z),
    zoneOf: (who) => zoneAt(S.world.house, ...(who === 'cat' ? [S.cat.x, S.cat.z] : [S.player.x, S.player.z])),
    /** 自检用：两点之间的交互可达判定（同一区域 + 1.2 m 内） */
    reach: (x1, z1, x2, z2) => inReachPos(x1, z1, x2, z2),
    playerPlace: (x, z) => { S.player.x = x; S.player.z = z; invalidatePaths(); return zoneAt(S.world.house, x, z); },
    clearSave: () => clearSaveChecked(),
    /** 自检专用：不经放置检查直接改家具位置（用来构造"真门被堵"的场景），会重建可行走格 */
    forceFurniture: (id, x, z, rot) => { const f = S.world.furniture.find((o) => o.id === id); if (!f) return false; Object.assign(f, { x, z, rot: rot ?? f.rot }); rebuildWorld(); invalidatePaths(); return true; },
    /** 自检用：从 (fx,fz) 按交互规则走到目标 (ox,oz) 能否到达，终点是否与目标同区域、在半径内 */
    walkReach: (fx, fz, ox, oz) => {
      const r = findPath(gridA, { x: fx, z: fz }, reachGoalFor(ox, oz));
      const last = r.cells[r.cells.length - 1];
      const end = last ? gridA.center(...last) : { x: fx, z: fz };
      return { reached: r.reached, cells: r.cells.length, end, endZone: zoneAt(S.world.house, end.x, end.z), targetZone: zoneAt(S.world.house, ox, oz), dist: +Math.hypot(end.x - ox, end.z - oz).toFixed(3), inReach: inReachPos(end.x, end.z, ox, oz) };
    },
    walkableAt: (x, z) => gridA.walkable(...gridA.cellOf(x, z)),
    doorParts: (id) => { const d = S.world.doors.find((o) => o.id === id); const seg = wallSegments(S.world.house).find((x) => x.id === d?.wallId); return seg ? doorParts(seg, d) : null; },
    houseDoorsSynced: () => JSON.stringify((S.world.house.doors || []).map((d) => [d.id, d.wallId])) === JSON.stringify(S.world.doors.map((d) => [d.id, d.wallId])),
    wallsVisible: () => wallMeshes.filter((w) => w.mesh.visible).length,
    cutSummary: () => { const o = {}; for (const w of wallMeshes) { const k = `${w.kind}:${w.mesh.visible ? (w.mesh.scale.y < 0.999 ? 'cut' : 'full') : 'hidden'}`; o[k] = (o[k] || 0) + 1; } return o; },
    pathTo: (x, z) => { const r = findPath(gridA, S.player, { x, z }); return { cells: r.cells, reached: r.reached }; },
    renderStats: () => ({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures}),
    ruralHouse: () => ruralHouse?.describe(),
    villageEdge: () => ['yard-neighbour-beyond-lane','yard-neighbour-low-eaves'].map(id => {
      const house=yardLandscape.getObjectByName(id);
      if (!house) return null;
      const bounds=new THREE.Box3().setFromObject(house);
      return {id,minZ:bounds.min.z,height:bounds.max.y,noPick:house.children.every(mesh=>!pickables.some(item=>item.obj===mesh))};
    }).filter(Boolean),
    nightOutdoor: () => {
      const interior = Object.entries(furnitureObjs).filter(([, obj]) => obj.userData.enclosed);
      return { outside: nightOutside(), shell: ruralHouse?.mode ?? null,
        interiorVisible: interior.filter(([, obj]) => obj.visible).map(([id]) => id),
        interiorLabels: interior.filter(([, obj]) => obj.userData.caption?.visible).map(([id]) => id),
        interiorLampVisible: !!furnitureObjs.lamp?.userData.enclosed && !!furnitureObjs.lamp?.visible,
        fireflies: fireflies.describe(), birds: yardBirds.describe(), wildlifePreview };
    },
    ruralExterior: (on = true) => setCameraFrame(on ? 'exterior' : zoneFrameName(), { lock: true }),
    ruralStove: () => furnitureObjs.stove?.userData.componentSpec || null,
    roofSupports: () => eavePillars(S.world.house).filter(p => p.veranda),
    catalog: () => ({ doors: (S.world.doors || []).length, rooms: S.world.house.rooms.length, furniture: S.world.furniture.length, walls: wallSegments(S.world.house).length }),
    doors: () => (S.world.doors || []).map((d) => ({ ...d })),
    moveDoor: (doorId, segId) => applyDoorMove(doorId, segId),
    connectivity: () => connectivity(gridA, operationPoints(S.world)),
    opPoints: () => operationPoints(S.world),
    migration: () => migrationInfo,
    brokenPoints: () => brokenPairs,
    catContext: () => clone(catContextNow()),
    catSimulate: (kind) => catSimulate(kind),
    catApply: () => catApply(),
    catOpen: () => { openPanel('cat'); return panelId; },
    advanceMinutes: (n, mode = 'bulk') => { clock.advance(n, mode); report(); return S.gameTime; },
    tryPlace: (id, x, z, rot) => { const f = S.world.furniture.find((o) => o.id === id); return applyFurniture(id, x, z, rot ?? f?.rot ?? 0); },
    enterBuild: () => { enterBuild(); return buildMode; },
    exitBuild: (ok = true) => { exitBuild(ok); return buildMode; },
    undo: () => { undo(); return undoStack.length; },
    setTimeOfDay: (t) => { S.timeOfDay = t; applyTimeOfDay(); renderButtons(); commit('tod'); return t; },
    toggleCalib: () => { toggleCalib(); return S.settings.calib; },
    switchLocation: (to) => switchLocation(to),
    setEnergy: (v) => { S.energy = v; return walkSpeed(); },
    /** 自检用：直接改库存（只为验证"写入时快照"这类时序问题） */
    setInventory: (patch) => { Object.assign(S.inventory, patch); return clone(S.inventory); },
    /** 自检用：让一次等待/睡觉推进，mode 固定为 bulk */
    sleepOrWait: (min) => { clock.advance(min, 'bulk'); report(); return { gameTime: S.gameTime, pot: clone(S.pot) }; },
    walkSpeed: () => walkSpeed(),
    doorCells: (segId) => doorCells(gridA, segId),
    walkable: (x, z) => gridA.walkable(...gridA.cellOf(x, z)),
    tvState: () => ({ ...television.describe(), inReach: !!canWatchTelevision(), setVisible: !!hallTV?.visible }),
    roomBay: roomBayState,
    buildParts: buildPartsState,
    dogWalkable: (x, z) => !!dogArea?.grid.walkable(...dogArea.grid.cellOf(x, z)),
    cellCenter: (i, j) => gridA.center(i, j),
    worldToScreen: (x, y, z) => toScreen(x, y, z),
    fieldFinish: () => ({...prepareFieldScene().fieldFinish}),
    fishLantern: () => ({...S.fishLantern,panel:isLanternPanel()?panelId:null,preview:lanternPreview,
      cue:lanternCue?.type??null,hanger:eaveRender,model:prepareBackroadScene('village').lantern.read(),
      spots:panelId===FISH_TABLE.id?Object.fromEntries(Object.keys(lanternHints).map(k=>[k,lanternPoint(k)])):null}),
    galleryView: () => ({sitting:gallerySitting,at:atGallery(),camera:gallerySitting?galleryCamera.position.toArray():null,
      ...(() => { const seat = prepareBackroadScene('village').gallery.read(); return { benchPoint:seat.bench, ...seat }; })()}),
    backroadFooting: () => ({
      location:S.location,region:S.backroad??null,...backroadWhere(),player:{...S.player,y:playerGroundY()},
      walking:S.location==='field'?!!(S.walkLink?branchGoal!==null:fieldGoal!==null):!!player.path.length,
    }),
    wallSegments: () => wallSegments(S.world.house).map((s) => ({ id: s.id, kind: s.kind, sides: s.sides })),
    playSfx: (n, options) => sfx.play(n, options),
    /** 自检用：把已存档的写入时间往前拨 hours 小时，并停止本页后续写入（模拟离线那么久后再打开） */
    backdateSave: async (hours) => {
      saveFrozen = true;
      saver.enable(false);
      const L = lastPersist || saver.last;
      const data = { ...clone(L.data), savedAt: L.data.savedAt - hours * 3600 * 1000 };
      localStorage.setItem('bishan_save_v2', JSON.stringify(data));
      localStorage.setItem('bishan_save_v1', JSON.stringify(data));
      await new Promise((res) => {
        const rq = indexedDB.open('bishan', 1);
        rq.onsuccess = () => { const tx = rq.result.transaction('saves', 'readwrite'); tx.objectStore('saves').put(data, 'main'); tx.oncomplete = res; tx.onerror = res; };
        rq.onerror = res;
      });
      return { savedAt: data.savedAt, gameTime: data.gameTime };
    },
    freezeSaves: () => { saveFrozen = true; saver.enable(false); return true; },
    farmScreen:(x,z)=>toScreen(x,.025,z),
    farmSweepScreen:(x,z)=>toScreen(SWEEP_SITE.x+x,.025,SWEEP_SITE.z+z),
    farmChores:()=>({cornerLayers:cornerLayers.map(layer=>({name:layer.name,visible:layer.visible})),playerTilt:playerObj?.userData.sprite.rotation.x??null,idleTilt:playerObj?.userData.idleArtTrial?.model?.userData.sprite.rotation.x??null,state:clone(S.farmChores),walk:{goal:player.goal?{x:player.goal.x,z:player.goal.z,radius:player.goal.radius}:null,path:player.path.slice(0,3),left:player.path.length,reached:player.reached},ui:farmUI.describe(),scene:farmScene.describe(),stations:Object.fromEntries(Object.keys(CHORE_SPECS).map(id=>[id,{...farmStation(id),canWork:canFarmWork(id)}]))}),
    state: () => clone(S),
    routeTrial: () => ({
      active:S.location==='field', frame:S.location==='field'?fieldFrame(S.player.x):frameName,
      player:{...S.player,y:playerGroundY()},
      gate:{...FIELD_GATE}, home:{...FIELD_YARD_LANDING},
      goal:S.walkLink?branchGoal:fieldGoal,walkLink: S.walkLink?{...S.walkLink}:null, goingHome:fieldGoingHome, returningAcrossGate:fieldReturning, gameTime:S.gameTime,
      lookingAtSluice:panelId===FIELD_SLUICE.id,
      nightWalk:nightWalk.describe(),
      sluiceHelp:{phase:sluiceHelpPhase(), progress:helpingSluice?.progress ?? null,
        present: atFieldSluice() && (!!helpingSluice || isZhouAtSluice()), secured:S.fieldPlay.sluiceSecured,
        flow:fieldSluice.flow, visual:sluiceHelpScene.diagnostic},
      lookout:{looking:ridgeLooking,...prepareFieldScene().describeRidge()},
      backPath:{mouth:RIDGE_YARD_MOUTH, returnWalking:ridgeReturning},
      terrain:terrainArtEnabled?{weather:terrainWeather,forestRain:prepareFieldScene().describeForestRain(),banks:backroadBankDiagnostics()}:null,
    }),
    animalVisit: describeRabbit,
    chickGait: () => ({ ...poultry?.describeChick('yard_chick_display'), worldVersion }),
    // 只读逐帧显示数据；不等待每 0.1 秒的汇总报告。
    henGait: () => ({ ...poultry?.describeHen(HEN_ID), goal: hen.goal ? { x: hen.goal.x, z: hen.goal.z } : null,
      pathLeft: hen.path.length, reached: hen.reached, feedPending: S.poultry.feedPending }),
    henFeedDisplay: () => ({ enabled: henPeckTrial, remaining: henFeedRemaining,
      ...henPeckPose(henFeedRemaining > 0 ? HEN_FEED_DISPLAY_SECONDS - henFeedRemaining : null),
      grainVisible: grain.visible, grainsLeft: grain.visible ? grain.children.filter(s => s.visible).length : 0 }),
    henNight: () => ({...henNight,atRoost:Math.hypot(S.poultry.hen.x-HEN_ROOST.x,S.poultry.hen.z-HEN_ROOST.z)<.06,
      playerOutside:S.location==='yard'&&!roomAt(S.world.house,S.player.x,S.player.z)}),
    henAttention: () => ({...henAttention}),
    henEaveVisit: () => ({ phase: henEaveRun?.phase ?? 'idle', lastReason: henEaveReason,
      dayKey: henEaveRun?.day ?? null, lastClaimDay: S.poultry.lastEaveVisitDay ?? null,
      proposed: { ...HEN_EAVE }, activeTarget: hen.goal?.henEave ? { x: hen.goal.x, z: hen.goal.z } : null,
      noteVisible: !henEaveNote.hidden, cueCount: henEaveCueCount, soundCount: henEaveSoundCount,
      waitSec: henEaveRun?.remaining ?? 0,
      routeSafe: !!gridA && exactEaveRoute(HEN_EAVE) }),
    poultryYardPoint: poultryPoint,
    yardPoultry: () => ({ henInside: inPoultryYard(S.world, S.poultry.hen.x, S.poultry.hen.z),
      chickInside: !!S.poultry.chick && !!chickFigure && inPoultryYard(S.world, chickFigure.position.x, chickFigure.position.z),
      feedingQuietSeconds: henFeedQuiet, voice: poultryVoice.describe() }),
    pos: () => [S.player.x, S.player.z],
    /** 自检用：把猫放到某处，再让它走向 stove / yard */
    catPlace: (x, z) => { S.cat.x = x; S.cat.z = z; cat.goal = null; cat.path = []; return true; },
    catGoTo: (t) => { catRehearsal = true; const st = stove(); setGoal(cat, t === 'stove' ? reachGoal(st.x, st.z) : { x: S.world.catSpot.x, z: S.world.catSpot.z }); return cat.plan.length; },
    catResume: () => { catRehearsal = false; return true; },
  };

  let hadSave = false;
  return {
    async load(onProgress, skinReady, snapshot, artReady = loadArtSlots()) {
      onProgress?.(0.1, '读取资产槽');
      await artReady;
      const surfaces = prepareTrialSurfaces(THREE, loadApproved, slot, trialAssetsEnabled);
      const actors = Promise.all(['char_boy', 'char_girl', 'char_cat'].map(prepareBillboard));
      const idleActors = loadIdleArtTrial(THREE, [
        ...(idleArtRequested || girlWalkVideo || girlWalkLocal ? ['char_girl'] : []),
        ...(idleArtRequested ? ['char_cat'] : []),
      ]);
      const deferWalks = !ctx.params.show && !ctx.params.shot && !wildlifePreview;
      const boyWalk = deferWalks ? actors : actors.then(prepareBoyDetails);
      const girlWalk = idleActors.then(art => !deferWalks && canLoadGirlVideo(art) ? loadGirlWalkVideo(THREE) : null);
      const savedState = wildlifePreview ? null : saver.load(snapshot);
      const yardPoultry = loadTrialPoultry(THREE, { deferWalks }).catch(() => null);
      [trialTextures, idleArt, girlVideoPrepared, poultry] =
        await Promise.all([surfaces, idleActors, girlWalk, yardPoultry, boyWalk]);
      try {
        if (!poultry) throw new Error('家禽素材无法加载');
        henFigure = poultry.create('animal_hen', { instanceId: HEN_ID, ...S.poultry.hen });
        henFigure.userData.liveId = HEN_ID;
        eggFigure = poultry.create('item_egg', { instanceId: 'yard_egg_display', ...NEST, floorY: .101 });
        chickFigure = poultry.create('animal_chick', { instanceId: 'yard_chick_display', ...CHICK_SPOT });
        eggFigure.visible = chickFigure.visible = false;
        poultryGroup.add(henFigure, eggFigure, chickFigure);
        poultryState = 'ready';
      } catch {
        poultry?.dispose();
        poultry = null;
        poultryState = 'unavailable';
      }
      onProgress?.(0.5, '读取存档');
      let saved = await savedState;
      let migrationBlocked = false;
      if (saved && (saved.schema || 1) < SCHEMA) {
        const raw = saved;
        // 迁移的前提：原始记录先完整备份到独立键（LS 或 IDB 任一成功）。备份不成，不迁移、不写主档。
        const bk = await backupRaw(raw, `v${raw.schema || 1}_${raw.saveVersion || 0}_${Date.now()}`);
        saved = migrateSave(raw);
        saved.migration.backup = { key: bk.key, localStorage: bk.localStorage, indexedDB: bk.indexedDB };
        saved.migration.backedUp = bk.ok;
        if (bk.ok) saveMigratedPending = saved;
        else {
          migrationBlocked = true;
          migrationInfo = { ...saved.migration, persisted: false, error: `原存档没能备份（${bk.localStorage.error || ''} / ${bk.indexedDB.error || ''}）。这次可以玩，但不会覆盖原来的进度。` };
        }
      } else if (saved && saved.edition !== 'unified-village') {
        // 两份开发版来自不同入口。先备份本入口读到的原档，再让合版写入。
        const bk = await backupRaw(saved, `before_unified_${saved.saveVersion || 0}_${saved.savedAt || 0}`);
        if (!bk.ok) {
          migrationBlocked = true;
          migrationInfo = { persisted: false, error: '旧档没能备份，这次不会覆盖原来的进度。' };
        }
      }
      else if (saved && !Object.hasOwn(saved,'catRoutine')) {
        const bk = await backupRaw(saved,`before_cat_day_${saved.saveVersion || 0}_${saved.savedAt || 0}`);
        if (!bk.ok) {
          migrationBlocked=true;
          migrationInfo={persisted:false,error:'旧档没能备份，这次不会覆盖原来的进度。'};
        }
      }
      if (saved) { restore(saved); hadSave = true; }
      if (wildlifePreview) {
        S.gameTime = 9 * 60;
        S.timeOfDay = lightAt(S.gameTime);
        S.player = { x: 2.625, z: -3.375 };
        S.poultry = newPoultry(8 * 60);
        settlePoultry(S.poultry, 8 * 60 + 6);
        incubateYardEgg(S.poultry, S.poultry.egg.id, 8 * 60 + 6);
        settlePoultry(S.poultry, S.gameTime);
        saveFrozen = true;
      }
      allowRestoredCook = !migrationBlocked && !wildlifePreview;
      saver.enable(!migrationBlocked && !wildlifePreview);
      if(saved && S.poultry.coopSite!=='yard-east-v1') {
        const h=S.poultry.hen;
        if(h && Math.hypot(h.x-4.7,h.z+3.55)<2) {
          h.x+=NEST.x-4.7;h.z+=NEST.z+3.55;
        }
        S.poultry.coopSite='yard-east-v1';
      }
      await skinReady;
      rebuildWorld();
      if(saved) {
        const prior=constrainRearYard(buildYardGrid(S.world,{skipHousehold:true,garden:S.garden}));
        const actors=S.location==='yard'?[S.player,S.cat]:[S.cat];
        for(const actor of actors){
          const cell=gridA.cellOf(actor.x,actor.z);
          const coopOccupancy=gridA.coopBlockedCells?.has(cell[1]*gridA.w+cell[0]);
          if((!prior.walkable(...cell)&&!coopOccupancy)||gridA.walkable(...cell))continue;
          const nearby=gridA.nearestWalkable(...cell);
          if(nearby)Object.assign(actor,gridA.center(...nearby));
        }
      }
      if (saved && (!Number.isFinite(S.poultry.hen?.x) || !Number.isFinite(S.poultry.hen?.z)
          || !inPoultryYard(S.world, S.poultry.hen.x, S.poultry.hen.z)
          || (gridA.coopBlockedCells?.has(gridA.cellOf(S.poultry.hen.x,S.poultry.hen.z)[1]*gridA.w
            +gridA.cellOf(S.poultry.hen.x,S.poultry.hen.z)[0]) && !poultryPoint(S.poultry.hen.x,S.poultry.hen.z)))) {
        // 旧档不改鸡的身份；仅在院外、屋里或新增墙脚上时回到原觅食点。
        const safe = FORAGE_SPOTS.find(p => poultryPoint(p.x, p.z));
        if (safe) S.poultry.hen = { ...safe };
      }
      if(checkFishHanger())saver.commit('fish-lantern-hook-missing');
      const parkingRoad = roadForBike(S.bike.location,S.bike.backroad);
      if (parkingRoad && !parkingRoad.walkable(...parkingRoad.cellOf(S.bike.x,S.bike.z))) {
        const parking=bikePositionAt(parkingRoad,S.bike.x,S.bike.z,Math.max(parkingRoad.w,parkingRoad.h));
        if (parking) Object.assign(S.bike,parking);
        else S.bike=restoreBike();
      }
      if (S.bike.riding && bikeHere()) Object.assign(S.player,{x:S.bike.x,z:S.bike.z});
      if (migrationBlocked) {
        S.migration = migrationInfo;
        saveError = { ok: false, phase: 'migration_blocked', error: migrationInfo.error };
      }
      if (saveMigratedPending) {
        // 只有新档真的写进去，才算迁移完成；没写进去时主档仍是原档，备份键里还有一份
        saver.setVersion(saveMigratedPending.saveVersion || 0);
        const r = await saver.flush('migrate');
        migrationInfo = { ...saveMigratedPending.migration, persisted: !!r, error: r ? null : (saver.status?.error || '写入失败'), saveVersion: r?.saveVersion ?? null };
        S.migration = migrationInfo;
        saveMigratedPending = null;
      }
      if (!migrationBlocked && applyOfflineCatchup()) await saver.flush('offline-living');
      catObj = makeBillboard('char_cat', CHAR.catHeightM);
      if (!catMotionRig) addIdleArt(catObj, 'char_cat', CHAR.catHeightM);
      scene.add(catObj);
      catRuler = makeRuler(CHAR.catHeightM, `猫 ${CHAR.catHeightM} m`, 0.42);
      catRuler.visible = false;
      scene.add(catRuler);
      setPlayerSprite();
      Object.assign(S.settings.audio, music.readPreferences(S.settings.audio), ambient.readPreferences(S.settings.audio));
      music.configure(S.settings.audio);
      ambient.configure(S.settings.audio);
      sfx.setGroup('music', S.settings.audio.music);
      sfx.setGroup('ambient', S.settings.audio.ambient);
      sfx.setGroup('action', S.settings.audio.action);
      applyLocation();
      if (new URLSearchParams(location.search).get('calib') === '1') S.settings.calib = true;
      onProgress?.(1, '完成');
    },
    selectTitleRole,
    updateMusicNotice,
    updateAmbientNotice,
    prepareMotion() {
      prepareBoyDetails();
      poultry?.prepareWalks();
      prepareGirlWalk();
    },
    titleSave() {
      if (freshRequested || (!hadSave && !started)) return '';
      const place=backroadWhere()?.label || (S.location==='field'?fieldLabel(S.player.x):PLACE_LABELS[S.location]);
      return fmtTime(S.gameTime)+' · '+place;
    },
    shouldSkipArrival() { return !freshRequested && (hadSave || started); },
    reset() {
      guide.cancel();
      setGallerySitting(false,{focus:false});
      helpingSluice = null;
      // 开始界面：只摆相机
      if (ridgeLooking) setRidgeLooking(false);
      if (buildMode) exitBuild(false);
      else closePanel();
    },
    start() {
      if (!started) {
        started = true;
        if (freshRequested) { freshRequested = false; }
        camTarget.set(S.player.x, 0, S.player.z);
        applyLocation();
        const atMarketPath = S.location==='market'&&hubBackroadPorts.some(p=>p.source.location==='market'&&distance(p.source.entry,S.player)<1.85);
        setCameraFrame(S.location==='mountain'?'mountain':S.location==='market'&&!atMarketPath?'market':'yard',{quiet:true});
        applyTimeOfDay();
        invalidatePaths();
        renderButtons();
        if (S.settings.calib) { calibEl.style.display = 'block'; kidRuler.visible = true; catRuler.visible = S.location === 'yard'; }
        commit('start');
        if (offlineInfo?.jobCompleted) message(offlineInfo.jobNote, 'ok', [[cookedItemKey(S.pot),1]]);
        else if (restRequired(S.gameTime)) message("还可以出门。想睡了就回床边。", 'info');
        else if (offlineInfo?.jobBudgetMin > 1 && offlineInfo.jobNote) message(offlineInfo.jobNote, 'info');
        else if (S.location === 'market') message("去摊位看看开没开集。", 'info');
        else if (S.location === 'stream') message("想钓鱼，点岸边架着的竿。", 'info');
        else if (S.location === 'mountain') message(trailHint(), 'info');
        else if(S.location==='backroads')message("脚下这条干路能走。回去就认路牌。",'info');
        else if (S.location === 'field') message("沿干路走。要回家，就原路过桥。",'info');
        // 院内便签会提示当前工序，其他地点和读档消息按原逻辑显示。
        showOfflineLifeNotice();
      }
      closePanel();
      report();
    },
    update,
    reading,
    closeReading() { supperBook.close();worldMap.close();inventoryView.close(); },
    audioMode(mode) {
      if (mode !== 'playing') closeTelevision();
      if (mode !== 'playing') footsteps.reset();
      sfxRaw.setGroup('action', S.settings.audio.action);
      sfxRaw.setMode(mode);
      updateSceneMusic(mode);
      updateAmbient(mode);
    },
    entryMusic(enable) { return music.setEntryMusic(enable); },
    entryMusicStatus() { return music.entryStatus(); },
    entryPlaybackTime() { return music.entryPosition(); },
    rewindEntryMusic() { music.rewindEntry(); },
    render() {
      renderer.render(scene, displayedCamera());
    },
    resize(w, h) {
      viewportWidth = w;
      viewportHeight = h;
      computeLabelK();
      for (const sp of labelSprites) { if (sp.parent) applyLabelScale(sp); else labelSprites.delete(sp); }
      if (cam.isOrthographicCamera) {
        if (yardDefaultZoom && S.location === 'yard' && !buildMode) viewH = yardViewHeight(w, h);
        const vh = viewH;
        cam.left = (-vh / 2) * (w / h); cam.right = (vh / 2) * (w / h); cam.top = vh / 2; cam.bottom = -vh / 2;
      } else cam.aspect = w / h;
      cam.updateProjectionMatrix();
      lookoutCamera.aspect = w / h;
      lookoutCamera.updateProjectionMatrix();
    },
    showcases: {
      yard: () => { started = true; camTarget.set(2, 0, 2); placeCamera(); },
    },
  };
}
