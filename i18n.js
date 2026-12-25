/* Four-language UI; Chinese design terminology is the stable engine key. */
(function(g){'use strict';
const langs=['zh','ja','en','ko'],labels={zh:'简体中文',ja:'日本語',en:'English',ko:'한국어'},short={zh:'中文',ja:'日本語',en:'EN',ko:'한국어'};
const rows={
'时间':['時間','Time','시간'],'战斗时间':['戦闘時間','Battle Time','전투 시간'],
'叶手压顶':['葉掌圧撃','Leaf Palm Crush','잎손 압격'],
'花叶守护灵':['花葉の守護精霊','Flowerleaf Guardian','꽃잎 수호령'],'辅助':['補助','Support','지원'],
'人物库':['キャラクター','Roster','캐릭터'],'上阵':['出陣','Active','출전'],'已上阵':['出陣済み','Active','출전 중'],'替补':['控え','Reserve','대기'],'选中上阵角色再点替补':['出陣役を選び控えをタップ','Select active, tap reserve','출전 선택 후 대기 탭'],'替换成功':['交代完了','Swapped','교체 완료'],'请选择场上成员':['出陣役を選んでください','Select an active member','출전 멤버를 선택'],'该成员已上阵':['出陣済み','Already active','이미 출전 중'],
'金叶庇护':['金葉の加護','Goldenleaf shelter','황금잎 보호'],'净露花粉':['浄露の花粉','Purifying pollen','정화 꽃가루'],'花叶同心':['花葉の心','Flowerleaf harmony','꽃잎의 조화'],

'白天':['昼','Day','낮'],'夜晚':['夜','Night','밤'],'切换白天和夜晚':['昼と夜を切り替え','Switch day and night','낮과 밤 전환'],
'呆萌大陆 · 卷叶森林战斗原型':['もふもふ大陸・巻葉の森','Mofu Realms · Curlleaf Forest','몽글몽글 대륙 · 말린잎 숲'],
'卷叶森林天空与地面5对5战斗场景':['巻葉の森 5対5 バトル','Curlleaf Forest 5v5 battle','말린잎 숲 5대5 전투'],
'我方':['味方','Allies','아군'],'敌方':['敵','Foes','적군'],
'语言':['言語','Language','언어'],'切换游戏语言':['表示言語を切り替える','Change game language','게임 언어 변경'],
'点击切换慢速、标准、快速':['低速・標準・高速を切り替え','Switch slow, normal or fast','느림·보통·빠름 전환'],
'开始战斗':['バトル開始','Start battle','전투 시작'],'再次挑战':['再挑戦','Try again','다시 도전'],'重开':['リセット','Reset','초기화'],
'请选择战术':['戦術を選択','Choose tactics','전술 선택'],'拖动萌兽布阵':['ドラッグして配置','Drag to deploy','드래그하여 배치'],
'素材加载中':['素材を読み込み中','Loading assets','리소스 로딩 중'],'部分美术素材加载失败，请刷新':['素材の読込に失敗しました。再読み込みしてください','Some assets failed to load. Refresh.','일부 리소스 로딩 실패. 새로고침하세요.'],
'自动战斗中':['自動バトル中','Auto battle','자동 전투 중'],'战斗结束':['バトル終了','Battle ended','전투 종료'],
'队伍已退场':['味方は全員退場','Team defeated','아군 전원 퇴장'],
'巨木震地 · 慢动作':['巨木震撃・スロー','Timber slam · Slow motion','거목 강타 · 슬로 모션'],
'请检查布阵位置':['配置位置を確認してください','Check deployment positions','배치 위치를 확인하세요'],
'布阵成功':['配置完了','Deployed','배치 완료'],'布阵已结束':['配置は終了しました','Deployment has ended','배치가 종료되었습니다'],
'只能布置己方成员':['味方のみ配置できます','Deploy allies only','아군만 배치할 수 있습니다'],
'请选择有效位置':['有効な位置を選んでください','Choose a valid position','유효한 위치를 선택하세요'],
'只能在己方三分之一区域布阵':['味方側の1/3のみ配置可能','Deploy in your own third only','아군 ⅓ 구역에만 배치 가능'],
'与队友太近，请留出空隙':['味方との間隔を空けてください','Leave space between allies','아군과 간격을 두세요'],
'战前布阵：敌我双方可在各自三分之一区域自由排位。中央禁止放置。':['配置：両陣営の各3分の1で自由に配置。中央は禁止。','Deploy either side within its own third. The center is off limits.','양쪽 진영의 각 3분의 1에서 자유 배치. 중앙에는 배치할 수 없습니다.'],
'我方布阵 · 1/3':['味方配置・1/3','Allies · 1/3','아군 배치 · 1/3'],'中央禁止布阵':['中央は配置不可','No deployment','중앙 배치 금지'],'敌方布阵 · 1/3':['敵配置・1/3','Foes · 1/3','적군 배치 · 1/3'],
'森林胜利！':['森の勝利！','Forest victory!','숲의 승리!'],'挑战结束':['挑戦終了','Defeat','도전 종료'],'战斗平局':['引き分け','Draw','무승부'],
'战斗胜利！':['バトル勝利！','Victory!','전투 승리!'],'战斗僵持，平局':['決着なし・引き分け','Stalemate · Draw','교착 · 무승부'],
'自动战斗开始':['自動バトル開始','Auto battle began','자동 전투 시작'],
'卷叶法师':['巻葉の魔導士','Curlleaf Mage','말린잎 마법사'],'花绒兽':['花綿獣','Fluffbloom','꽃솜이'],'千叶兽':['千葉獣','Thousandleaf','천엽수'],'树根战士':['樹根の戦士','Root Warrior','뿌리 전사'],'树皮守护者':['樹皮の守護者','Bark Guardian','나무껍질 수호자'],
'暖焰术士':['暖焔の術士','Ember Mage','온기불꽃 마법사'],'烟云治疗兽':['煙雲の癒し獣','Cloudsmoke Healer','연기구름 치유수'],'晶甲兽':['晶甲獣','Crystalhide','수정갑옷수'],'熔火战士':['溶火の戦士','Molten Warrior','용암 전사'],'焰花兽':['焔花獣','Flamebloom','불꽃꽃수'],
'法师':['魔導士','Mage','마법사'],'战士':['戦士','Warrior','전사'],'坦克':['盾役','Tank','탱커'],'治疗':['回復','Healer','치유'],'控叶师':['葉操師','Leaf seer','잎 조종사'],
'折叶格挡':['折葉ガード','Leaf block','접은잎 방어'],'退场':['退場','Out','퇴장'],'扑空':['ミス','Miss','빗나감'],'分担':['肩代わり','Shared','분담'],'护盾':['シールド','Shield','보호막'],'灼烧':['火傷','Burn','화상'],'藤蔓缠绕':['蔓の拘束','Vine bind','덩굴 속박'],'森林力量':['森の力','Forest power','숲의 힘'],'眩晕':['スタン','Stun','기절'],'缠绕':['拘束','Bound','속박'],'嘲讽':['挑発','Taunt','도발'],'躲避':['回避','Dodge','회피'],'后撤':['後退','Retreat','후퇴'],'保护':['守護','Protect','보호'],
'加油!':['がんばれ！','Go!','힘내!'],'巨木震地蓄力':['巨木震撃・溜め','Timber slam charge','거목 강타 준비'],'巨木震地':['巨木震撃','Timber slam','거목 강타'],'树根突进':['樹根突進','Root charge','뿌리 돌진'],'横扫落叶':['落葉薙ぎ払い','Leaf sweep','낙엽 휩쓸기'],'护林之丝':['森守の糸','Forest silk','숲 수호 실'],'缩身成盾':['縮身ガード','Bark guard','몸말아 방패'],'滚木冲锋':['丸太突進','Log roll','통나무 돌진'],'层层生甲':['重なる樹皮','Growing armor','겹겹 나무갑옷'],
'乘风 · 落叶突袭':['風乗り・落葉急襲','Windride · Leaf dive','바람타기 · 낙엽 급습'],'千叶天翼':['千葉天翼','Thousandleaf wings','천엽 천익'],'折叶护身':['折葉防御','Folded leaf guard','접은잎 방어'],'念力中断':['念力中断','Focus interrupted','염력 중단'],
'施展技能！':[' スキル発動！',' used a skill!',' 스킬 발동!'],'退出本轮战斗':[' が退場',' left the battle',' 전투 퇴장'],'短距躲避，保持随队':[' 短距離回避',' dodges nearby',' 짧게 회피'],'普通法术攻击':['通常魔法','basic magic attack','일반 마법 공격'],'后撤躲避近战':['近接攻撃を回避','retreats from melee','근접 공격 회피'],'拦截并保护':['をかばう','intercepts for','가로막아 보호'],'保护队友':['味方を守る','guards an ally','아군 보호'],'用藤蔓缠住':['が蔓で拘束','binds with vines','덩굴로 속박'],'治疗了':['が回復','healed','치유'],'拉近':['引き寄せ','Pull','끌어오기'],'敌':['体',' foes','적'],
};
let language='en';
try{const saved=localStorage.getItem('mengbeast-language-v22');if(langs.includes(saved))language=saved}catch(e){}
function set(l){if(langs.includes(l)){language=l;try{localStorage.setItem('mengbeast-language-v22',l)}catch(e){};}if(typeof document!=='undefined')document.documentElement.lang=language==='zh'?'zh-CN':language;return language}
function t(s){if(language==='zh'||typeof s!=='string')return s;const i=langs.indexOf(language)-1;return rows[s]?.[i]??s}
function phrase(s){if(language==='zh'||typeof s!=='string')return s;if(rows[s])return t(s);let out=s;for(const k of Object.keys(rows).sort((a,b)=>b.length-a.length)){if(out.includes(k))out=out.split(k).join(t(k));}return out}
function speed(n){return ({zh:'速度 '+n+'档',ja:'速度 '+n,en:'Speed '+n,ko:'속도 '+n})[language]}
function score(s){let a=s.stats,v=Math.floor(s.time+1e-7);return ({zh:`战斗 ${v} 秒 · 自动技能 ${a.autoSkills} 次 · 伤害 ${a.damage} · 治疗 ${a.healed} · 治疗者普攻 ${a.healerAttacks} 次 · 后撤 ${a.retreats} 次 · 拦截 ${a.intercepts} 次 · 肉盾分担 ${a.guarded}。`,ja:`${v}秒 · スキル ${a.autoSkills}回 · ダメージ ${a.damage} · 回復 ${a.healed} · 回復役攻撃 ${a.healerAttacks}回 · 後退 ${a.retreats}回 · 迎撃 ${a.intercepts}回 · 肩代わり ${a.guarded}`,en:`${v}s · Skills ${a.autoSkills} · Damage ${a.damage} · Healing ${a.healed} · Healer attacks ${a.healerAttacks} · Retreats ${a.retreats} · Intercepts ${a.intercepts} · Shared damage ${a.guarded}`,ko:`${v}초 · 스킬 ${a.autoSkills}회 · 피해 ${a.damage} · 치유 ${a.healed} · 치유사 공격 ${a.healerAttacks}회 · 후퇴 ${a.retreats}회 · 가로막기 ${a.intercepts}회 · 분담 피해 ${a.guarded}`})[language]}
set(language);const api={langs,labels,short,get language(){return language},set,t,phrase,speed,score,rows};if(typeof module!=='undefined')module.exports=api;else g.GameI18N=api;
})(globalThis);
