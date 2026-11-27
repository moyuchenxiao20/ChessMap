// Run selected original client methods with local test doubles; never start the client.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(__dirname+'/client-reference.js.txt','utf8'),trace=[],listeners={};
class System{constructor(world){this.world=world;}}
const token=()=>class{};
const ctx={System,HexCoord:{PIXEL_X_SCALE:1,PIXEL_Y_SCALE:1,HEX_PIXEL_SIZE:1,fromPixel:()=>({column:2,row:3})},AttributesComponent:token(),StateComponent:token(),BuffComponent:token(),TeamComponent:token(),SkillComponent:token(),PositionComponent:token(),RenderComponent:token(),ProjectileComponent:token(),AttackSystem:class{},GEM:{UnitState:{Dead:9}},BattleInnerEvent:{Damage:'damage',Heal:'heal'},BattleEventManager:{PROJECTILE_IMPACT:'impact',Ins:{event:e=>trace.push(e)}},BattleConfigManager:{Ins:{getSkill:()=>({id:40050201})}},BuffEffectResolver:{calcLifePerTick:()=>5}};
ctx.AttackSystem.calcProjectileStep=x=>x;
vm.createContext(ctx);
function load(name){const start=code.indexOf('class '+name+' '),end=code.indexOf('__name('+name+',',start);assert(start>=0&&end>start);vm.runInContext(code.slice(start,end)+'\nglobalThis.Exported='+name,ctx);return ctx.Exported;}
const Projectile=load('ProjectileSystem'),Damage=load('DamageSystem'),Death=load('DeathSystem'),Buff=load('BuffSystem'),SkillProjectile=load('SkillProjectileUtil'),CastBase=load('SkillCastBase');
const world={time:1,eventBus:{on:(e,f)=>listeners[e]=f,event:(e,d)=>{trace.push('enqueue-'+e);listeners[e]?.(d);}},getEntityById:()=>null};
const damage=new Damage(world);damage.init();damage.applyDamage=()=>{trace.push('apply-damage');hp.currentHp=0;};damage.applyHeal=()=>trace.push('apply-heal');
const hp={currentHp:1},state={currentState:0},entity={active:true,getComponent:key=>key===ctx.AttributesComponent?hp:key===ctx.StateComponent?state:null};
const p=Object.create(Projectile.prototype);p.world=world;p._collectDropTargets=()=>{trace.push('query');return [entity];};p._settleTargetOnce=()=>world.eventBus.event('damage',{});p._createZone=()=>trace.push('create-zone');p._applySkillBuffs=()=>trace.push('apply-drop-buffs');
p._settleDropImpact({lastTargetX:0,lastTargetY:0,impactEffect:'flower-hit',skillId:40050201,zoneEffect:'flower-zone'},8);
assert.deepStrictEqual(trace,['impact','query','enqueue-damage','create-zone']);
damage.update(1/60);
const death=Object.create(Death.prototype);death.world=world;death.getEntitiesWith=()=>[entity];death.killEntity=()=>trace.push('death');death.update(1/60);
assert.deepStrictEqual(trace,['impact','query','enqueue-damage','create-zone','apply-damage','death']);
trace.length=0;
const buffData={buffs:[{endSimTime:1,nextTickTime:0,tickInterval:1,source:1,origin:0}],debuffs:[],dirty:false},buffState={currentState:0,stunTimer:0,silenceTimer:0};
const bEntity={getComponent:key=>key===ctx.BuffComponent?buffData:key===ctx.StateComponent?buffState:hp};
ctx.BuffComponent.recalcKey=()=>0;
const buff=Object.create(Buff.prototype);buff.world=world;buff.getEntitiesWith=()=>[bEntity];buff.applyBuffEffects=()=>trace.push('apply-attributes');buff.updateDebuffState=()=>trace.push('control-update');
buff.update(1/60);
assert.deepStrictEqual(trace,['enqueue-heal','apply-attributes','control-update']);assert.strictEqual(buffData.buffs.length,0);
const configs=[];const spawner={createProjectileEntity:(source,target,config)=>{configs.push(config);return {id:configs.length};}};
const caster={id:1,getComponent:key=>key===ctx.AttributesComponent?{heroId:3002,getTotalAttackSpeed:()=>1}:key===ctx.StateComponent?{}:null};
ctx.SkillEffectResolver={resolveEntries:x=>x||[]};
SkillProjectile.spawn({getSystem:()=>spawner},caster,{id:30020201,projectileTrajectory:2,projectileCount:3,mergeProjectileHit:1,projectileSpeed:500,buffIds:[5001]},[{id:2,active:true}]);
assert.deepStrictEqual(configs.map(c=>c.settleDamage),[true,false,false]);assert(configs.every(c=>c.applyBuffs===undefined));
const sync=Object.create(CastBase.prototype);sync.deferToNextFrame();assert.deepStrictEqual([sync.takeStartSyncFlag(),sync.takeStartSyncFlag(),sync.takeStartSyncFlag()],[1,2,0]);
const World=load('World'),snapshotWorld=Object.create(World.prototype),seen=[];
snapshotWorld.time=0;snapshotWorld.entities=[];let spawned=false;
snapshotWorld.systems=[{enabled:true,requiredMask:0,_prefetchedEntities:null,update(){if(!spawned){snapshotWorld.entities.push({active:true,compMask:1});spawned=true;}}},{enabled:true,requiredMask:1,_prefetchedEntities:[],update(){seen.push(this._prefetchedEntities.length);}}];
snapshotWorld.update(1/60);snapshotWorld.update(1/60);assert.deepStrictEqual(seen,[0,1]);
const EventBus=load('EventBus'),originalBus=new EventBus(),delivery=[];
originalBus.on('Damage',data=>delivery.push(data));const request={targetEntityId:2,damage:10};originalBus.event('Damage',request);
assert.strictEqual(delivery[0],request);assert.strictEqual(delivery.length,1);assert.strictEqual(originalBus.listeners.size,1);
const expected={TargetingSystem:10,ZoneSystem:10,BuffSystem:15,MoveSystem:20,SkillSystem:25,SkillCastManager:26,AttackSystem:30,ProjectileSystem:35,DamageSystem:50,DeathSystem:100};
for(const [name,priority]of Object.entries(expected)){const from=code.indexOf('class '+name+' '),snippet=code.slice(from,from+500);assert(snippet.includes('this.priority = '+priority+';'),name+' priority changed');}
console.log('Original client methods verified: drop enqueue→zone→damage→death, Buff life→expiry→attributes, spawn-time merge flags, skill Buff omission, ultimate 1/2/0 sync and ten priorities.');
