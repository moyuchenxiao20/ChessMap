// Conditional call paths, transcribed from bundle-a42b0.js. No synthetic battle values.
(() => {
const priorities={targeting:10,zone:10,status:15,move:20,cast:25,ultimate:26,attack:30,projectile:35,damage:50,death:100};
window.buildClientPlan=function(d,helpers){
 const c=d.config,readable=helpers.readableEffects,n=x=>Number(x||0),parts=x=>String(x||'').split(';').filter(Boolean);
 const basic=c.type==='普攻',ult=c.type==='满星',friendly=c.category==='治疗'||c.category==='增益',boom=c.projectileTrajectory==='回旋镖',drop=n(c.dropOffsetY)>0,support=basic&&d.clientHero?.job===3;
 const hasProjectile=n(c.projectileCount)>0||!!c.attackEffect;
 const result=[],issues=[],branches=[];let phase='尝试行动帧',caller='AttackSystem.update',stage=30,hasQueue=false,created=false;
 const names=ids=>parts(ids).map(id=>{const b=(d.buffs||[]).find(b=>b.id===id);return b?b.name+'（'+id+'）':id;}).join('、');
 function add(module,title,work,method,options={}){
  const t={module,title,work,judge:options.judge||work,pass:options.pass||'条件通过后继续对应调用。',fail:options.fail||'条件不满足则跳过此调用，等待后续更新。',event:options.event||title,visual:options.visual||'按当前状态与事件更新表现。',responses:options.responses||{},phase,caller,priority:stage,method,kind:options.kind||'call',guard:options.guard||'',
   dataNotes:{fixed:options.fixed||'技能 '+c.id+' 的缓存配置与对应执行规则。',record:options.record||'本次来源、目标、当前属性、状态和运行计时。',update:options.update||work}};
  result.push(t);return t;
 }
 function at(label,owner,priority){phase=label;caller=owner;stage=priority;}
 function buff(ids,target,method){
  if(!parts(ids).length)return;
  const missing=parts(ids).filter(id=>(d.buffs||[]).some(b=>b.id===id&&b.unresolved));
  add('buffFactory','创建'+target+'状态','按 '+names(ids)+' 创建实例，写入状态列表并标记 dirty。',method,{record:'状态来源、承受者、到期时刻、周期及当前状态列表。',update:'创建状态实例；盾值与人数快照在 BuffFactory.create 内计算。'});
  if(missing.length){issues.push('Buff '+missing.join('、')+' 缺少导出定义；BuffFactory.create 返回空，对应状态被跳过。');result.at(-1).work='跳过缺少定义的 Buff '+missing.join('、')+'；其余有效定义按实际列表处理。';}
  if(parts(ids).some(id=>(d.buffs||[]).some(b=>b.id===id&&!b.unresolved)))created=true;
 }
 function calculate(method){
  let work=c.effects?readable(c.effects)+'。':'按该调用的 fallbackToAttack 标记决定是否使用攻击力基准。';
  if(support)work='命中友方按治疗条目计算，命中敌方按伤害条目计算；没有对应条目时回退为攻击力基准。';
  else if(basic&&!/toId:(24|25|26|27|28)\b/.test(String(c.effects)))work='当前条目没有 resolveDamage 识别的伤害项，回退为攻击力基准伤害。';
  add('formula','计算命中效果值',work,method,{update:'返回伤害或治疗数值。'});
 }
 function requestDelivery(sent){
  return [
   {...sent,module:'bus',title:'eventBus 转交内部请求',work:'查找 Damage 或 Heal 的监听函数，并立即把请求交给 DamageSystem。',method:'EventBus.event',kind:'transfer',event:'内部请求已转交',responses:{},dataNotes:{fixed:'Damage / Heal 的监听登记。',record:'本次请求数据与对应监听函数。',update:'同步调用接收函数。'}},
   {...sent,module:'damage',title:'DamageSystem 保存待结算请求',work:'接收函数将请求追加到伤害或治疗列表，等待本帧 DamageSystem.update 统一处理。',method:'DamageSystem.init 注册的 Damage / Heal 回调',kind:'receive',event:'请求已保存，等待结算',responses:{},dataNotes:{fixed:'伤害、治疗请求接收规则。',record:'本次来源、目标、数值和技能ID。',update:'追加到 damageEvents 或 healEvents。'}}
  ];
 }
 function enqueue(method,healing=false,owner){
  const conditional=healing==='conditional';
  const sent=add(owner||(stage===35?'projectile':stage===30?'attack':stage===15?'status':ult?'ultimate':'cast'),'发出'+(conditional?'命中效果':healing?'治疗':'伤害')+'请求',conditional?'职业3命中友方时发出治疗请求，命中敌方时发出伤害请求。':'把本次'+(healing?'治疗':'伤害')+'的来源、目标和数值交给 World.eventBus。',method,{kind:'enqueue',update:'向内部事件总线发送本次请求。'});result.push(...requestDelivery(sent));hasQueue=true;
 }
 function settle(label=phase){
  if(!hasQueue)return;
  at(label,'DamageSystem.update',50);
  add('damage','本帧统一结算伤害与治疗','先处理 Damage 队列，再处理 Heal 队列；更新生命、护盾等数据，最后发布聚合结果。','DamageSystem.update',{kind:'settle',judge:'目标仍有效；按 applyDamage / applyHeal 检查免疫、减免、护盾和生命上限。',responses:{ui:'收到 DAMAGE_RESULT 后显示本次聚合伤害或治疗。',fx:c.damageEffect?'受击特效：'+c.damageEffect+'。':'按实际结算事件处理受击表现。'}});
  at(label,'DeathSystem.update',100);
  add('death','本帧末检查死亡','检查 currentHp ≤ 0；确认死亡后清理状态、占位与行动，发布 ENTITY_DEATH。','DeathSystem.update',{kind:'death',responses:{animation:'确认阵亡后切换死亡状态。',ui:'确认阵亡后移除角色对应显示。'}});
  add('init','死亡事件触发终局检查','BattleController 检查双方存活；达到结束条件时切换结算阶段、清理弹道并发布回合结束通知。','BattleController.checkBattleEnd',{guard:'仅当 DeathSystem 确认死亡并发布 ENTITY_DEATH',judge:'只有 ENTITY_DEATH 被发布时调用此检查。',kind:'conditional'});
  hasQueue=false;
 }
 function buffUpdate(label='后续帧 · 状态更新'){
  if(!created)return;
  at(label,'BuffSystem.update',15);
  add('status','下一次 BuffSystem 更新','先处理生命周期效果，再检查到期；dirty 时重算状态属性，最后更新控制状态。','BuffSystem.update',{kind:'update',judge:'角色仍存活；状态实例有效或 dirty 为真。'});
  add('buffResolver','更新有效属性与控制','BuffSystem.applyBuffEffects 调用 BuffEffectResolver，重算增减益并汇总护盾。','BuffSystem.applyBuffEffects',{kind:'update',responses:{animation:'HeroUIRT 根据更新后的状态刷新角色表现。'}});
  const life=(d.buffs||[]).filter(b=>!b.unresolved&&(/toId:(22|30|31|32|33)\b/.test(String(b.effects))||n(b.tickInterval)>0));
  if(life.length){
   add('status','状态生命效果到期触发','now ≥ nextTickTime 时计算生命变化；有周期则推进下一跳，无周期则将下一跳设为 Infinity。','BuffSystem.processLifeEffect',{kind:'conditional',guard:'calcLifePerTick 返回非零',judge:'当前时刻达到 nextTickTime，且生命效果计算值非零。'});
   // processLifeEffect runs before dirty attribute recomputation in updateBuffList.
   const tick=result.pop();const insert=result.findLastIndex(t=>t.method==='BuffSystem.update');result.splice(insert+1,0,tick);
   const perTickQueue={...tick,module:'status',title:'记录待结算的持续效果',work:'记录本次持续伤害或治疗的目标与数值，等待本帧统一结算。',method:'BuffSystem.processLifeEffect',kind:'enqueue',event:'持续效果待结算',responses:{}};
   perTickQueue.title='发出持续伤害或治疗请求';perTickQueue.work='把本次持续效果的来源、目标和数值交给 World.eventBus。';
   result.splice(insert+2,0,perTickQueue,...requestDelivery(perTickQueue));hasQueue=true;
  }
  settle(label);
 }
 function projectileSpawn(){
  add('attack','生成 ProjectileComponent', '通过 AttackSystem.createProjectileEntity 创建弹道；'+(drop?'此时读取目标位置并固定落点，上方'+c.dropOffsetY+'像素生成。':boom?'保留来源引用和去返程名单。':'记录目标、速度、轨迹和各条启动延迟。'),basic?'AttackSystem._initProjectiles':'SkillProjectileUtil.spawn',{update:'新增弹道实体；回旋镖增加 pendingBoomerangCount。'});
  if(c.mergeProjectileHit==='是')add('projectile','生成时标记结算资格','每个目标的第1条弹道 settleDamage=true，其余为 false。','SkillProjectileUtil.spawn',{kind:'flag',update:'保存每条弹道的 settleDamage 标记。'});
  if(n(c.projectileCount)>1)branches.push({owner:'projectile',title:'多条弹道命中',when:'每条弹道分别到达自己的命中条件',method:basic?'AttackSystem._initProjectiles → ProjectileSystem.update':'SkillProjectileUtil.spawn → ProjectileSystem.update',text:c.mergeProjectileHit==='是'?'仅每个目标的第1条弹道提交结算请求。':basic?'各条分别请求结算；只有第1条普攻弹道 applyBuffs=true。':'各条分别请求结算；本生成分支没有设置 applyBuffs。'});
  branches.push({owner:'phase',title:'新弹道进入系统更新',when:'创建后的下一次 World 帧首预取',method:'World.update → System.getEntitiesWith',text:'系统使用帧首实体快照；本帧生成的弹道从后续帧进入 ProjectileSystem 更新。'});
 }
 function projectileHit(returning=false){
  const label=returning?'返程抵达帧':'后续弹道命中帧';at(label,'ProjectileSystem.update',35);
  add('projectile',returning?'返程路径检测':'更新轨迹并检查命中',returning?'追向施法者当前位置，使用独立返程名单，排除原锁定目标。':drop?'更新固定落点弹道，达到 dropHitY 时调用落地处理。':'更新目标位置和轨迹；目标失效按固定落点、穿透或回旋镖分支处理。','ProjectileSystem.update',{kind:'update',responses:{attackView:'按本条弹道当前位置更新 '+String(c.attackEffect||'弹道画面')+'。'},guard:returning?'返程实际命中其他敌人':'弹道仍有效并到达对应命中条件'});
  if(drop&&!returning){
   if(c.impactEffect)add('events','落点事件','先发布 PROJECTILE_IMPACT。','ProjectileSystem._settleDropImpact',{responses:{fx:'落点特效：'+c.impactEffect+'。'}});
   add('area','落地时查询范围','以固定落点为中心，按六边形格距 ≤ '+String(c.impactRadius||0)+' 查询当前有效敌人。','ProjectileSystem._collectDropTargets',{kind:'query',update:'生成落地命中名单。'});
  }else if(c.targetType==='直线'||boom){
   add('area','查询路径经过格','采样本次移动经过的格子，逐个检查有效敌人。','ProjectileSystem._settleGridPierce',{kind:'query'});
  }
  add('projectile','检查命中去重与结算标记','穿透按去程或返程名单去重；settleDamage=false 的弹道立即返回。','ProjectileSystem._settleTargetOnce',{kind:'guard',judge:'目标通过阵营、有效性和命中名单检查，settleDamage=true。'});
  if(n(c.executeHpPercent)>0){add('projectile','命中时检查斩杀','敌人当前生命严格低于 '+c.executeHpPercent+'% 时提交 isExecute 请求并直接返回；否则继续普通伤害。','ProjectileSystem._settleHit',{kind:'conditional',guard:'后续普通伤害步骤的条件：未触发斩杀'});branches.push({owner:'projectile',title:'斩杀成立分支',when:'命中前敌人当前生命严格低于 '+c.executeHpPercent+'%',method:'ProjectileSystem._settleHit',text:'直接提交 isExecute 伤害请求并返回；跳过普通伤害计算和该方法末尾附加状态。'});}
  calculate('ProjectileSystem._settleHit → SkillEffectResolver.resolveDamage / resolveHeal');enqueue('ProjectileSystem._settleHit',support?'conditional':false);
  if(basic){if(c.buffIds)buff(c.buffIds,'普攻命中目标','ProjectileSystem._applyNormalAttackBuffs');}
  else if(drop&&!returning){
   if(c.zoneEffect){
    add('zone','命中帧创建法阵','提交命中请求后创建区域实体；到期时间取关联 Buff 的最长持续时间。','ProjectileSystem._createZone',{kind:'create',responses:{fx:'收到 ZONE_START 后播放 '+c.zoneEffect+'。'},update:'记录区域中心、半径、来源、Buff引用与到期时间。'});
   }else buff(c.buffIds,'落地范围目标','ProjectileSystem._applySkillBuffs');
  }else if(c.buffIds){issues.push('该 SkillProjectileUtil.spawn 分支未设置 applyBuffs；非落地弹道命中不会据 buffIds 自动附加 '+names(c.buffIds)+'。');}
  if(!returning)settle(label);
 }
 function finalBranch(){
  const ending=basic?'AttackSystem.processAttackPhase / _finishAttack':ult?'SkillCastBase.update / _finishCastSkill':'SkillSystem.update';
  branches.push({owner:basic?'attack':ult?'ultimate':'cast',title:'收招与施放结束',when:boom?'回收标记被后续技能更新读到时':'起手、循环或收招计时达到结束条件时',method:ending,text:'按各自计时切换阶段并恢复行动；'+(boom?'回收后的属性状态由 BuffSystem 更新。':'与在飞弹道和持续状态分别更新。')});
  if(n(c.channelInterval)>0)branches.push({owner:ult?'ultimate':'cast',title:'持续攻击循环',when:'技能仍处于有效循环且间隔到期',method:ult?'SkillCastBase.update → DefaultUltimateSkill.onTick':'SkillSystem.executeChannelTick',text:'每 '+c.channelInterval+' 秒进入下一轮实际攻击；目标失效或循环结束时停止。'});
  if(c.finalBuffIds)branches.push({owner:'ultimate',title:'循环结束附加段',when:'runtime.elapsed ≥ duration 且 finalDone=false',method:'DefaultUltimateSkill.onFinal',text:'按 finalBuffIds='+c.finalBuffIds+' 执行结束段；目标和弹道分支由 onFinal 重新检查。'});
 }
 if(d.clientHero&&!d.clientHero.mounted){
  at('开战实体创建','BattleController.createChess',0);
  const reason=d.clientHero.exists?'该技能未被当前导出角色等级配置引用。':'当前导出 HeroConfig 没有该角色定义；运行时若同样缺失，createChess 返回空。';
  add('init','当前配置未接入局内执行',reason,'BattleController.createChess',{kind:'unreachable',pass:'保留技能表条目供核对。',fail:'没有可从当前配置进入的角色技能执行路径。'});
  result.branches=[];result.issues=[reason];result.forEach(t=>{t.sourceModule=t.module;t.frameLabel=t.phase+' · '+t.caller;t.sourceLink=t.method;});return result;
 }
 at('尝试行动帧','World.update',0);
 add('phase','推进时钟并预取实体','World 增加时间，先为各系统建立本帧实体列表，再按 priority 顺序更新。','World.update',{kind:'frame',record:'当前战斗时刻、系统列表与帧首实体快照。'});
 at('尝试行动帧','TargetingSystem.update',10);
 add('targeting','维护日常目标与朝向','按嘲讽、职业分支和可达目标更新 targetEntityId 与朝向。','TargetingSystem.update',{kind:'update'});
 at('尝试行动帧','BuffSystem.update',15);
 add('status','更新已有状态','先处理已有状态的生命效果、到期、属性与控制计时。','BuffSystem.update',{kind:'update'});
 at('尝试行动帧','MoveSystem.update',20);
 add('move','检查当前移动','按行动状态、目标和占位更新移动；已在攻击范围内时按对应分支停止或保留位置。','MoveSystem.update',{kind:'update'});
 at('尝试行动帧','SkillSystem.update',25);
 add('cast','推进技能冷却与已有施法计时','先减少 skillCooldown，处理 pendingHitTimer、pendingFireTimer 和已有施法阶段。','SkillSystem.update',{kind:'update'});
 at('尝试行动帧','AttackSystem.update',30);
 add('attack','检查本次行动入口','跳过阵亡和大招运行中的角色；已有普攻先推进阶段，否则检查攻击间隔与 canAttack。','AttackSystem.update',{kind:'guard'});
 add('action','检查 canAttack','检查控制、禁攻、当前施法、移动与未回收回旋镖等行动限制。','StateComponent.canAttack',{kind:'guard'});
 if(basic){
  add('cast','先尝试已装备主动技能','AttackSystem 优先调用 tryCastSkill；只有该尝试失败，才继续本次普攻分支。','SkillSystem.tryCastSkill',{kind:'conditional',guard:'已装备主动技能未能发动',judge:'此处查看普攻路径，进入条件为主动技能尝试返回 false。'});
  add('attack','选择普攻目标',support?'敌人多于1名且存在其他存活友军时，优先选择射程内受伤友军；否则选择敌人。':'按职业特殊分支、普攻射程与 maxAttackTargets 收集敌人。','AttackSystem.update',{kind:'query'});
  if(!support&&c.category==='治疗')issues.push('普攻实际按 heroJob 判定治疗：当前职业不是3，攻击敌人走伤害分支，技能分类“治疗”不改变这一判断。');
  add('attack','开始普攻并回能','保存目标，计算攻速缩放后的动作与命中时间，进入 Turn；此时增加普攻回能并限制到 maxMp。','AttackSystem.startAttack',{kind:'start',responses:{animation:'读取 attack 动作状态，播放转身与普攻起手。'},update:'保存攻击目标、阶段、计时；当前法力增加普攻回能。'});
  at('后续普攻阶段帧','AttackSystem.processAttackPhase',30);
  add('attack','推进 Turn 与 Windup','处理目标失效，再由 Turn 进入 Windup；到命中或发射时点执行对应分支。','AttackSystem.processAttackPhase',{kind:'update',judge:'目标仍有效，攻击阶段计时达到本次触发点。'});
  const instant=c.projectileTrajectory==='瞬发'&&!c.attackEffect;
  if(instant){
   at('普攻命中帧','AttackSystem.processAttackPhase',30);
   const count=n(c.projectileCount)||1;
   add('attack','执行瞬发命中','到命中点调用 executeAttackHit；后续段按攻击速度缩放后的间隔加入待命中列表。','AttackSystem.executeAttackHit',{kind:'hit'});
   calculate('AttackSystem.executeAttackHitForTargets → SkillEffectResolver');enqueue('AttackSystem.executeAttackHitForTargets',support?'conditional':false);buff(c.buffIds,'普攻命中目标','AttackSystem._applyNormalAttackBuffs');
   if(count>1)branches.push({owner:'attack',title:'后续 '+(count-1)+' 段命中',when:'_pendingHits 中的 remain 到期',method:'AttackSystem.update → executeAttackHitForTargets',text:'逐段再次校验目标并提交效果；后续段 applyBuffs=false。'});
   settle('普攻命中帧');
  }else {projectileSpawn();projectileHit();}
 }else{
  add('cast','进入主动技能尝试','由 AttackSystem 调用 SkillSystem.tryCastSkill。','SkillSystem.tryCastSkill',{kind:'call'});
  add('action','检查 canCast 与攻击占用','战斗未暂停，canCast=true 且当前没有正在普攻。','StateComponent.canCast',{kind:'guard'});
  add('cast','检查技能ID、冷却和法力','类型为普通技能或大招，冷却 ≤ 0，当前法力 ≥ '+String(c.mpCost||0)+'。','SkillSystem.tryCastSkill',{kind:'guard'});
  add('cast','取得施放入口目标',d.reasons.target,'SkillSystem.getSkillTargets',{kind:'query',judge:'入口目标列表非空。',fail:'目标列表为空则返回 false；本次技能不消耗法力。'});
  add('cast','扣除法力并设置冷却','扣除 '+String(c.mpCost||0)+' 法力，冷却设为 '+String(c.cooldown==null?5:c.cooldown)+' 秒，保存 castTargets。','SkillSystem.castSkill',{kind:'start',responses:{animation:'角色状态进入技能起手。'},update:'更新 currentMp、skillCooldown 和本次目标列表。'});
 if(/toId:(49|51)\b/.test(String(c.effects)))enqueue('SkillSystem.castSkill → resolveSelfHpLoss',false,'cast');
  if(ult){
   add('ultimate','创建大招运行实例','start 创建 DefaultUltimateSkill，设置起手与运行数据，发布 Start 事件。','SkillCastManager.start',{kind:'start',responses:{animation:'读取大招起手状态。'}});
   settle('尝试行动帧');
   at('后续大招更新帧','SkillCastManager.update',26);
   add('ultimate','处理起始同步与中断','死亡或非霸体受晕时中断；takeStartSyncFlag 的前两次非零返回会跳过 update 主体。','SkillCastManager.update',{kind:'guard'});
   add('ultimate','推进大招阶段与触发计时','起手、hitTime、循环和收招分别由 SkillCastBase.update 推进；到实际触发条件调用 _dealInRange。','SkillCastBase.update',{kind:'update',judge:'起始同步已结束，当前阶段到达命中或周期触发条件。'});
   add('ultimate','触发时重新选目标',friendly?'按 buffRange 或有效施放距离收集友军；AoeWithoutSelf 排除自己，再按 maxTargets 截取。':hasProjectile&&(c.targetType==='直线'||boom)?'收集范围内敌人，再按列差与行差绝对值之和选择最远者。':'按大招有效范围收集敌人，再按 maxTargets 截取。','DefaultUltimateSkill._dealInRange',{kind:'query'});
  }else{
   settle('尝试行动帧');
   at('后续技能释放帧','SkillSystem.update',25);
   add('cast',hasProjectile?'到达弹道发射时刻':'到达普通技能效果时刻',hasProjectile?'推进起手动作内的发射计时；到达发射时刻后创建逻辑弹道。此处尚未判定命中或结算伤害。':'推进动作内的释放或命中计时；到达对应时刻后执行即时效果。','SkillSystem.update',{kind:'update',judge:'待执行配置存在、计时到期，锁定目标仍有 active 对象。'});
  }
  const owner=ult?'ultimate':'cast';
  if(friendly){
   if(ult){buff(c.damageBuffIds,'施法者即时状态','SkillCastBase.applySelfDamageBuff');buff(c.selfBuffIds,'施法者自身','DefaultUltimateSkill._applyBuffsToFriendly');}
   buff(c.buffIds,'作用对象',''+(ult?'DefaultUltimateSkill._applyBuffsToFriendly':'SkillSystem.executeBuffSkill'));
   if(!ult&&c.targetType==='AoeWithoutSelf')buff(c.selfBuffIds,'施法者自身','SkillSystem.executeBuffSkill → applySelfBuffsToCaster');
   add('events','发布施法阶段事件','本段处理完后发布 CAST_SKILL_PHASE。',ult?'SkillCastBase.broadcastCastSkill':'SkillSystem.executePendingSkill',{responses:{ui:'处理本次施放阶段事件。'}});
  }else{
   // For ultimate non-projectile-config branches, dealHitTo prioritizes buffIds.
   if(ult&&!hasProjectile&&c.buffIds){buff(c.damageBuffIds,'施法者即时状态','SkillCastBase.applySelfDamageBuff');buff(c.buffIds,'命中对象','SkillCastBase.dealHitTo');}
   else{
    if(ult)buff(c.damageBuffIds,'施法者即时状态','SkillCastBase.applySelfDamageBuff');
    if(!boom&&c.category==='伤害')buff(c.selfBuffIds,'施法者自身',ult?'DefaultUltimateSkill._applyUltimateSelfBuffsOnce':'SkillSystem._applySelfBuffs');
    const spawn=hasProjectile||ult&&n(c.projectileSpeed)>0;
    if(spawn&&c.category==='伤害'){
     projectileSpawn();add('events','发布本次施法阶段','弹道生成后发布 CAST_SKILL_PHASE。',ult?'SkillCastBase.broadcastCastSkill':'SkillSystem.executePendingSkill',{responses:{ui:'处理阶段事件。'}});projectileHit();
    }else{
     calculate(ult?'SkillCastBase.dealHitTo → SkillEffectResolver':'SkillSystem.executeAttackSkill / executeDebuffSkill');enqueue(ult?'SkillCastBase.dealDamage':'SkillSystem.executeAttackSkill / executeDebuffSkill');buff(c.buffIds,'命中目标',ult?'SkillCastBase.dealHitTo':'SkillSystem.applyBuffToTarget');
     add('events','发布本次施法阶段','即时效果请求和状态创建后发布 CAST_SKILL_PHASE。',ult?'SkillCastBase.broadcastCastSkill':'SkillSystem.executePendingSkill',{responses:{ui:'处理阶段事件。'}});settle(phase);
    }
   }
  }
 }
 if(drop&&c.zoneEffect){
  at('落地后的下一帧','ZoneSystem.update',10);
  add('zone','下一帧检测法阵进出','ZoneSystem 在本帧早于 BuffSystem 更新；进入时创建状态，离开或过期时按重叠覆盖移除。','ZoneSystem.update',{kind:'update'});
  buff(c.buffIds,'当前区域成员','ZoneSystem._applyBuffs');buffUpdate('落地后的下一帧');
 }else if(boom){
  at('去程到达后的返程帧','ProjectileSystem.update',35);
  add('projectile','开始返程','设置 returning=true；清空返程名单并将最初锁定目标加入排除名单。','ProjectileSystem._startBoomerangReturn',{kind:'flag'});
  projectileHit(true);
  at('返程抵达帧','ProjectileSystem.update',35);
  add('projectile','回到施法者并通知回收','更新返程，回到有效施法者后设置回收标记。','ProjectileSystem._notifyBoomerangReturn',{kind:'conditional',guard:'返程抵达且施法者仍有效',responses:{attackView:'结束本条返程弹道。'}});
  buff(c.selfBuffIds,'回收后的施法者','ProjectileSystem._applyBoomerangReturnBuffs');
  add('projectile','销毁弹道并释放回收占用','回收状态处理后销毁弹道，释放 pendingBoomerangCount。','ProjectileSystem._destroyProjectile',{kind:'cleanup'});
  settle('返程抵达帧');
  buffUpdate('回收后的下一帧');
 }else buffUpdate();
 finalBranch();
 result.branches=branches;result.issues=[...new Set(issues)];
 result.forEach(t=>{t.sourceModule=t.module;t.frameLabel=t.phase+' · '+t.caller;t.sourceLink=t.method;});
 return result;
};
window.clientSystemOrder=priorities;
})();
