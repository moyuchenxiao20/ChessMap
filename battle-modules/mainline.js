(() => {
window.buildSkillMainline=function(steps,d){
 const c=d.config,stages=[],base=[];let started=false,releasing=false;
 const hasProjectile=Number(c.projectileCount)>0||!!c.attackEffect;
 const definitions={
  unavailable:['入口未确认','当前导出配置未能建立这个角色的局内执行入口。'],
  wait:['等待行动','角色准备开始一次行动，先检查当前行动是否就绪。'],
  check:['检查施放条件','检查存活、控制和行动占用；主动技能还检查法力与冷却。'],
  target:[c.targetType==='自身'?'确定自身目标':c.type!=='普攻'&&(c.category==='治疗'||c.category==='增益')?'选择友军':'选择作用对象',c.targetType==='自身'?'本次技能作用于施法者自己。':c.type!=='普攻'&&(c.category==='治疗'||c.category==='增益')?'在'+String(c.buffRange||c.range)+'格范围内筛选友军，'+(c.targetType==='AoeWithoutSelf'?'排除自己，':'')+'按距离选择至多'+String(c.maxTargets||'配置数量')+'名。':d.reasons.target||'按技能规则筛选本次作用对象。'],
  start:[c.type==='普攻'?'开始普攻':'扣蓝并起手',c.type==='普攻'?'记录普攻目标与动作计时，并增加普攻回能。':'消耗'+String(c.mpCost||0)+'法力，设置'+String(c.cooldown==null?5:c.cooldown)+'秒冷却，进入施法起手。'],
  release:hasProjectile?['到达发射时刻','等待起手动作到达发射时刻；到点后创建并发射逻辑弹道，此处不判定命中或结算伤害。']:['到达效果时刻','等待动作到达命中或效果生成时刻，再执行本段效果。'],
  launch:['生成弹道','保存目标与轨迹数据，创建实际弹道实体。'],
  hit:[Number(c.dropOffsetY)>0?'落地与效果结算':'命中与效果结算',Number(c.dropOffsetY)>0?'落地查询范围，记录伤害请求；建立法阵后，本帧再统一结算伤害。':'到达命中条件后计算效果，通过内部事件总线交给结算系统处理。'],
  apply:['施加'+((d.buffs||[]).filter(b=>!b.unresolved).map(b=>b.name).join('、')||'状态'),'给实际作用对象创建状态实例，保存来源和到期时间。'],
  zone:['建立持续区域','建立区域并在后续更新中检测成员进出，维护对应状态。'],
  active:[c.category==='治疗'?'持续治疗生效':c.category==='增益'?'增益生效':'状态效果生效','状态系统更新有效属性、控制或周期效果。'],
  returning:['返程与回收','返程检测沿途敌人；抵达施法者后通知回收、附加回收状态并清理弹道。']
 };
 function push(key,i){const last=stages.at(-1);if(last?.key===key)last.indices.push(i);else stages.push({key,title:definitions[key][0],summary:definitions[key][1],indices:[i],synthetic:false});}
 steps.forEach((t,i)=>{
  if(t.kind==='unreachable'){push('unavailable',i);return;}
  if(!started&&t.method!=='AttackSystem.update'){base.push(i);return;}
  started=true;
  let key;
  if(t.phase==='返程抵达帧'||t.phase==='去程到达后的返程帧')key='returning';
  else if(t.phase==='回收后的下一帧'||t.phase==='落地后的下一帧'||t.phase==='后续帧 · 状态更新')key='active';
  else if(t.module==='zone')key='hit';
  else if(t.module==='buffFactory')key='apply';
  else if(t.kind==='settle'||t.kind==='death'||t.kind==='enqueue'||t.kind==='transfer'||t.kind==='receive'||t.module==='formula'||t.module==='projectile'||t.module==='area'||t.method==='BattleController.checkBattleEnd')key='hit';
  else if(t.module==='events')key=stages.at(-1)?.key||'release';
  else if(t.method==='SkillSystem.getSkillTargets'||t.module==='attack'&&t.kind==='query')key='target';
  else if(t.method==='SkillSystem.castSkill'&&t.kind==='start'||t.method==='AttackSystem.startAttack'||t.method==='SkillCastManager.start')key='start';
  else if(t.method==='AttackSystem.createProjectileEntity'||t.title==='生成 ProjectileComponent'||t.title==='生成时标记结算资格')key='launch';
  else if(t.phase==='后续技能释放帧'||t.phase==='后续大招更新帧'||t.phase==='后续普攻阶段帧'||t.phase==='普攻命中帧'){key='release';releasing=true;}
  else if(t.module==='attack'&&t.method==='AttackSystem.update'&&t.kind==='guard')key='wait';
  else key=releasing?'release':'check';
  // Entity creation belongs to launch even though AttackSystem owns it.
  if(t.title==='生成 ProjectileComponent')key='launch';
  push(key,i);
 });
 const durations=(d.buffs||[]).filter(b=>!b.unresolved&&Number(b.duration)>0).map(b=>Number(b.duration));
 if(durations.length&&steps.some(t=>t.module==='buffFactory')&&!steps.some(t=>t.kind==='unreachable'))stages.push({key:'expiry',title:'到期或移除',summary:'状态达到到期时间或满足提前移除条件后，由 BuffSystem 移除并重新计算属性。',indices:[],synthetic:true,conditional:true,modules:['status','buffResolver'],duration:Math.max(...durations)});
 stages.forEach((s,i)=>{s.number=i+1;s.modules=s.modules||[...new Set(s.indices.flatMap(j=>[steps[j].module,...Object.keys(steps[j].responses||{})]))];});
 stages.base=base;return stages;
};
window.buildDisplayOperations=function(steps,indices,stages,d){
 const output=[];
 const hasProjectile=Number(d.config.projectileCount)>0||!!d.config.attackEffect;
 const labels={wait:['等待行动','角色准备行动，检查行动状态和攻击间隔。'],check:['检查施放条件','检查控制、行动占用、法力和冷却是否允许本次施放。'],target:['选择作用对象','按本技能的阵营、范围和排序规则选定作用对象。'],start:['开始施放','记录本次目标，扣除主动技能所需法力并进入起手。'],release:hasProjectile?['到达发射时刻','等待起手动作到达发射时刻；到点后开始创建逻辑弹道，此处还没有命中或伤害结算。']:['到达效果时刻','等待动作到达命中或效果生成时刻，再执行本次效果。'],launch:['生成弹道','创建逻辑弹道，记录起点、目标、轨迹和速度；随后才由弹道系统持续更新飞行与命中。'],detect:['检测沿途敌人','更新飞行位置，查询这段路径经过的格子与有效敌人。'],dedup:['排除重复命中','按当前去程或返程名单去重，避免同一段飞行重复命中。'],calc:['计算命中效果','按本技能效果条目及来源、目标当前属性计算效果值。'],request:['转交效果请求','发送方通过 eventBus 将请求交给 DamageSystem，接收后保存待结算。'],settle:['统一结算效果','轮到 DamageSystem 更新时处理请求，更新实际生命和护盾，并通知表现端。'],death:['检查是否阵亡','检查结算后的生命值；确认阵亡后清理状态、占位和行动。'],terminal:['有死亡时检查胜负','仅在确认死亡并发出死亡事件后，检查是否达到战斗结束条件。'],zone:['建立法阵','落地命中请求发出后创建区域，后续更新检测成员进出。'],apply:['施加状态','根据 Buff 定义创建状态，保存来源、承受者及到期时间。'],refresh:['更新状态效果','更新状态计时，重新计算状态提供的有效属性与控制。'],return:['回收弹道','返程抵达施法者后通知回收、处理回收状态并清理弹道。'],expiry:['移除到期状态','达到到期或提前移除条件时清理状态，并重算剩余有效属性。']};
 for(const i of indices){
  const t=steps[i],stage=stages.find(s=>s.indices.includes(i)),stageKey=stage?.key||'expiry';
  let key;
  if(t.kind==='unreachable')key='unavailable';
  else if(['wait','check','target','start','release','launch','apply'].includes(stageKey))key=stageKey;
  else if(t.kind==='enqueue'||t.kind==='transfer'||t.kind==='receive')key='request';
  else if(t.kind==='settle')key='settle';
  else if(t.kind==='death')key='death';
  else if(t.method==='BattleController.checkBattleEnd')key='terminal';
  else if(t.module==='zone')key='zone';
  else if(t.module==='buffFactory')key='apply';
  else if(t.title==='检查命中去重与结算标记'||t.title==='命中时检查斩杀')key='dedup';
  else if(t.module==='formula')key='calc';
  else if(['ProjectileSystem._notifyBoomerangReturn','ProjectileSystem._applyBoomerangReturnBuffs','ProjectileSystem._destroyProjectile'].includes(t.method))key='return';
  else if(t.module==='status'||t.module==='buffResolver')key=stageKey==='expiry'?'expiry':'refresh';
  else if(t.module==='events')key=output.at(-1)?.key||'detect';
  else key='detect';
  const previous=output.at(-1);
  if(previous&&previous.key===key&&previous.stageKey===stageKey){previous.indices.push(i);continue;}
  const copy=labels[key]||[t.title,t.work];
  output.push({key,stageKey,title:copy[0],summary:copy[1],indices:[i]});
 }
 for(const op of output){
  op.modules=[...new Set(op.indices.flatMap(i=>[steps[i].module,...Object.keys(steps[i].responses||{})]))];
  if(op.key==='calc'&&d.config.effects)op.summary='按本技能效果计算。'+(d.config.id==='30070201'?'回锋贯阵的基础伤害为马超当前攻击力的100%。':'数值和倍率见当前技能配置。');
  if(op.key==='request'&&d.config.category==='伤害'){op.title='转交伤害请求';op.summary='命中后，经 eventBus 把来源、目标和伤害值交给 DamageSystem 保存，等待本帧结算。';}
  if(op.key==='apply')op.summary=op.indices.map(i=>steps[i].work).filter((_,i)=>steps[op.indices[i]].module==='buffFactory').join(' ')||op.summary;
 }
 return output;
};
})();
