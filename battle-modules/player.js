(() => {
const data=window.characterData;
const specs={phase:['战斗调度','阶段 · 时间'],unit:['角色数据','生命 · 属性 · 位置'],action:['行动资格','控制 · 可行动状态'],resource:['资源与冷却','满蓝 · 消耗 · 冷却'],target:['目标选择','筛选 · 排序 · 锁定'],cast:['技能执行','实例 · 分段 · 起收招'],area:['空间范围','中心 · 方向 · 覆盖格'],projectile:['飞行物与弹道','发射 · 飞行 · 命中'],move:['技能位移','落点 · 占位'],zone:['持续区域','范围存在 · 进入离开'],link:['目标链接','成员 · 解除'],trigger:['条件与周期触发','监听 · 派生效果'],formula:['数值修正','加成 · 减伤 · 上限'],damage:['效果结算','伤害 · 治疗 · 护盾'],status:['状态管理','施加 · 到期 · 叠加'],death:['阵亡与判胜','清理 · 存活检查'],play:['表现调度','事件绑定 · 清理'],animation:['角色动画','起手 · 出手 · 收招'],fx:['特效与音效','飞行 · 命中 · 状态'],ui:['界面与记录','血蓝条 · 飘字 · 统计']};
Object.assign(specs,{config:['武将与技能定义','选敌 · 分段 · 参数'],effectConfig:['效果与状态定义','公式 · 持续 · 叠加'],visualConfig:['外显资源绑定','动作 · 特效 · 事件'],init:['对局初始化','阵容快照 · 生成角色'],victory:['本轮胜负判定','存活 · 超时 · 清场']});
const contextDescriptions={config:'向技能执行器提供普攻、技能、大招的选择规则与执行参数。',effectConfig:'向结算和状态模块提供数值、持续时间与叠加规则。',visualConfig:'把战斗事件关联到本角色的动画、特效和音效。',init:'进入本轮战斗前，载入双方阵容并初始化角色、位置与状态。',victory:'在规定的检查点根据存活与超时规则判定本轮结果。'};
Object.assign(specs,{config:['技能规则配置','打谁 · 打几次 · 用什么效果'],effectConfig:['效果参数配置','伤害多少 · 持续多久 · 如何叠加'],visualConfig:['动作特效配置','出手播什么 · 命中播什么'],action:['能否行动','存活？受控？能否攻击或施法？'],resource:['能否发动本次攻击或技能','普攻间隔 / 法力 / 冷却是否就绪'],target:['本次选谁','筛选合法目标，再按规则排序'],cast:['开始并组织本次施放','起手 → 释放 → 分段 → 结束'],phase:['战斗时间推进','提供普攻、弹道和状态计时'],unit:['角色当前数据','提供生命、属性、位置和阵营']});
Object.assign(contextDescriptions,{action:'检查角色是否存活，是否被眩晕或禁止本类行动。通过后再检查攻击或技能是否就绪。',resource:'普攻检查攻击间隔，技能检查法力和冷却。通过后才继续选目标和施放。',target:'根据本技能规则筛选和排序。例如马超选最远敌人，司马懿选范围内生命百分比最低的敌人。',cast:'记录这是哪一次施放，组织起手、释放、多段、打断和结束，并调用弹道或效果模块。',phase:'为整个战斗推进时间，决定普攻何时就绪、弹道何时到达、持续效果何时触发和结束。它贯穿整个执行过程。',unit:'供各节点读取施法者与目标的生命、属性、位置和阵营，并保存结算后的变化。它贯穿整个执行过程。'});
Object.assign(specs,{
 config:['武将技能模板','选敌规则 · 技能段落 · 效果引用'],effectConfig:['效果与状态模板','效果参数 · 持续时间 · 叠加规则'],visualConfig:['表现资源模板','动画 · 特效 · 音效 · 事件绑定'],
 init:['对局初始化器','阵容载入 · 实体创建 · 初始状态'],victory:['胜负判定器','阵营存活 · 超时 · 本轮结果'],
 phase:['战斗调度器','时间推进 · 到期任务 · 执行顺序'],unit:['战斗实体数据模型','属性 · 生命 · 位置 · 阵营'],action:['行动状态管理器','当前行动 · 控制限制 · 打断'],resource:['能量与冷却管理器','回能消耗 · 冷却 · 施放资格'],target:['目标选择与校验器','候选筛选 · 排序 · 目标失效'],cast:['技能执行管理器','施法实例 · 分段 · 效果调用'],
 area:['空间查询系统','格子几何 · 范围覆盖 · 单位查询'],projectile:['飞行物管理器','弹道实例 · 飞行更新 · 命中去重'],move:['寻路与位移系统','路径 · 占位 · 落点校验'],zone:['区域效果管理器','区域实例 · 进出检测 · 到期移除'],link:['目标关联管理器','链接成员 · 有效性 · 关系解除'],trigger:['效果触发管理器','事件条件 · 周期触发 · 防重复'],
 formula:['属性计算系统','属性来源 · 增减修正 · 叠加上限'],damage:['战斗结算系统','伤害 · 治疗 · 护盾 · 斩杀判定'],status:['Buff 状态管理器','状态实例 · 刷新叠层 · 到期移除'],death:['阵亡结算系统','死亡确认 · 占位释放 · 清理通知'],
 play:['表现调度器','事件分发 · 播放编排 · 中断清理'],animation:['角色动画状态机','动作切换 · 优先级 · 动画衔接'],fx:['特效与音效管理器','资源播放 · 挂点 · 持续与回收'],ui:['战斗界面与统计系统','血蓝条 · 飘字 · 状态图标 · 统计']
});
Object.assign(contextDescriptions,{
 formula:'汇总角色基础属性、羁绊和状态等数值来源，按规则计算增伤、减伤、易伤及其上限。计算结果交给战斗结算系统使用，实际扣血由结算系统负责。',
 damage:'接收效果请求，结合属性计算结果，按既定顺序处理伤害、治疗、护盾吸收和斩杀检查，更新实体数据并发出结算事件。',
 trigger:'监听规定的战斗事件与周期，校验来源、目标、冷却和次数条件，通过后发起效果请求。派生效果记录原始来源，按规则防止重复触发。',
 status:'维护 Buff 实例、来源、层数、剩余时间和周期。属性类状态向属性计算系统提供修正，行动限制类状态交给行动状态管理器执行。',
 phase:'统一推进战斗时间与到期任务，按确定的事件顺序调度普攻、施法、弹道更新和状态到期。',
 cast:'管理一次施法实例及其段落，依次调用选敌、空间查询、弹道或效果能力，负责本次施法的结束与打断。',
 area:'统一提供格子距离、覆盖形状和范围内单位查询。技能段落提供中心、方向、尺寸与查询时点。',
 unit:'保存战斗中角色的阵营、位置、生命、属性和状态引用，供其他模块读取与更新。',
 play:'接收施放、命中、结算和状态事件，调度角色动画、特效音效和界面反馈，处理播放中断与清理。'
});

const moduleNotes={
 config:['提供选敌、施放段落及效果引用。','读取技能ID与类型、选敌方式、射程和效果引用，供本次施放读取。具体技能行为由执行器调度。'],
 effectConfig:['定义数值来源、效果参数及状态周期。','读取Effect和Buff定义，提供取值基准、倍率、持续时间、层数和周期。状态实例由Buff管理器维护。'],
 visualConfig:['把战斗事件绑定到动作、特效和音效。','读取技能的弹道、循环、受击、落点与法阵资源，以及偏移、挂点和命中点配置，供表现系统播放。'],
 init:['从双方阵容创建本轮战斗实体。','读取阵容快照、属性与站位，建立战斗实体并初始化生命、资源和临时状态。输出本轮可运行战场。'],
 victory:['战斗结束时生成本轮结果，交给最终结算。','对局框架接收统一的终局状态，生成本轮胜负并触发结算。运行中的终局条件检测由框架统一处理，不串入每次技能播放。'],
 phase:['推进战斗时钟，按到期顺序调度任务。','读取战斗时间与待执行任务，调度普攻、施法段落、弹道更新和状态周期。输出到期调用，统一处理暂停与恢复。'],
 unit:['保存生命、资源、位置及状态引用。','保存施法者和目标的当前生命、属性、阵营、位置及状态引用。提供读写数据，具体效果如何计算由结算模块决定。'],
 action:['检查存活和控制限制，允许或中断行动。','读取角色存活、当前行动与控制限制，判断本类普攻或施法能否开始、继续或中断。输出行动许可或中断通知。'],
 resource:['检查普攻间隔、法力和技能冷却。','普攻读取攻击间隔，技能读取法力与冷却，判断是否就绪。按最终运行规则处理消耗、回能和返还。'],
 target:['筛选合法单位，排序后保留指定数量。','读取阵营、可选状态、距离、目标类型、排序与数量上限。输出本次锁定目标；范围命中与弹道碰撞另行判定。'],
 cast:['创建施法实例，按段落调用各效果能力。','读取技能规则并创建施法实例，编排起手、释放、循环和结束。调用选敌、弹道和结算模块，关联多段来源并处理打断。'],
 area:['根据中心与尺寸查询覆盖格和单位。','读取中心、朝向、范围尺寸、棋盘边界与单位位置，输出覆盖格或区域内单位。输出候选名单供技能规则进一步筛选。'],
 projectile:['更新弹道位置，生成分阶段命中请求。','创建弹道实例，按速度、轨迹及命中点更新位置。记录施法、目标与去返程阶段，生成命中请求并去重，飞行结束后回收。'],
 move:['求可行路径，校验落点并更新占位。','读取棋盘可通行格与占位，计算寻路或技能位移落点。冲突时按替代规则处理，完成后更新角色位置和格子占用。'],
 zone:['维护区域，按单位进出施加或移除效果。','保存区域中心、半径、来源与到期时间，检测单位进入和离开并请求状态变化。到期清理区域及其产生的效果。'],
 link:['保存关联目标，维护成员有效性。','保存一组关联单位和来源，检测成员失效并按规则解除关联。收到合格触发时提供成员列表，伤害由结算系统执行。'],
 trigger:['收到事件或到期信号后检查触发条件。','读取事件来源、目标、施法实例、计时和次数限制，判断是否发起效果请求。周期效果重复调度，同批去重规则在这里校验。'],
 formula:['按来源与叠加规则算出属性和修正量。','汇总基础属性和状态修正，按取值来源、倍率、叠加方式与上限输出有效属性或修正参数，交给战斗结算使用。'],
 damage:['应用伤害、治疗、护盾和斩杀结果。','读取效果参数、来源属性及目标状态，按规则检查免疫、护盾和斩杀，更新实际生命或护盾并发出结算结果。'],
 status:['管理状态实例、层数、周期和到期。','按Buff ID创建实例，保存来源、承受者、层数、周期和剩余时间。处理叠加、刷新与移除，并提供属性或行动限制。'],
 death:['确认死亡，释放占位并通知相关模块。','读取致命结算结果，确认单位死亡，终止按规则失效的行为并释放占位。通知表现、关联关系和胜负判定器。'],
 play:['接收表现事件，由下属模块分别响应。','这是表现层的职责入口。若项目有跨模块的播放编排、中断和清理，可由独立控制器承担；若各模块直接订阅事件，也可以共同实现。是否存在独立管理器尚未核对代码。'],
 animation:['按事件与优先级切换角色动作。','根据行动、受击与死亡事件选择动作，处理朝向、优先级和衔接，输出动画播放状态。'],
 fx:['按资源与挂点播放，结束后回收。','根据资源类型、挂点、偏移与作用对象创建特效音效。一次性资源播完回收，循环资源随技能或状态结束清理。'],
 ui:['更新血蓝条、状态图标、飘字和统计展示。','接收实际生命、资源和状态事件，刷新血蓝条、图标与飘字；统计面板展示数据层提供的统计结果。输出、承伤和治疗的累计计算归战斗数据统计职责。']
};
specs.play[0]='表现层事件入口';specs.ui[0]='战斗界面控制器';
for(const [id,note] of Object.entries(moduleNotes)){specs[id][1]=note[0];contextDescriptions[id]=note[1];}
function readableEffects(text,origin){
 return String(text||'').split(';').filter(Boolean).map(part=>{const get=key=>{const m=part.match(new RegExp(key+':\\s*(-?[0-9.]+)'));return m?Number(m[1]):0;};const id=get('toId'),v=get('toValue'),from=get('fromId');
 const names={12:'攻击力提高'+v+'%',14:'攻速提高'+v+'%',22:'每跳恢复最大生命的'+v+'%',23:'获得按来源换算的护盾',25:'造成施法者攻击力'+v+'%的伤害',30:'恢复施法者攻击力'+v+'%的生命',35:'停止普通攻击和索敌',40:'受到伤害降低'+v+'%',41:'造成伤害提高'+v+'%',44:'获得最大生命'+v+'%的护盾',45:'获得当前生命'+v+'%的护盾',50001:'普攻命中后对附近其它敌人造成'+v+'%攻击力的爆炸伤害',51001:'扣除自身当前生命的'+v+'%',56001:origin==='1'?'每跳流失来源攻击力'+v+'%的生命':'每跳流失最大生命'+v+'%的生命',57001:'受到伤害提高'+v+'%'};
 return (from===6?'每名计数范围内友军额外提供':'')+(names[id]||'执行配置效果'+id+'，参数'+v);
 }).join('；');
}
function skillWork(t,d){
 const c=d.config,n=v=>Number(v||0),label=c.name,cap=String(c.maxTargets)==='0'?'全部':String(c.maxTargets||'默认数量');
 const pick=()=>c.type==='普攻'&&String(c.id).startsWith('3007')?'按普攻规则选5格内1名敌人。':c.targetType==='自身'?'作用对象是自己。':c.targetLowestHp==='是'?'在'+c.range+'格内选生命百分比最低的'+cap+'名敌人。':c.projectileTrajectory==='回旋镖'?'按技能描述锁定最远敌人；距离排序的实际实现待核对。':(c.category==='增益'||c.category==='治疗'?'筛选友方':'筛选敌方')+'，范围'+String(c.range||'取当前攻击距离')+'格，目标上限'+cap+'；目标类型为'+c.targetType+'。';
 if(t.module==='action')return '先检查施放者是否存活、是否受控，以及当前动作能否切换到「'+label+'」；通过后才检查能量与冷却。';
 if(t.module==='resource')return c.type==='普攻'?'检查本次普攻间隔是否结束；多段命中共用这一次普攻行动。':'状态检查通过后，确认角色满足满蓝自动施法规则，且「'+label+'」所需'+String(c.mpCost||'未配')+'法力足够、'+String(c.cooldown||'未配')+'秒冷却结束，再选择目标。';
 if(t.module==='target')return t.title==='获取位置并确定目标点'?(Number(c.dropOffsetY)>0?'读取选中敌人当前位置并固定为本次落点；后续下落弹道不跟随敌人移动。':c.targetType==='自身'?'读取自己当前的位置，供范围计数和效果使用。':'取得来源与目标位置，保存本次方向、目标引用或位置快照；轨迹如何追踪由对应规则处理。'):pick();
 if(t.module==='cast')return '建立「'+label+'」的施法记录，准备'+String(c.projectileCount||1)+'条弹道/攻击段。'+(n(c.channelTime)>0?'进入'+c.channelTime+'秒施法循环。':'')+(n(c.hitTime)>0?'命中时点参数为'+c.hitTime+'秒，是否适用于该轨迹按实现核对。':'');
 if(t.module==='area')return n(c.impactRadius)>0?'以出手时固定的落点为中心，查询半径'+c.impactRadius+'格内敌人。':c.targetType==='直线'?'根据施法方向查询直线路径上的单位；路径宽度及目标上限含义待核对。':'查询选敌范围'+String(c.range||'取攻击距离')+'格，Buff作用范围'+String(c.buffRange||c.range||'取攻击距离')+'格内的有效单位。';
 if(t.module==='projectile'){
 if(t.title.startsWith('第'))return '处理'+t.title+'；本条弹道命中后单独结算 '+readableEffects(c.effects)+'，后续弹道继续按原施法实例处理。';
 if(t.title.includes('回到'))return '等待回旋镖回到手中。'+(c.selfBuffIds?'回收完成后获得「'+(d.buffs||[]).filter(b=>String(c.selfBuffIds).split(';').includes(b.id)).map(b=>b.name).join('、')+'」状态。':'本技能没有回收后附加状态。');
 if(t.title.includes('返程'))return '更新回旋镖返程位置，返程命中再次提交'+readableEffects(c.effects)+'。';
 if(n(c.dropOffsetY)>0)return '在选定落点上方'+c.dropOffsetY+'像素生成下落弹道，以'+String(c.projectileSpeed||200)+'像素/秒落下，目标移动后也不追踪。';
 return '向选定对象发出'+String(c.projectileCount||1)+'条'+c.projectileTrajectory+'弹道，速度'+String(c.projectileSpeed||200)+'像素/秒。'+(c.projectileInterval?'每条间隔'+c.projectileInterval+'秒。':'')+(c.mergeProjectileHit==='是'?'本模块记录命中，随后再检查同批合并。':'每条实际命中分别提交效果。');}
 if(t.module==='zone')return '在落点留下法阵，半径'+c.impactRadius+'格；敌人进入时获得易伤Buff '+c.buffIds+'，离开时移除，存在时长取关联Buff。';
 if(t.module==='status'){const ids=t.title.includes('自身')||t.title.includes('续势')?String(c.selfBuffIds||''):String(c.buffIds||'');const selected=(d.buffs||[]).filter(b=>ids.split(';').includes(b.id));return selected.map(b=>'给'+(ids===String(c.selfBuffIds)&&ids?'自己':'本次作用对象')+'施加「'+b.name+'」'+b.duration+'秒：'+readableEffects(b.effects,b.origin)+'。').join(' ')||'按本次作用目标创建或刷新配置的Buff实例。';}
 if(t.module==='formula')return (d.buffs||[]).map(b=>b.name+'：'+readableEffects(b.effects,b.origin)).join('；')+'。分别按配置的数值来源、快照和叠加规则计算。';
 if(t.module==='trigger'){
 if(t.title.startsWith('第'))return t.title+'，按本段命中时点提交一次效果；随后继续下一段。';
 if(t.title.includes('合并'))return '检查同一施法、同一目标、同一批的乌鸦：只放行首发伤害，其余两只只播放飞行。';
 if(t.title.includes('爆炸'))return '续势有效期间，普攻命中后对目标周围1格的其它敌人造成25%攻击力伤害；不连锁。';
 if(t.title.includes('施法期间'))return '「'+label+'」持续'+c.channelTime+'秒，每'+c.channelInterval+'秒触发一轮攻击。';
 const match=t.judge.match(/Buff ([0-9]+)/),b=(d.buffs||[]).find(b=>match&&b.id===match[1]);return b?'「'+b.name+'」每'+b.tickInterval+'秒触发一次：'+readableEffects(b.effects,b.origin)+'；到期停止。':t.judge;}
 if(t.module==='damage'){
 if(t.title.includes('持续'))return '处理刚才周期触发的生命变化；数值基准和倍率见前一步对应Buff。';
 return (c.effects?readableEffects(c.effects):'直接效果引用未配置，需先核对程序默认效果。')+(n(c.executeHpPercent)>0?'命中时生命低于'+c.executeHpPercent+'%则直接处决，无视护盾与减伤。':'')+' 将实际变化写回目标生命或护盾。';}
 if(t.module==='death')return '检查刚才命中对象是否生命归零或被斩杀；确认阵亡后释放占位，通知其它模块目标已失效。';
 if(['animation','fx','ui'].includes(t.module))return '把「'+label+'」的实际结果显示出来。'+(c.attackEffect?'弹道用 '+c.attackEffect+'。':'')+(c.damageEffect?'受击用 '+c.damageEffect+'。':'')+(c.zoneEffect?'法阵用 '+c.zoneEffect+'。':'')+'更新生命、状态图标和统计。';
 return t.title;
}

const assetReaders={config:['init','resource','target','cast','formula','damage','status','trigger'],visualConfig:['cast','projectile','zone','animation','fx','ui']};
delete specs.play;delete contextDescriptions.play;
Object.assign(specs,{config:['武将技能模板 · 怎么发动','规定选谁、施法距离和法力消耗。'],effectConfig:['效果与状态模板 · 产生什么结果','规定伤害、治疗、状态和持续时间。'],visualConfig:['表现资源资料 · 用什么素材','规定弹道、受击和持续特效使用哪些素材。']});
Object.assign(contextDescriptions,{config:'建议架构中，配置文件在准备阶段解析为内存定义。施放时按技能ID访问这份定义，取得选敌、段落和效果引用。多次访问缓存不等于重复读取配置文件。实际项目加载时机尚未核对。',effectConfig:'缓存的是效果与Buff的定义，例如倍率、持续时间和周期。命中或触发时用这些参数和当前数据计算结果，并创建运行中的Buff实例。实例更新与文件加载是两件事。',visualConfig:'配置层缓存资源名、类型、挂点和偏移。播放时按绑定创建表现实例；素材文件可提前预加载，也可在缺少缓存时按需加载。具体资源加载器策略尚未核对。'});

const runtimeStorage={
 unit:'角色当前记录：生命、法力、位置、有效属性、状态引用。',
 cast:'本次施法记录：施法者、目标、施法阶段、分段与中断标记。',
 projectile:'本条弹道记录：当前位置、方向、去返程阶段、已命中单位。',
 status:'本个Buff记录：来源、承受者、层数、剩余时间、下一跳时点。',
 zone:'本个区域记录：中心、半径、到期时间、当前区域成员。',
 trigger:'触发记录：关联施法、已触发目标、次数或下一次触发时点。'
};
function activeModules(t){return [t.module,...Object.keys(t.responses||{})];}
function presentationResponses(t,d){
 const c=d.config,reply={};
 if(t.module==='cast'){
  reply.animation=t.title==='结束本次施放'?'本次施放结束，播放收招并按行动状态恢复动作。':'施放「'+c.name+'」时，播放起手和出手动作；是否进入循环由施法段落决定。';
  if(c.loopEffect)reply.fx=t.title==='结束本次施放'?'结束时移除本次循环特效 '+c.loopEffect+'。':'在配置的循环段播放 '+c.loopEffect+'，持续到技能结束或被中断。';
 }
 if(t.module==='projectile'){
  if(c.attackEffect)reply.fx=t.title.includes('回到')?'回收到手时结束弹道特效 '+c.attackEffect+'，处理武器显示衔接。':'随当前弹道位置更新 '+c.attackEffect+'；本次阶段为「'+t.title+'」。';
  if(t.title.includes('回到'))reply.animation='回收完成后播放收枪动作。';
 }
 if(t.module==='damage'){
  reply.ui='结算后更新目标血条或护盾，显示伤害或治疗数值。';
  if(c.damageEffect&&!t.title.includes('持续'))reply.fx='受击特效：'+c.damageEffect+'。'+(c.impactEffect?'落点特效：'+c.impactEffect+'。':'');
  if(c.category==='伤害'&&!t.title.includes('持续'))reply.animation='命中允许受击动作时，按动作优先级播放受击。';
 }
 if(t.module==='status')reply.ui='「'+c.name+'」施加或刷新状态后，更新状态图标；产生护盾时同步显示实际护盾量。';
 if(t.module==='formula'&&(d.buffs||[]).some(b=>/toId:(23|44|45)\b/.test(b.effects)))reply.ui='护盾数值计算并应用后，刷新对应护盾展示。';
 if(t.module==='zone'&&c.zoneEffect)reply.fx='落地播放法阵 '+c.zoneEffect+'，到期移除。';
 if(t.module==='death'){
  reply.animation='确认阵亡后播放死亡动作。';
  reply.ui='确认阵亡后更新死亡标识和角色显示。';
 }
 return reply;
}
function dataForStep(t,d){
 const c=d.config;
 const defaults={fixed:'当前技能及关联效果的缓存定义。',record:'读取施法者与目标已有的战斗记录。',update:'按本步骤判定结果更新记录；具体变化见实际战斗结果。'};
 const map={
 unit:{fixed:'角色初始化配置。',record:'角色的生命、法力、位置、阵营和状态引用。',update:'读取当前角色数据。'},
 phase:{fixed:'战斗调度和时间推进规则。',record:'当前战斗时刻、待执行任务及其到期时点。',update:'取出到期任务，安排本次行动检查。'},
 action:{fixed:'行动限制和打断规则。',record:'角色存活状态、控制状态、当前正在执行的行动。',update:'记录本次行动是否允许开始、继续或被中断。'},
 resource:{fixed:'技能消耗 '+String(c.mpCost||'未配')+'；冷却 '+String(c.cooldown||'未配')+'秒。',record:'当前法力、下一次可普攻时点、技能剩余冷却。',update:'判定资源与冷却是否满足施放条件。'},
 target:{fixed:'目标方式 '+c.targetType+'；范围 '+String(c.range||'默认')+'；数量上限 '+String(c.maxTargets||'默认')+'。',record:'候选单位当前位置、生命百分比、阵营与可选状态。',update:'把选定目标及必要的位置快照写入本次施法记录。'},
 cast:{fixed:'技能 '+c.name+' 的段落、效果引用、命中时点与循环设置。',record:'本次施法的来源、目标、当前段落、已执行段和中断状态。',update:t.title==='结束本次施放'?'标记本次施放结束；有效弹道、状态和区域依各自规则继续维护。':'建立或推进本次施法记录，保存接下来应执行的段落。'},
 area:{fixed:'范围中心规则、形状、半径、方向与棋盘边界。',record:'本次中心位置、方向、当前单位位置及覆盖名单。',update:'将查询得到的覆盖格或单位名单交给本次效果使用。'},
 projectile:{fixed:'轨迹 '+String(c.projectileTrajectory||'默认')+'；速度 '+String(c.projectileSpeed||'默认200')+'像素/秒。',record:'这条弹道的位置、目标/固定落点、方向、去返程阶段、已命中记录。',update:'按「'+t.title+'」更新位置与阶段，并记录该阶段命中过哪些单位。'},
 damage:{fixed:'缓存中的效果倍率、护盾/免疫/斩杀规则。',record:'当前结算来源、目标属性、生命、护盾及相关状态。',update:'保存这一次实际伤害、治疗或护盾变化，写回目标角色记录。'},
 formula:{fixed:'效果取值基准、倍率、叠加方式与上限。',record:'当前属性、状态提供的修正，以及规则要求的施放快照。',update:'输出本次有效属性、修正量或护盾参数，实际应用由对应结算处理。'},
 status:{fixed:(d.buffs||[]).map(b=>b.name+' 持续'+b.duration+'秒、最多'+b.maxStacks+'层').join('；')||'关联Buff定义。',record:'每个Buff的来源、目标、层数、剩余时间和下一跳时点。',update:'创建/刷新Buff实例；后续时间推进更新它的计时，到期时移除。'},
 trigger:{fixed:'事件触发条件、周期、次数限制与同批去重规则。',record:'最近收到的事件、施法实例、已触发目标和下一次周期时点。',update:'符合条件时记录已触发或已结算，发出效果请求，避免重复触发。'},
 zone:{fixed:'法阵半径 '+String(c.impactRadius||0)+'格；持续时间取关联Buff。',record:'本个法阵的落点、到期时间、区域内单位与效果来源。',update:'维护区域成员，按进入/离开请求状态变化，到期销毁区域实例。'},
 death:{fixed:'阵亡确认和清理规则。',record:'结算后的目标生命、存活标记与占位。',update:'确认阵亡后更新存活状态、释放占位并通知目标失效。'}
 };
 return map[t.module]||defaults;
}


function assetExplanation(id,d){
 const c=d.config;
 if(id==='config'){const effects=[c.effects?readableEffects(c.effects):'',...(d.buffs||[]).map(b=>'「'+b.name+'」持续'+b.duration+'秒')].filter(Boolean);return '怎么发动　'+c.targetType+'；施法距离'+String(c.range||'取角色攻击距离')+'格；'+(c.type==='普攻'?'普通攻击。':'消耗'+String(c.mpCost||'未配')+'法力。')+'\n产生什么效果　'+(effects.join('；')||'直接效果未填写，默认逻辑待核对')+'。';}
 if(id==='effectConfig'){const direct=c.effects?readableEffects(c.effects):'';const buffs=(d.buffs||[]).map(b=>'「'+b.name+'」持续'+b.duration+'秒');return '管「产生什么结果」：伤害或治疗多少、附加什么状态、持续多久。当前'+([direct,...buffs].filter(Boolean).join('；')||'直接效果未填写，默认效果待核对')+'。';}
 if(id==='visualAssets'){const names=[c.attackEffect?('弹道 '+c.attackEffect):'',c.damageEffect?('受击 '+c.damageEffect):'',c.loopEffect?('循环 '+c.loopEffect):'',c.zoneEffect?('法阵 '+c.zoneEffect):''].filter(Boolean);return '存「实际素材文件」：动画、特效和音效。当前引用 '+(names.join('；')||'尚未配置的资源需查看角色资源绑定')+'。';}
 if(id==='visualConfig')return '存「怎么播放的规则」：素材引用、弹道偏移和锚点。自身特效跟随角色，受击效果覆盖目标顶部。弹道偏移 '+String(c.attackOffset||'默认')+'，弹道锚点 '+String(c.attackEffectAnchor||'默认中心')+'；实际坐标由运行时计算。';
 const kinds=[c.attackEffect?'弹道':null,c.damageEffect?'受击':null,c.loopEffect?'循环':null,c.zoneEffect?'法阵':null].filter(Boolean);return '管「画面和声音用什么」：保存素材名称、播放位置与参数。当前已配置'+(kinds.length?kinds.join('、')+'特效。':'的素材需查看字段或角色资源绑定。')+'播放时按这些资料取用素材。';
}
delete specs.effectConfig;delete contextDescriptions.effectConfig;specs.config[0]='技能规则配置';specs.config[1]='统一说明怎么发动、产生什么效果；由Skill与关联Buff、Effect提供。';contextDescriptions.config='Skill定义目标、范围、消耗和效果引用；关联的Buff、Effect定义数值、持续时间及叠加方式。图中统一作为技能规则配置，运行模块使用这些已准备好的规则。';

Object.assign(specs,{visualConfig:['表现配置','指定素材引用、挂点、偏移、缩放和播放规则。'],visualAssets:['表现资源库','存放动画、特效、音效等实际素材文件。']});
contextDescriptions.visualConfig='表现配置保存素材引用和固定播放规则，例如挂在哪个部位、相对偏移多少，以及弹道锚点。它不保存这一帧的实际世界坐标。';
contextDescriptions.visualAssets='资源库保存可加载的动画、特效、音效文件。表现模块按配置引用取用这些素材，可复用预加载或缓存的资源。资源文件与配置参数分开保存。';
assetReaders.visualAssets=['animation','fx','ui'];
runtimeStorage.animation='本次动作的名称、播放进度、当前朝向和中断状态。';runtimeStorage.fx='每个特效的所属对象、当前实际位置、剩余播放时间及回收标记。';runtimeStorage.ui='当前显示值、飘字播放进度和状态图标引用。';
// These cards divide responsibilities; several belong to the same client system.
Object.assign(specs,{
 action:['行动状态组件','存活 · 控制 · 当前行动占用'],resource:['施放条件检查','技能系统内：法力 · 冷却'],target:['选敌与校验','技能系统内：目标分支 · 阵营 · 排序'],cast:['技能执行系统','起手 · 出手 · 循环 · 结束'],
 phase:['战斗世界 World','推进时间 · 按优先级更新系统'],unit:['战斗实体与组件','属性 · 状态 · 位置 · 技能记录'],projectile:['飞行物系统','生成 · 轨迹更新 · 去返程命中'],zone:['区域效果系统','区域实例 · 进出检测 · 清理'],status:['Buff 系统','状态实例 · 周期效果 · 属性更新'],damage:['伤害与治疗系统','请求入队 · 统一结算 · 结果通知'],formula:['效果计算器','按效果条目与当前属性计算'],trigger:['条件与周期触发','由技能 / 弹道 / Buff 系统各自处理'],area:['六边形空间查询','距离 · 范围单位 · 路径经过格'],animation:['角色动画驱动','动作状态 · 施法阶段 · Spine 播放'],fx:['特效管理器','弹道 · 受击 · 法阵 · 回收'],ui:['战斗界面','监听结果 · 更新血条 · 飘字']
});
Object.assign(contextDescriptions,{
 config:'解析并缓存技能、效果与 Buff 定义，供运行模块引用。',
 visualConfig:'保存素材引用、播放时点、弹道偏移与锚点。自身特效跟随角色 Spine，受击效果覆盖目标顶部。',
 action:'检查 StateComponent 与存活状态。技能受沉默、控制和当前攻击占用限制；马超回旋镖未回收时也会阻止新行动。',
 resource:'SkillSystem 检查冷却和法力；开始施放时扣除法力并设置冷却。',
 target:'由 SkillSystem 按 targetType 分支处理：单体沿用当前目标；范围目标按六边形距离筛选并排序；直线分支先选择最远敌人，再交给弹道处理路径命中。',
 cast:'普通技能由 SkillSystem 维护起手、释放与循环；满星大招进入 SkillCastManager。开始时扣法力、设置冷却并保存目标。',
 phase:'World 每帧推进时间，按优先级更新区域、Buff、技能、普攻、弹道与伤害系统。',
 unit:'Entity 上的 Attributes、State、Position、Skill、Buff 等组件分别保存当前数据；没有另一个集中保存全部技能参数的单独模块。',
 projectile:'ProjectileSystem 更新实际轨迹。穿透按去程、返程分别去重；马超返程预先排除原锁定目标。固定落点弹道不追踪；普通非固定弹道可跟随目标位置。',
 zone:'ZoneSystem 维护区域与成员。ProjectileSystem 落地时创建法阵，下一轮区域更新再施加范围 Buff；离开区域时移除，重叠区域仍覆盖时保留。',
 damage:'DamageSystem 结算伤害与治疗请求，更新生命和护盾，发布结算结果。',
 formula:'SkillEffectResolver 计算伤害与治疗；BuffEffectResolver 与属性组件计算状态数值。',
 trigger:'技能系统维护施法循环，弹道保存结算标记，BuffSystem 维护状态周期。',
 fx:'EffectManager 根据弹道、落点、区域与状态事件播放和回收特效。自身特效跟随角色；敌方受击覆盖目标顶部，不为此另做范围选敌。',
 ui:'GameSceneBattleUI 处理战斗事件；HeroUIRT 根据 BattleBridge 提供的实体数据刷新血蓝条和角色状态。'
});
Object.assign(specs,{
 target:['选敌与校验','日常目标维护 · 普攻选敌 · 技能选敌'],cast:['攻击与技能执行','普攻 · 普通技能 · 大招施放'],resource:['攻击与施放条件','普攻间隔 · 法力 · 技能冷却'],
 link:['关联目标记录','Buff 保存成员 · 伤害系统联动'],animation:['角色动画驱动','HeroUIRT · 动作与阶段更新'],fx:['特效与音效播放','EffectManager · SoundManager'],victory:['胜负检查与结束处理','存活检查 · 结束战斗 · 发出结果']
});
Object.assign(contextDescriptions,{
 target:'TargetingSystem 持续维护日常目标与朝向；AttackSystem 选择普攻目标；SkillSystem 按技能规则选择施放目标。',
 cast:'AttackSystem 执行普攻；SkillSystem 执行普通技能；SkillCastManager 管理大招施放阶段。',
 resource:'普攻由 AttackSystem 检查攻击间隔；技能由 SkillSystem 检查法力与冷却，开始施放时扣除法力并设置冷却。',
 link:'Buff 实例保存 linkTargetIds；DamageSystem 读取关联成员并生成联动伤害。',
 animation:'HeroUIRT 从 BattleBridge 读取角色状态、攻击阶段和施法记录，更新 Spine 动作。',
 fx:'EffectManager 创建和管理特效，AttackUIRT 更新弹道表现；声音由 SoundManager 管理。',
 victory:'BattleController 在战斗中检查双方存活，确认终局后停止战斗、清理弹道并发布本轮结果。',
 init:'BattleController 建立 World、注册系统，并从阵容和等级配置创建战斗实体及其技能组件。'
});
for(const id of Object.keys(contextDescriptions))if(moduleNotes[id])moduleNotes[id][1]=contextDescriptions[id];
// Diagram nodes below correspond to named client classes, rather than responsibility labels.
for(const id of Object.keys(specs))delete specs[id];
Object.assign(specs,{
 config:['战斗配置 · BattleConfigManager','查询 Skill / Buff / Effect 缓存定义'],visualAssets:['素材加载 · AssetSystem','加载与缓存动画、特效素材'],
 init:['对局控制 · BattleController','创建战场 · 注册系统 · 局内胜负检查'],phase:['战斗世界 · World','时间推进 · 按优先级更新系统'],bus:['内部事件总线 · eventBus','World 持有 · 同步转交伤害与治疗请求'],bridge:['表现桥接 · BattleBridge','提供角色与弹道运行数据'],events:['战斗事件 · BattleEventManager','发布死亡、施法、区域与结算事件'],
 targeting:['目标维护 · TargetingSystem','持续维护目标、朝向和职业选敌'],move:['移动系统 · MoveSystem','寻路 · 移动 · 格子占用'],attack:['普攻系统 · AttackSystem','攻击间隔 · 普攻目标 · 起手与命中'],cast:['技能系统 · SkillSystem','法力冷却 · 技能选敌 · 普通技能阶段'],ultimate:['大招施放 · SkillCastManager','大招实例 · 阶段推进 · 结束与打断'],
 projectile:['飞行物 · ProjectileSystem','轨迹更新 · 穿透 · 去返程命中'],zone:['区域系统 · ZoneSystem','成员进出 · 状态施加 · 区域到期'],status:['状态系统 · BuffSystem','周期更新 · 控制计时 · 属性更新'],damage:['结算系统 · DamageSystem','伤害 · 治疗 · 护盾 · 联动伤害'],death:['死亡系统 · DeathSystem','确认阵亡 · 清理状态与占位'],
 unit:['实体与数据组件 · Entity','Attributes / Position / Skill / Buff 等组件'],action:['状态组件 · StateComponent','canAttack · canCast · 控制与行动状态'],area:['棋盘工具 · HexCoord / HexGrid','格距 · 坐标换算 · 格子占用'],formula:['技能效果计算 · SkillEffectResolver','计算伤害、治疗与效果参数'],buffFactory:['状态创建 · BuffFactory','按定义创建 Buff 实例'],buffResolver:['状态效果计算 · BuffEffectResolver','计算状态数值与属性修正'],
 animation:['角色表现 · HeroUIRT','读取角色状态 · 更新 Spine 与血蓝条'],attackView:['弹道表现 · AttackUIRT','更新飞行物画面'],fx:['特效管理 · EffectManager','受击、状态与区域特效'],ui:['战斗界面 · GameSceneBattleUI','处理结算、死亡与施法事件'],sound:['声音管理 · SoundManager','声音资源与播放控制']
});
delete assetReaders.visualConfig;assetReaders.config=['cast','attack','ultimate','status','damage'];
Object.assign(contextDescriptions,{
 targeting:'TargetingSystem 持续维护 targetEntityId、朝向、嘲讽与职业特殊选敌。技能另外在 SkillSystem 内选择施放目标。',
 attack:'AttackSystem 检查普攻间隔并尝试技能，技能未释放时收集普攻目标，推进普攻起手、命中和结束。',
 cast:'SkillSystem 检查状态、冷却、法力和目标；执行普通技能，并把大招交给 SkillCastManager。',
 ultimate:'SkillCastManager 继承 System，管理大招施放实例、阶段、触发、打断与结束。',
 buffFactory:'BuffFactory 根据缓存定义创建带来源、承受者和持续时间的 Buff 实例。',
 buffResolver:'BuffEffectResolver 处理状态效果参数与属性修正。',
 bridge:'BattleBridge 向表现端提供角色、状态、位置、施法与弹道运行数据。',
 events:'BattleEventManager 发布表现与对局事件；系统内部伤害请求等通过 World.eventBus 传递。',
 bus:'每个 World 持有自己的 EventBus。发送方发出事件后，立即调用该事件已登记的监听函数；DamageSystem 的接收函数保存待结算请求。',
 animation:'HeroUIRT 读取实体快照，更新 Spine 动作、血蓝条与可见状态。',
 attackView:'AttackUIRT 根据弹道数据更新飞行物画面。',
 sound:'SoundManager 负责声音资源与播放控制。'
});
Object.assign(runtimeStorage,{bus:'事件类型与对应监听函数列表。',damage:'Damage 与 Heal 待结算请求列表、本帧聚合结果。',attack:'普攻阶段、目标名单、攻击计时与待命中记录。',ultimate:'大招运行实例、当前阶段、计时、触发次数与中断标记。',targeting:'角色属性组件中的当前目标与朝向。',attackView:'飞行物画面实例、当前位置与播放进度。'});
const continuous=['phase','unit','targeting'];
const backgroundRoles={phase:'持续调度',unit:'持续保存战场数据',targeting:'每帧更新目标'};
const standbyRoles={bridge:'表现端取数时参与',events:'事件到达时通知',bus:'请求到达时转交'};
function paintRuntimeRoles(){
 const path=visibleIndices();
 for(const id of Object.keys(specs)){
  const node=$('node-'+id),badge=$('runtime-role-'+id),matches=path.map(i=>steps[i]).filter(t=>t.module===id);
  const conditional=matches.some(t=>t.kind==='conditional'&&t.guard);
  const liveBattle=!!current().clientHero?.mounted;
  node.classList.toggle('background-support',liveBattle&&Object.hasOwn(backgroundRoles,id));
  node.classList.toggle('condition-gated',conditional);
  let label=liveBattle?backgroundRoles[id]||standbyRoles[id]||'':'';
  if(id==='init')label=matches.some(t=>t.kind==='unreachable')?'入口未确认':conditional?'条件：确认死亡后检查终局':'开战创建战场 / 按条件检查终局';
  badge.hidden=!label;badge.textContent=label;
  if(id==='phase'&&liveBattle)node.children[1].textContent='运行底座　推进战斗时间，准备本帧实体列表，依次调度各系统。';
  if(id==='init'&&conditional)node.children[1].textContent='条件检查　收到 ENTITY_DEATH 后检查双方存活，满足终局条件才结束战斗。';
 }
}
function paintFocus(){
 const op=viewOperations()[stepNumber(index)-1],main=new Set(op?.indices.map(i=>steps[i].module)||[]),feedback=new Set(op?.indices.flatMap(i=>Object.keys(steps[i].responses||{}))||[]);
 const methodOwner=op?.indices.map(i=>steps[i].caller).find(Boolean)||'';
 if(op?.key==='calc'){const owner=methodOwner.includes('ProjectileSystem')?'projectile':methodOwner.includes('AttackSystem')?'attack':methodOwner.includes('SkillCastManager')?'ultimate':'cast';main.add(owner);}
 $('focus-action').textContent=op?'当前：'+op.title:'';
 $('module-details').hidden=inspected===null;
 for(const id of Object.keys(specs)){
  const node=$('node-'+id),shell=moduleShells[id];
  shell.classList.add('is-expanded');shell.classList.remove('is-collapsed');shell.dataset.expanded='true';
  node.classList.toggle('focus-active',main.has(id));node.classList.toggle('focus-feedback',feedback.has(id)&&!main.has(id));node.classList.toggle('focus-inspected',id===inspected);
  if(main.has(id)){
   const entry=op.indices.map(i=>steps[i]).filter(t=>t.module===id).at(-1);
   node.children[1].textContent=explainTechnicalText(entry?.work||'调用效果计算器，取得本次计算值。');
  }
 }
 for(const group of moduleGroups)group.nodes.style.alignItems='start';
}
const groups=[['配置与资源',['config','visualAssets']],['战场控制与通信',['init','phase','bus','bridge','events']],['行动系统 · 客户端注册的 System',['targeting','move','attack','cast','ultimate']],['命中与结算系统 · 客户端注册的 System',['projectile','zone','status','damage','death']],['实体组件与计算工具',['unit','action','area','formula','buffFactory','buffResolver']],['表现端 · 状态与事件响应',['animation','attackView','fx','ui','sound']]];
const $=id=>document.getElementById(id);const r=$('role'),s=$('skill');let steps=[],index=0,timer=null,inspected=null;
let modulePages={};const modulePagers={},moduleShells={},moduleGroups=[];
let mainStages=[],mainCursor=0,selectedStage=null,allSteps=[],scopePreview=false;
function visibleIndices(){const all=steps.map((_,i)=>i);return selectedStage===null?all.filter(i=>!mainStages.base.includes(i)):mainStages[selectedStage]?.synthetic?all:mainStages[selectedStage].indices;}
let displayCache={steps:null,scope:null,ops:[]};
function viewOperations(){
 if(displayCache.steps!==steps||displayCache.scope!==selectedStage)displayCache={steps,scope:selectedStage,ops:window.buildDisplayOperations(steps,visibleIndices(),mainStages,current())};
 return displayCache.ops;
}
function stepNumber(i){return viewOperations().findIndex(op=>op.indices.includes(i))+1;}
function visibleHistory(){const path=visibleIndices();return scopePreview?path:path.slice(0,path.indexOf(index)+1);}
function expiryPreview(){
 const template=allSteps.at(-1),stage=mainStages[selectedStage];
 const path=[{...template,module:'status',title:'条件满足：移除到期状态',work:'状态仍存在且达到到期时间时，先处理该轮生命效果，再移除状态并标记属性需要更新。',judge:'当前时刻达到状态到期时间；提前移除按对应事件处理。',pass:'移除有效列表中的该状态，标记 dirty。',fail:'状态尚未到期时继续保留。',method:'BuffSystem.updateBuffList',kind:'conditional',responses:{},dataNotes:{fixed:'状态持续时间与移除规则。',record:'状态到期时刻与当前状态列表。',update:'移除状态并标记 dirty。'}},{...template,module:'buffResolver',title:'重算移除后的属性',work:'BuffSystem 重算剩余有效状态，移除该状态提供的属性加成。',judge:'状态列表 dirty。',pass:'更新角色有效属性。',fail:'角色已失效时跳过。',method:'BuffSystem.applyBuffEffects',kind:'update',responses:{animation:'根据状态变化刷新角色表现。'},dataNotes:{fixed:'有效属性计算规则。',record:'移除后剩余状态及角色基础属性。',update:'重新计算有效属性。'}}];
 path.forEach(t=>{t.phase='条件分支 · '+stage.title;t.frameLabel=t.phase;t.guard='状态到期或被提前移除';t.event=t.title;});path.branches=[];path.issues=[];return path;
}
function selectMainStage(n,stop=true){
 if(stop)pause();modulePages={};selectedStage=selectedStage===n?null:n;steps=allSteps;
 if(selectedStage!==null&&mainStages[selectedStage].synthetic)steps=expiryPreview();
 index=viewOperations()[0]?.indices.at(-1)??0;scopePreview=selectedStage!==null;renderSequence();paint();
}
function renderSequence(){
 $('sequence').replaceChildren();viewOperations().forEach((op,i)=>{const b=document.createElement('button');const last=op.indices.at(-1);b.className='step';b.dataset.index=last;b.textContent=(i+1)+' '+op.title;b.onclick=()=>setIndex(last);$('sequence').append(b);});
}
function renderMainline(){
 $('mainline').replaceChildren();
 mainStages.forEach((stage,i)=>{const b=document.createElement('button');b.type='button';b.className='main-stage';b.dataset.index=i;const order=document.createElement('span');order.textContent=String(i+1).padStart(2,'0')+(stage.conditional?' / 条件分支':'');const title=document.createElement('strong');title.textContent=stage.title;b.append(order,title);b.onclick=()=>selectMainStage(i);$('mainline').append(b);});
}
function paintMainline(){
 mainCursor=selectedStage??mainStages.findIndex(s=>s.indices.includes(index));
 const stage=selectedStage!==null?mainStages[selectedStage]:null;
 $('phase-scope').textContent=stage?'当前阶段：'+stage.title+' · Play 仅播放此阶段的模块流程'+(stage.conditional?'（条件分支）':''):'全部流程 · Play 按客户端调用顺序播放全部模块';
 for(const b of $('mainline').children){const n=Number(b.dataset.index);b.className='main-stage'+(selectedStage===null&&n<mainCursor?' done':'')+(n===mainCursor?' active':'')+(n===selectedStage?' selected':'');b.setAttribute('aria-pressed',n===selectedStage?'true':'false');}
 const path=visibleIndices();for(const b of $('sequence').children)b.hidden=!path.includes(Number(b.dataset.index));
 return stage;
}
function paintMainProgress(){
 const operations=viewOperations(),number=stepNumber(index),op=operations[number-1];
 $('position').textContent=(selectedStage===null?'全部流程':'阶段内')+' · 第 '+number+' / '+operations.length+' 步';
 $('progress').setAttribute('aria-valuemax',operations.length);$('progress').setAttribute('aria-valuenow',number);
 $('bar').style.width=(number/operations.length*100)+'%';
 if(op){$('step-title').textContent=String(number).padStart(2,'0')+'　'+op.title;$('skill-work').textContent=op.summary;}
 $('client-calls').replaceChildren();
 if(op)for(const i of op.indices){const item=document.createElement('li');item.textContent=specs[steps[i].module][0]+'：'+steps[i].title+'；'+formatTechnical(steps[i].method);$('client-calls').append(item);}
 const currentStep=steps[index];
 if(currentStep){
  $('client-clock').textContent=currentStep.frameLabel+' · '+formatTechnical(currentStep.method)+(currentStep.guard?' · 条件：'+currentStep.guard:'');
  $('event').textContent='触发与响应　'+formatTechnical(currentStep.event);
  if($('transition').children[1])$('transition').children[1].textContent='事件 · '+formatTechnical(currentStep.event);
 }
}

const technicalMeanings={
 'AttackSystem.createProjectileEntity':'创建弹道实体',
 'CAST_SKILL_PHASE':'技能施放阶段通知',
 'ENTITY_DEATH':'角色确认阵亡通知',
 'DAMAGE_RESULT':'伤害结算结果通知',
 'Damage':'伤害请求',
 'Heal':'治疗请求',
 'World.update':'推进一帧战斗并调度各系统',
 'DamageSystem.update':'处理本帧待结算的伤害与治疗',
 'DeathSystem.update':'检查并确认阵亡',
 'BattleController.checkBattleEnd':'检查双方是否达成战斗结束条件',
 'ProjectileSystem.update':'更新弹道位置与命中',
 'SkillSystem.castSkill':'开始普通技能施放',
 'SkillCastManager.start':'开始大招施放'
};
function technicalMeaning(value){
 if(!value)return '';
 if(technicalMeanings[value])return technicalMeanings[value];
 const tail=String(value).split('.').at(-1);
 const generic={update:'更新该系统',start:'开始执行',init:'初始化监听',event:'发送事件'};
 return generic[tail]||'客户端内部调用';
}
function formatTechnical(value){
 if(!value)return '';
 if(!/[A-Za-z_]+(?:\.[A-Za-z_]+)?/.test(value))return value;
 return value+'（'+technicalMeaning(value)+'）';
}
function explainTechnicalText(value){
 let text=String(value||'');
 for(const [technical,meaning] of Object.entries(technicalMeanings))text=text.replaceAll(technical,technical+'（'+meaning+'）');
 return text;
}
function renderBranches(){
 const box=$('client-branches');box.replaceChildren();box.hidden=!steps.branches.length;if(box.hidden)return;
 const heading=document.createElement('h3');heading.textContent='独立计时与条件分支';box.append(heading);
 const grid=document.createElement('div');grid.className='branch-grid';
 for(const branch of steps.branches){const card=document.createElement('article');card.className='branch-card';const title=document.createElement('strong');title.textContent=branch.title+' · '+specs[branch.owner][0];const when=document.createElement('p');when.textContent='触发条件：'+branch.when;const detail=document.createElement('p');detail.textContent=branch.text;const method=document.createElement('code');method.textContent=branch.method;card.append(title,when,detail,method);grid.append(card);}box.append(grid);
}
function sizeFolderGaps(){
 for(const group of moduleGroups){const height=Math.max(0,...group.ids.map(id=>modulePagers[id].hidden||moduleShells[id].dataset.expanded!=='true'?0:modulePagers[id].getBoundingClientRect().height));group.nodes.style.rowGap=Math.max(12,height+10)+'px';group.heading.style.marginBottom=Math.max(14,height+10)+'px';}
}
function moduleVisits(id){const grouped=new Map();for(const i of visibleIndices())if(activeModules(steps[i]).includes(id))grouped.set(stepNumber(i),i);return [...grouped.values()];}
function displayedStep(id){
 const visits=moduleVisits(id);if(!visits.length)return null;
 const selected=modulePages[id]??visits.filter(i=>visibleHistory().includes(i)).at(-1)??visits[0];
 return steps[selected];
}
function paintModulePager(id){
 const pager=modulePagers[id],visits=moduleVisits(id);$('ord-'+id).textContent=selectedStage!==null?(visits.map(i=>stepNumber(i)).join('·')):Object.hasOwn(assetReaders,id)?'固定资料':continuous.includes(id)?'持续支撑':visits.map(i=>stepNumber(i)).join('·');pager.replaceChildren();pager.hidden=visits.length<2;moduleShells[id].classList.toggle('has-pages',!pager.hidden);if(pager.hidden)return;
 const selected=modulePages[id]??visits.filter(i=>visibleHistory().includes(i)).at(-1)??visits[0],at=visits.indexOf(selected);
 const select=position=>{pause();modulePages[id]=visits[position];paint();};
 const previous=document.createElement('button');previous.type='button';previous.textContent='‹';previous.disabled=at===0;previous.setAttribute('aria-label','查看此模块上一个步骤');previous.onclick=e=>{e.stopPropagation();if(at>0)select(at-1);};
 const tabs=document.createElement('div');tabs.className='module-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',specs[id][0]+'步骤');
 visits.forEach((i,p)=>{const tab=document.createElement('button');tab.type='button';tab.textContent='步骤 '+stepNumber(i);tab.title=steps[i].title;tab.setAttribute('role','tab');tab.setAttribute('aria-selected',i===selected?'true':'false');tab.className=i===selected?'selected':'';tab.onclick=e=>{e.stopPropagation();select(p);};tabs.append(tab);});
 const next=document.createElement('button');next.type='button';next.textContent='›';next.disabled=at===visits.length-1;next.setAttribute('aria-label','查看此模块下一个步骤');next.onclick=e=>{e.stopPropagation();if(at<visits.length-1)select(at+1);};
 pager.append(previous,tabs,next);
}
const step=(module,title,judge,pass,fail,event,visual)=>({module,title,judge,pass,fail,event,visual});
function build(role,kind,d){return window.buildClientPlan(d,{readableEffects,specs});}
for(const name of Object.keys(data))r.add(new Option(name,name));
for(const [title,ids]of groups){const group=document.createElement('section');group.className='group';const heading=document.createElement('div');heading.className='group-title';heading.textContent=title;group.append(heading);const nodes=document.createElement('div');nodes.className='nodes';for(const id of ids){const b=document.createElement('div');b.id='node-'+id;b.className='node';b.setAttribute('role','button');b.setAttribute('tabindex','0');b.onkeydown=e=>{if(e.target===b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();inspect(id);}};const strong=document.createElement('strong');strong.textContent=specs[id][0];const small=document.createElement('small');small.textContent=specs[id][1];const ord=document.createElement('span');ord.className='ord';ord.id='ord-'+id;b.append(strong,small,ord);if(runtimeStorage[id]){const saved=document.createElement('span');saved.className='stored-data';saved.textContent='保存什么　'+runtimeStorage[id];b.append(saved);}const runtimeBadge=document.createElement('span');runtimeBadge.id='runtime-role-'+id;runtimeBadge.className='runtime-badge';runtimeBadge.hidden=true;b.append(runtimeBadge);const pager=document.createElement('div');pager.id='pager-'+id;pager.className='module-pager';pager.hidden=true;modulePagers[id]=pager;const shell=document.createElement('div');shell.id='shell-'+id;shell.className='node-shell';moduleShells[id]=shell;shell.append(pager,b);b.onclick=()=>inspect(id);nodes.append(shell);}if(ids.includes('fx')){const state=document.createElement('div');state.className='presentation-state';const stateTitle=document.createElement('strong');stateTitle.textContent='运行时表现实例 · 本次播放的当前记录';const text=document.createElement('p');text.id='presentation-state-text';text.textContent='由动画、特效音效和界面模块分别维护实际位置、播放进度和结束状态。';state.append(stateTitle,text);group.append(state);}group.append(nodes);$('map').append(group);}
function current(){return data[r.value][s.value];}
function drawFlow(){
 const svg=$('flow-overlay');svg.replaceChildren();const bounds=$('map').getBoundingClientRect();if(!bounds.width||!bounds.height)return;svg.setAttribute('viewBox',`0 0 ${bounds.width} ${bounds.height}`);const ns='http://www.w3.org/2000/svg';
 const defs=document.createElementNS(ns,'defs'),marker=document.createElementNS(ns,'marker');for(const [k,v]of Object.entries({id:'flow-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'}))marker.setAttribute(k,v);const tip=document.createElementNS(ns,'path');tip.setAttribute('d','M 0 0 L 10 5 L 0 10 z');tip.setAttribute('fill','#5b80c5');marker.append(tip);defs.append(marker);svg.append(defs);
 let reciprocalEdges=new Set();
 function connect(from,to,live,reference,condition='',stepLabel='',emphasized=false){
  if(from===to)return;
  const a=$('node-'+from).getBoundingClientRect(),b=$('node-'+to).getBoundingClientRect();const horizontal=Math.abs(a.top-b.top)<10,forward=b.left>=a.left,down=b.top>=a.top;
  const lane=reciprocalEdges.has(from+'|'+to)?(from<to?-12:12):0;
  const x1=(horizontal?(forward?a.right:a.left):a.left+a.width/2)-bounds.left+(horizontal?0:lane),y1=(horizontal?a.top+a.height/2:down?a.bottom:a.top)-bounds.top+(horizontal?lane:0),x2=(horizontal?(forward?b.left:b.right):b.left+b.width/2)-bounds.left+(horizontal?0:lane),y2=(horizontal?b.top+b.height/2:down?b.top:b.bottom)-bounds.top+(horizontal?lane:0);
  const curve=horizontal?`M ${x1} ${y1} L ${x2} ${y2}`:`M ${x1} ${y1} C ${x1} ${(y1+y2)/2}, ${x2} ${(y1+y2)/2}, ${x2} ${y2}`;
  const path=document.createElementNS(ns,'path');path.setAttribute('data-from',from);path.setAttribute('data-to',to);path.setAttribute('d',curve);path.setAttribute('fill','none');path.setAttribute('stroke',reference?'#b59b75':'#5b80c5');path.setAttribute('stroke-width',reference?'1':live?'2.5':'1.7');path.setAttribute('opacity',reference?'.5':live?'1':'.7');if(reference){path.setAttribute('stroke-dasharray','3 5');path.setAttribute('marker-end','url(#flow-arrow)');}else{path.setAttribute('marker-end','url(#flow-arrow)');if(live)path.setAttribute('stroke-dasharray','4 4');}svg.append(path);
  if(condition){path.setAttribute('data-condition',condition);path.setAttribute('stroke','#9a78a4');path.setAttribute('stroke-dasharray','6 4');}
  path.setAttribute('data-emphasis',emphasized?'current':'history');path.setAttribute('opacity',emphasized?(reference?'.55':'1'):'.10');path.setAttribute('stroke-width',emphasized?(reference?'1.5':'3'):'1');
  if(emphasized&&(condition||stepLabel)){path.setAttribute('data-step-label',stepLabel);const label=document.createElementNS(ns,'text');label.setAttribute('x',(x1+x2)/2);label.setAttribute('y',(y1+y2)/2-7);label.setAttribute('font-size','11');label.setAttribute('fill',condition?'#896391':'#577aa7');label.setAttribute('text-anchor','middle');label.setAttribute('paint-order','stroke');label.setAttribute('stroke','#f3f5f8');label.setAttribute('stroke-width','4');label.textContent=[stepLabel,condition].filter(Boolean).join(' · ');svg.append(label);}
  if(live&&emphasized){const dot=document.createElementNS(ns,'circle');dot.setAttribute('r','4');dot.setAttribute('fill','#416bc3');const motion=document.createElementNS(ns,'animateMotion');motion.setAttribute('dur','.75s');motion.setAttribute('path',curve);motion.setAttribute('fill','freeze');dot.append(motion);svg.append(dot);}
 }
 const history=visibleHistory(),edges=new Map(),op=viewOperations()[stepNumber(index)-1],currentIndices=new Set(op?.indices||[]);
 function action(from,to){return from==='bus'?'转交请求':to==='bus'?'发送效果请求':to==='area'?'查询沿途单位':to==='formula'?'计算效果':from==='formula'?'返回计算值':from==='area'?'返回格内单位':to==='ui'||to==='fx'||to==='animation'?'结果反馈':'调用';}
 function edge(from,to,live,reference,condition,label,emphasized=false){if(from===to)return;const key=[from,to,reference,condition].join('|');if(edges.has(key)){const previous=edges.get(key);previous.live=previous.live||live;previous.emphasized=previous.emphasized||emphasized;if(emphasized)previous.label=label;}else edges.set(key,{from,to,live,reference,condition,label,emphasized});}
 for(let p=0;p<history.length-1;p++){const a=history[p],b=history[p+1],next=steps[b],from=steps[a].module,to=next.module;edge(from,to,!!timer&&currentIndices.has(b),false,to==='init'&&next.kind==='conditional'?'确认死亡后':'',action(from,to),currentIndices.has(a)&&currentIndices.has(b));}
 for(const i of history){const t=steps[i];for(const target of Object.keys(t.responses||{}))edge(t.module,target,!!timer&&currentIndices.has(i),true,'','结果反馈',currentIndices.has(i));}
 if(op?.key==='calc'){const caller=steps[op.indices[0]].caller||'',owner=caller.includes('ProjectileSystem')?'projectile':caller.includes('AttackSystem')?'attack':caller.includes('SkillCastManager')?'ultimate':'cast';edge(owner,'formula',!!timer,false,'','计算效果',true);edge('formula',owner,!!timer,false,'','返回计算值',true);}
 if(op?.key==='detect'&&op.modules.includes('projectile')&&op.modules.includes('area'))edge('area','projectile',!!timer,false,'','返回格内单位',true);
 const directions=new Set([...edges.values()].map(e=>e.from+'|'+e.to));reciprocalEdges=new Set([...edges.values()].filter(e=>directions.has(e.to+'|'+e.from)).map(e=>e.from+'|'+e.to));
 for(const e of edges.values())connect(e.from,e.to,e.live,e.reference,e.condition,e.emphasized?e.label:'',e.emphasized);
}
function canPlay(){return steps.length>1&&!steps.some(t=>t.kind==='unreachable');}
function pause(){if(timer)clearInterval(timer);timer=null;$('play').textContent=steps.length&&!canPlay()?'未确认执行入口':'▶ Play';$('play').disabled=steps.length>0&&!canPlay();for(const id of Object.keys(specs))$('node-'+id).classList.remove('playing');}
function paint(){const stage=paintMainline();const t=steps[index];const scopedModules=new Set(visibleIndices().flatMap(i=>activeModules(steps[i])));const focused=activeModules(t);$('client-clock').textContent=t.frameLabel+' · '+t.method+(t.guard?' · 条件：'+t.guard:'');const visited=new Set(visibleHistory().flatMap(i=>activeModules(steps[i])));for(const id of Object.keys(specs)){const b=$('node-'+id);const latest=displayedStep(id);b.children[1].textContent=id==='phase'?'持续支撑　推进战斗时钟，更新行动、弹道和状态计时。':id==='unit'?'持续支撑　保存各角色当前生命、资源、属性和位置。选敌、命中和结算随时读写同一份记录。':Object.hasOwn(assetReaders,id)?assetExplanation(id,current()):id==='init'?'对局控制　'+specs[id][1]:latest?'本技能　'+(latest.responses?.[id]||latest.work):'职责　'+specs[id][1];b.classList.toggle('involved',selectedStage===null?(scopedModules.has(id)||continuous.includes(id)||Object.hasOwn(assetReaders,id)):scopedModules.has(id));b.classList.toggle('visited',visited.has(id));moduleShells[id].classList.toggle('visited',visited.has(id));moduleShells[id].classList.toggle('current',focused.includes(id));b.classList.toggle('current',focused.includes(id));b.classList.toggle('playing',!!timer);b.classList.toggle('inspect',id===inspected);b.setAttribute('aria-pressed',focused.includes(id)?'true':'false');paintModulePager(id);}for(const b of $('sequence').children){const n=Number(b.dataset.index);b.classList.toggle('done',n<index);if(n===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}
 $('position').textContent=`第 ${index+1} / ${steps.length} 步`;$('progress').setAttribute('aria-valuemin',0);$('progress').setAttribute('aria-valuemax',steps.length);$('progress').setAttribute('aria-valuenow',index+1);$('bar').style.width=((index+1)/steps.length*100)+'%';$('step-title').textContent=String(stepNumber(index)).padStart(2,'0')+'　'+t.title;$('step-module').textContent=(activeModules(t)).map(id=>specs[id][0]).join(' / ');$('skill-work').textContent=t.work;$('data-fixed').textContent=t.dataNotes.fixed;$('data-record').textContent=t.dataNotes.record;$('data-update').textContent=t.dataNotes.update;$('judge').textContent=t.judge;$('pass').textContent=t.pass;$('fail').textContent=t.fail;$('event').textContent='触发与响应　'+t.event;$('visual').textContent='外显协作　'+t.visual;
 const lastVisual=visibleHistory().map(i=>steps[i]).filter(item=>Object.keys(item.responses||{}).length).at(-1);$('presentation-state-text').textContent=lastVisual?'最近响应「'+lastVisual.event+'」后，各模块维护这次播放的实际位置、进度和结束标记。':'尚未触发表现。播放开始后，分别维护动作进度、特效实际位置和界面显示记录。';$('visual').textContent=Object.entries(t.responses||{}).map(([id,text])=>specs[id][0]+'：'+text).join('；')||'本节点没有配置明确的外显响应；保持已有表现。';const nextPath=visibleIndices();const next=steps[nextPath[nextPath.indexOf(index)+1]];$('transition').replaceChildren();for(const text of [specs[t.module][0],'事件 · '+t.event,next?'→ '+specs[next.module][0]:'本次演示结束']){const el=document.createElement('span');el.textContent=text;if(text.startsWith('事件 · '))el.className='event-message';$('transition').append(el);}paintMainProgress();paintRuntimeRoles();paintFocus();sizeFolderGaps();drawFlow();save();}
function inspect(id){scopePreview=false;const first=visibleIndices().find(i=>activeModules(steps[i]).includes(id))??-1;if(first>=0)index=first;inspected=id;pause();const list=moduleVisits(id).map(i=>stepNumber(i));const reason='固定职责　'+contextDescriptions[id]+'\n本技能配置　'+(current().reasons[id]||'见对应执行步骤');$('inspect').classList.add('visible');$('inspect').textContent=specs[id][0]+'　'+(reason||(list.length?'本次执行节点，职责见对应步骤。':'当前技能未明确直接调用此能力。'))+(list.length?'　经过步骤 '+list.join('、')+'，点击上方步骤可跳转。':'');paint();}
function setIndex(n){if(!visibleIndices().includes(n))return;pause();scopePreview=false;modulePages={};index=viewOperations().find(op=>op.indices.includes(n))?.indices.at(-1)??n;inspected=null;$('inspect').classList.remove('visible');paint();}
function load(preferred){
 pause();modulePages={};
 if(preferred){s.replaceChildren();for(const name of Object.keys(data[r.value]))s.add(new Option(name,name));if(data[r.value][preferred])s.value=preferred;else{const match=Object.keys(data[r.value]).find(key=>key.startsWith(preferred+' · '));if(match)s.value=match;}}
 const d=current();steps=build(r.value,s.value,d);allSteps=steps;mainStages=window.buildSkillMainline(steps,d);mainCursor=0;selectedStage=null;scopePreview=false;index=viewOperations()[0]?.indices.at(-1)??0;inspected=null;renderMainline();pause();
 $('inspect').classList.remove('visible');$('title').textContent=r.value+' · '+s.value;$('rule').textContent=d.text;
 $('pending').textContent='依据 banshu / SkillConfig.json · ID '+d.source.id+'　'+(steps.issues.length?steps.issues.join('　'):'按客户端调用条件展示，未接入实战日志。');
 $('play-status').textContent=canPlay()?'':steps.issues.join(' ')+' 请切换到已挂载角色，例如马超或貂蝉。';
 renderBranches();$('sequence').replaceChildren();
 renderSequence();
 for(const id of Object.keys(specs)){const ids=steps.flatMap((x,i)=>(activeModules(x)).includes(id)?[i+1]:[]);const involved=ids.length||Object.hasOwn(d.reasons,id)||continuous.includes(id);$('node-'+id).classList.toggle('involved',!!involved||Object.hasOwn(assetReaders,id));$('ord-'+id).textContent=Object.hasOwn(assetReaders,id)?'固定资料':continuous.includes(id)?'持续支撑':ids.length?ids.join('·'):'';}
 for(const id of ['animation','fx','ui'])$('node-'+id).classList.add('involved');paint();
}
function save(){try{localStorage.setItem('battle-module-player-xlsx-20261115',JSON.stringify({role:r.value,skill:s.value,index}));}catch{}}
$('play').onclick=()=>{
 if(!canPlay())return;pause();modulePages={};inspected=null;scopePreview=false;$('inspect').classList.remove('visible');
 const path=viewOperations().map(op=>op.indices.at(-1));let cursor=0;index=path[0];
 timer=setInterval(()=>{if(cursor<path.length-1){cursor++;index=path[cursor];modulePages={};}if(cursor>=path.length-1)pause();paint();},750);
 $('play').disabled=true;$('play').textContent='▶ 播放中';paint();
};r.onchange=()=>load('技能');s.onchange=()=>load();
let saved;try{saved=JSON.parse(localStorage.getItem('battle-module-player-xlsx-20261115'));}catch{}r.value=saved&&data[saved.role]?saved.role:(Object.keys(data).find(name=>name.startsWith('马超'))||Object.keys(data)[0]);load(saved?.skill||'技能');if(saved?.index&&saved.index<steps.length)setIndex(saved.index);window.addEventListener('pagehide',pause);
window.addEventListener('resize',drawFlow);$('architecture').ontoggle=()=>{sizeFolderGaps();drawFlow();};
window.battlePlayerCheck={build,specs,mainline:window.buildSkillMainline};
})();
