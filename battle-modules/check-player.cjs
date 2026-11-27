const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/角色战斗能力图谱.html','utf8');
const nodes=new Map();let tick=null;
class Element{
 constructor(){this.children=[];this.dataset={};this.value='';this.style={};this.attributes={};this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,v)=>v?this.classes.add(c):this.classes.delete(c)};}
 getBoundingClientRect(){return {left:0,top:0,right:200,bottom:80,width:200,height:80};} set id(v){this._id=v;nodes.set(v,this);}get id(){return this._id;}
 append(...items){this.children.push(...items);}add(item){this.children.push(item);if(!this.value)this.value=item.value;}
 replaceChildren(){this.children=[];this.value='';}setAttribute(k,v){this.attributes[k]=v;}removeAttribute(k){delete this.attributes[k];}
}
const document={getElementById:id=>{if(!nodes.has(id)){if(!html.includes('id="'+id+'"'))throw Error('Missing '+id);nodes.set(id,new Element());}return nodes.get(id);},createElementNS:()=>new Element(),createElement:()=>new Element()};
const context={document,window:{addEventListener(){}},localStorage:{getItem(){return null;},setItem(){}},Option:function(t,v){this.text=t;this.value=v;},setInterval:f=>{tick=f;return 1;},clearInterval:()=>{tick=null;}};
for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(match[1],context);
const role=nodes.get('role'),skill=nodes.get('skill');let views=0,steps=0;
for(const option of role.children){role.value=option.value;role.onchange();for(const item of [...skill.children]){skill.value=item.value;skill.onchange();const plan=context.window.battlePlayerCheck.build(role.value,skill.value,context.window.characterData[role.value][skill.value]);for(const step of plan){if(!context.window.battlePlayerCheck.specs[step.module])throw Error('Unknown module');for(const k of ['judge','pass','fail','event','visual'])if(!step[k])throw Error('Missing '+k);}for(const button of nodes.get('sequence').children){button.onclick();if(!nodes.get('judge').textContent)throw Error('Missing judgment');steps++;}nodes.get('sequence').children[0].onclick();nodes.get('play').onclick();let iterations=0;while(tick&&iterations++<100)tick();if(tick)throw Error('Playback did not finish');if(nodes.get('play').disabled&&!plan.some(t=>t.kind==='unreachable'))throw Error('Play did not unlock');if(plan.some(t=>t.kind==='unreachable')&&(!nodes.get('play').disabled||!nodes.get('play-status').textContent))throw Error('Unavailable route must explain disabled playback');nodes.get('sequence').children[0].onclick();nodes.get('play').onclick();let repeat=0;while(tick&&repeat++<100)tick();if(tick)throw Error('Replay failed');views++;}}
console.log(`Passed ${views} skill views and ${steps} step details, single Play completion, replay, step selection and module validation.`);
const records=Object.entries(context.window.characterData).flatMap(([role,skills])=>Object.entries(skills).map(([kind,d])=>({role,kind,d})));
const planFor=(id,fixture=false)=>{const x=records.find(x=>String(x.d.config.id)===id);const d=fixture?{...x.d,clientHero:{exists:true,mounted:true,job:1}}:x.d;return context.window.battlePlayerCheck.build(x.role,x.kind,d);};
for(const x of records){
 const p=context.window.battlePlayerCheck.build(x.role,x.kind,x.d);let frame='',priority=-1;
 if(!x.d.clientHero.mounted){if(p.length!==1||p[0].kind!=='unreachable'||!p.issues.length)throw Error('Unmapped exported configuration must stop at entry check');continue;}
 for(const t of p){
  for(const field of ['frameLabel','method','kind','dataNotes'])if(!t[field])throw Error('Missing temporal metadata '+x.d.config.id+' '+field);
  if(t.phase!==frame){frame=t.phase;priority=-1;}
  if(t.priority<priority)throw Error('Frame priority runs backward '+x.d.config.id+' '+t.title);
  priority=t.priority;
  if(t.kind==='settle'){
   const queued=p.slice(0,p.indexOf(t)).some(a=>a.kind==='enqueue'&&a.phase===t.phase);
   if(!queued)throw Error('Settlement without same-frame queued request '+x.d.config.id);
  }
 }
 if(p[0].method!=='World.update')throw Error('Missing world frame start');
 if(!p.branches.some(b=>b.title==='收招与施放结束'))throw Error('Missing independent recovery branch');
 if(p.some(t=>t.title==='结束本次施放'))throw Error('Recovery incorrectly forced after impact');
 if(x.d.config.type!=='普攻'&&!p.some(t=>t.method==='SkillSystem.tryCastSkill'))throw Error('Missing nested SkillSystem entry');
}
const flower=planFor('40050201');
const firstQueue=flower.findIndex(t=>t.kind==='enqueue'),zone=flower.findIndex(t=>t.method==='ProjectileSystem._createZone'),firstSettlement=flower.findIndex(t=>t.kind==='settle'),zoneUpdate=flower.findIndex(t=>t.method==='ZoneSystem.update');
if(!(firstQueue<zone&&zone<firstSettlement&&firstSettlement<zoneUpdate))throw Error('Incorrect drop enqueue / create zone / settle / later zone update order');
const flowerBuff=flower.findIndex(t=>t.method==='ZoneSystem._applyBuffs');
if(flowerBuff<=zoneUpdate)throw Error('Zone Buff before membership check');
const spear=planFor('30070301');
if(spear.findIndex(t=>t.method==='ProjectileSystem._applyBoomerangReturnBuffs')<=spear.findIndex(t=>t.method==='ProjectileSystem._notifyBoomerangReturn'))throw Error('Return Buff before return notification');
if(!planFor('40030201',true).issues.some(s=>s.includes('applyBuffs')))throw Error('Ignored skill Buff reference not flagged');
const bleed=planFor('40030101',true);
if(bleed.findIndex(t=>t.kind==='enqueue')>=bleed.findIndex(t=>t.method==='AttackSystem._applyNormalAttackBuffs'))throw Error('Normal attack Buff must follow enqueue');
if(bleed.findIndex(t=>t.method==='AttackSystem._applyNormalAttackBuffs')>=bleed.findIndex(t=>t.kind==='settle'))throw Error('Normal attack Buff must precede settlement');
const ul=planFor('30070301');
if(!ul.some(t=>t.method==='SkillCastManager.update'&&t.work.includes('前两次')))throw Error('Ultimate start sync missing');
role.value=records.find(x=>x.d.config.id==='30070301').role;role.onchange();skill.value=records.find(x=>x.d.config.id==='30070301').kind;skill.onchange();
const node=nodes.get('node-cast'),pager=nodes.get('pager-cast'),shell=nodes.get('shell-cast'),position=nodes.get('position').textContent;
if(!shell.children.includes(pager)||node.children.includes(pager))throw Error('Folder tabs must stay outside');
const initial=node.children[1].textContent;pager.children[2].onclick({stopPropagation(){}});
if(node.children[1].textContent===initial||nodes.get('position').textContent!==position)throw Error('Independent module paging failed');
pager.children[0].onclick({stopPropagation(){}});
if(node.children[1].textContent!==initial)throw Error('Previous tab failed');
console.log('Client frame order, enqueue/settle separation, drop/return/Buff ordering, independent recovery and folder tabs passed.');
// Reproduce switching from a saved/unavailable character to a playable one.
role.value='关羽';role.onchange();
if(!nodes.get('play').disabled||!nodes.get('play-status').textContent.includes('HeroConfig'))throw Error('Unavailable route explanation missing');
nodes.get('play').onclick();if(tick)throw Error('Blocked route must not start a fake timer');
role.value=records.find(x=>x.d.config.id==='30070301').role;role.onchange();
if(nodes.get('play').disabled||nodes.get('play-status').textContent)throw Error('Switching to mounted role did not restore Play');
const positionBeforePlay=nodes.get('position').textContent;
nodes.get('play').onclick();if(!tick)throw Error('Play did not start timer');tick();
if(nodes.get('position').textContent===positionBeforePlay)throw Error('Play did not advance visible progress');
let frames=0;while(tick&&frames++<100)tick();
if(tick||nodes.get('play').disabled)throw Error('Play did not complete after switching role');
if(!nodes.get('client-branches').children.length)throw Error('Independent branch descriptions were not rendered');
console.log('Unavailable-route explanation, mounted-role recovery, visible progress and completion passed.');
let requestCount=0;
for(const record of records){
 const plan=context.window.battlePlayerCheck.build(record.role,record.kind,record.d);
 plan.forEach((step,i)=>{
  if(step.kind!=='enqueue')return;requestCount++;
  const relay=plan[i+1],receiver=plan[i+2];
  if(relay?.module!=='bus'||relay.kind!=='transfer'||receiver?.module!=='damage'||receiver.kind!=='receive')throw Error('Internal request must go sender → eventBus → receiver');
  if(step.phase!==relay.phase||step.phase!==receiver.phase||step.priority!==receiver.priority)throw Error('EventBus must synchronously deliver in sender update');
 });
}
if(!requestCount)throw Error('No request route checked');
if(planFor('30010201').some(t=>t.module==='bus'))throw Error('Zhen Jun Xin Buff creation must not traverse internal damage bus');
if(!nodes.has('node-bus')||!context.window.battlePlayerCheck.specs.bus)throw Error('World eventBus node missing');
console.log('Internal eventBus node and '+requestCount+' synchronous sender/relay/receiver paths verified.');
for(const x of records){
 const plan=context.window.battlePlayerCheck.build(x.role,x.kind,x.d),stages=context.window.battlePlayerCheck.mainline(plan,x.d);
 const covered=[...stages.base,...stages.flatMap(s=>s.indices)];
 if(covered.length!==plan.length||covered.some((n,i)=>n!==i))throw Error('Mainline lost or reordered client calls '+x.d.config.id);
 if(stages.some(s=>s.synthetic&&!s.conditional))throw Error('Lifecycle stages must be conditional');
}
const heart=records.find(x=>x.d.config.id==='30010201');
const heartPlan=planFor('30010201'),heartStages=context.window.battlePlayerCheck.mainline(heartPlan,heart.d);
if(heartStages.map(s=>s.title).join('|')!=='等待行动|检查施放条件|选择友军|扣蓝并起手|到达效果时刻|施加激励|增益生效|到期或移除')throw Error('Zhen Jun Xin should expose eight readable phases');
role.value=heart.role;role.onchange();skill.value=heart.kind;skill.onchange();
if(nodes.get('mainline').children.length!==8)throw Error('Eight mainline cards missing');
if(!html.includes('<section id="architecture">')||html.includes('id="internal-details"'))throw Error('Full module map layout not restored');
if(nodes.get('mainline').children.some(b=>b.attributes['aria-pressed']==='true'))throw Error('No phase should be selected by default');
nodes.get('play').onclick();let allTicks=0;while(tick&&allTicks++<100)tick();
if(allTicks!==Math.max(1,nodes.get('sequence').children.length-1)||!nodes.get('position').textContent.startsWith('全部流程'))throw Error('Unfiltered Play must run every raw client step');
nodes.get('mainline').children[1].onclick();
const phase=heartStages[1],allowed=new Set(phase.modules);
for(const [id]of Object.entries(context.window.battlePlayerCheck.specs)){
 if(!allowed.has(id)&&(nodes.get('node-'+id).classes.has('visited')||nodes.get('node-'+id).classes.has('current')||nodes.get('node-'+id).classes.has('involved')))throw Error('Highlight leaked from another phase: '+id);
}
for(const path of nodes.get('flow-overlay').children){const from=path.attributes['data-from'],to=path.attributes['data-to'];if(from&&(!allowed.has(from)||!allowed.has(to)))throw Error('Arrow leaked from another phase');}
if(nodes.get('sequence').children.filter(b=>!b.hidden).length!==1)throw Error('Visible steps must match selected phase');
nodes.get('play').onclick();let phaseTicks=0;while(tick&&phaseTicks++<100)tick();
if(phaseTicks!==1||!nodes.get('position').textContent.startsWith('阶段内'))throw Error('Selected-phase Play ran outside its steps');
if(!nodes.get('node-action').classes.has('visited'))throw Error('Earlier phase nodes must remain lit during playback');
nodes.get('mainline').children[1].onclick();
if(nodes.get('mainline').children.some(b=>b.attributes['aria-pressed']==='true')||!nodes.get('position').textContent.startsWith('全部流程'))throw Error('Second click must clear filter');
nodes.get('mainline').children[7].onclick();
if(nodes.get('sequence').children.length!==1||!nodes.get('step-title').textContent.includes('移除到期'))throw Error('Expiry phase must show its own conditional module steps');
nodes.get('play').onclick();let expiryTicks=0;while(tick&&expiryTicks++<10)tick();
if(expiryTicks!==1||!nodes.get('node-status').classes.has('visited')||!nodes.get('node-buffResolver').classes.has('visited'))throw Error('Expiry phase playback failed');
nodes.get('mainline').children[7].onclick();
if(nodes.get('sequence').children.length!==context.window.buildDisplayOperations(heartPlan,heartPlan.map((_,i)=>i).filter(i=>!heartStages.base.includes(i)),heartStages,heart.d).length)throw Error('Clearing expiry filter must restore complete client path');
console.log('Restored module layout, optional phase filtering, scoped arrows/highlights, per-step phase Play, full Play and expiry branch verified.');
nodes.get('mainline').children[0].onclick();
if(nodes.get('ord-attack').textContent!=='1')throw Error('First phase module must be numbered 1, not its global index');
if(!nodes.get('step-title').textContent.startsWith('01'))throw Error('Phase detail must start at 01');
const firstVisible=nodes.get('sequence').children.find(b=>!b.hidden);
if(!firstVisible.textContent.startsWith('1 '))throw Error('Phase step list must start at 1');
if(!nodes.get('node-phase').classes.has('background-support'))throw Error('World must keep its continuous support status when phase-filtered');
if(nodes.get('node-phase').classes.has('current'))throw Error('Background support must not pretend to be the currently called phase node');
nodes.get('mainline').children[0].onclick();
if(!nodes.get('step-title').textContent.startsWith('01'))throw Error('Whole-path numbering must restart at first global step');
console.log('Phase-local step numbers and persistent World support verified.');
const liubeiAttack=records.find(x=>x.d.config.id==='30010101');role.value=liubeiAttack.role;role.onchange();skill.value=liubeiAttack.kind;skill.onchange();
const attackPlan=planFor('30010101'),attackStages=context.window.battlePlayerCheck.mainline(attackPlan,liubeiAttack.d),hitStage=attackStages.findIndex(s=>s.key==='hit');
nodes.get('mainline').children[hitStage].onclick();
if(!nodes.get('runtime-role-phase').textContent.includes('持续调度')||!nodes.get('node-phase').classes.has('background-support'))throw Error('World support must persist in impact phase');
if(!nodes.get('node-bus').classes.has('visited')||nodes.get('node-bus').classes.has('background-support'))throw Error('eventBus must be phase-triggered, not continuous');
if(!nodes.get('node-init').classes.has('condition-gated')||!nodes.get('runtime-role-init').textContent.includes('确认死亡'))throw Error('BattleController terminal check must be visibly conditional');
if(!nodes.get('flow-overlay').children.some(p=>p.attributes['data-to']==='init'&&p.attributes['data-condition']==='确认死亡后'))throw Error('Terminal-check arrow requires a condition label');
console.log('Liu Bei impact phase distinguishes continuous World, request-triggered eventBus and death-triggered terminal check.');
for(const record of records){
 const plan=context.window.battlePlayerCheck.build(record.role,record.kind,record.d),stages=context.window.buildSkillMainline(plan,record.d);
 const indices=plan.map((_,i)=>i).filter(i=>!stages.base.includes(i)),operations=context.window.buildDisplayOperations(plan,indices,stages,record.d);
 if(JSON.stringify(operations.flatMap(o=>o.indices))!==JSON.stringify(indices))throw Error('Business grouping lost or reordered a client call');
}
const ma=records.find(r=>r.d.config.id==='30070201');role.value=ma.role;role.onchange();skill.value=ma.kind;skill.onchange();
const maPlan=planFor('30070201'),maStages=context.window.buildSkillMainline(maPlan,ma.d),maHit=maStages.findIndex(s=>s.key==='hit');nodes.get('mainline').children[maHit].onclick();
if(!maStages.some(s=>s.title==='到达发射时刻'&&s.summary.includes('不判定命中或结算伤害')))throw Error('Projectile skills must separate the action fire moment from later hit settlement');
if(nodes.get('sequence').children.length!==7)throw Error('Ma Chao hit phase should show seven business operations');
nodes.get('sequence').children[3].onclick();
if(nodes.get('client-calls').children.length!==3||!nodes.get('step-title').textContent.includes('转交伤害请求'))throw Error('Request send, eventBus and receiver must be one displayed operation with three inspectable calls');
if(nodes.get('node-projectile').classes.has('current')||nodes.get('node-bus').classes.has('current'))throw Error('Do not mark all phase modules as current at once');
console.log('Business-level display preserves calls; seven-step Ma Chao impact and expandable request internals verified.');
for(const id of ['projectile','bus','damage'])if(!nodes.get('shell-'+id).classes.has('is-expanded'))throw Error('Current request operation must expand its three modules');
for(const id of ['move','cast','ultimate','zone','status','death','formula'])if(nodes.get('shell-'+id).classes.has('is-collapsed'))throw Error('Previous readable module layout must remain expanded: '+id);
if(!nodes.get('client-calls').children.some?.(item=>item.textContent.includes('（伤害请求）'))&&
   !nodes.get('client-calls').children.some?.(item=>item.textContent.includes('（客户端内部调用）')))throw Error('Technical calls should include a Chinese explanation in parentheses');
if(!nodes.get('module-details').hidden)throw Error('Data and method details must be hidden before module inspection');
const currentEdges=nodes.get('flow-overlay').children.filter(p=>p.attributes['data-emphasis']==='current');
if(!currentEdges.some(p=>p.attributes['data-from']==='projectile'&&p.attributes['data-to']==='bus'&&p.attributes['data-step-label']==='发送效果请求'))throw Error('Current sender/bus interaction label missing');
if(!currentEdges.some(p=>p.attributes['data-from']==='bus'&&p.attributes['data-to']==='damage'&&p.attributes['data-step-label']==='转交请求'))throw Error('Current bus/receiver interaction label missing');
for(const p of nodes.get('flow-overlay').children.filter(p=>p.attributes['data-emphasis']==='history'))if(p.attributes.opacity!=='.10'||p.attributes['data-step-label'])throw Error('History edges must remain faint without labels');
nodes.get('node-bus').onclick();
if(nodes.get('module-details').hidden||!nodes.get('node-bus').classes.has('focus-inspected'))throw Error('Clicking a module must reveal its data and method details');
console.log('Focused three-module request view, restored readable modules, faint history and click-to-inspect details verified.');
