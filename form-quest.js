(function(){
'use strict';
const C=window.CityState, HEART='assets/materials/form-heart.webp?v=96',FORM='assets/wave32/form-front-423.webp?v=97';
const W={
 zh:{heart:'幻化之心',form:'幻化',title:'旋涡水龙',apt:'原生传说幻化资质',level:'等级达到50',count:'幻化之心',unlock:'消耗 1 心永久幻化',pure:'永久成为旋涡水龙，不可恢复原形。基础有效属性+10%，品质与技能机制不变。',locked:'尚未满足条件',quest:'专属试炼',task:'去任务牌',shop:'去星石商店',begin:'领取专属任务',claim:'领取幻化之心',claimed:'已领取',wins:'同一个体出战胜利',elite:'精英关胜利',guard:'第20关守关胜利',rule:'领取后才计数；挂机、练习、失败不计。第20关同时计入精英关。',preview:'战斗尚未开放，正式开放后可以领取试炼。',purchase:'兑换 1 颗',price:'游戏金币',poor:'金币不足',done:'已幻化',need:'仅有资质且达到50级的独立个体可解锁。',noQuest:'尚无专属试炼',goto:'去萌兽详情领取',status:'状态',new:'新的幻化之心',failed:'操作未完成，请重试。'},
 en:{heart:'Heart of Transformation',form:'Transformation',title:'Vortex Water Dragon',apt:'Native Legendary aptitude',level:'Reach Lv 50',count:'Heart of Transformation',unlock:'Transform permanently · 1 Heart',pure:'Permanently becomes Vortex Water Dragon. Cannot revert. Effective base attributes +10%; quality and skill mechanics unchanged.',locked:'Requirements not met',quest:'Personal Trial',task:'Task board',shop:'Starstone shop',begin:'Accept personal trial',claim:'Claim Heart',claimed:'Claimed',wins:'Wins with this individual',elite:'Elite-stage wins',guard:'Stage 20 victories',rule:'Only counted after accepting. Idle, practice and defeats do not count. Stage 20 also counts as elite.',preview:'Combat not unlocked; trial opens when combat is available.',purchase:'Exchange 1 Heart',price:'game coins',poor:'Insufficient coins',done:'Transformed',need:'Only eligible individual Legendary pets at Lv 50 can unlock.',noQuest:'No personal trial yet',goto:'Accept in beast details',status:'Status',new:'New Heart',failed:'Operation incomplete. Retry.'},
 ja:{heart:'幻化の心',form:'幻化',title:'渦巻水竜',apt:'原生伝説の幻化適性',level:'Lv50に到達',count:'幻化の心',unlock:'心1個で永久幻化',pure:'渦巻水竜へ永久進化。元に戻せません。基本有効能力値+10%、品質とスキルの仕組みは同じ。',locked:'条件未達成',quest:'個体専用試練',task:'任務掲示板',shop:'星石店へ',begin:'専用任務を受注',claim:'幻化の心を受取',claimed:'受取済み',wins:'同一個体の勝利',elite:'精鋭ステージ勝利',guard:'第20ステージ勝利',rule:'受注後のみ集計。放置・練習・敗北は対象外。第20戦は精鋭にも加算。',preview:'戦闘未開放。開放後に試練を受注できます。',purchase:'1個交換',price:'ゲーム金貨',poor:'金貨不足',done:'幻化済み',need:'適性のあるLv50伝説個体のみ解放できます。',noQuest:'専用試練なし',goto:'萌獣詳細で受注',status:'状態',new:'新しい幻化の心',failed:'操作未完了。再試行してください。'},
 ko:{heart:'환화의 심장',form:'환화',title:'소용돌이 수룡',apt:'원생 전설 환화 자격',level:'Lv50 달성',count:'환화의 심장',unlock:'심장 1개로 영구 환화',pure:'소용돌이 수룡으로 영구 진화. 원복 불가. 기본 유효 능력치 +10%, 품질과 스킬 구조 동일.',locked:'조건 미충족',quest:'개체 전용 시련',task:'임무 게시판',shop:'성석 상점',begin:'전용 임무 받기',claim:'환화의 심장 받기',claimed:'수령 완료',wins:'동일 개체 출전 승리',elite:'정예 관문 승리',guard:'20번 관문 승리',rule:'수락 이후만 집계. 방치·연습·패배 제외. 20번 관문은 정예에도 포함.',preview:'전투 미개방. 전투 개방 후 시련 수락 가능.',purchase:'심장 1개 교환',price:'게임 골드',poor:'골드 부족',done:'환화 완료',need:'자격 있는 Lv50 전설 개체만 해금 가능.',noQuest:'전용 시련 없음',goto:'몬스터 상세에서 수락',status:'상태',new:'새 환화의 심장',failed:'작업 미완료. 다시 시도하세요.'}
};
const words=()=>W[document.documentElement.lang.split('-')[0]]||W.en;
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const heart=()=>{const im=h('img','formHeartArt');im.src=HEART;im.alt='';im.draggable=false;return im};
function btn(label,fn,disabled=false){const b=h('button','formQuestAction',label);b.type='button';b.disabled=disabled;b.onclick=async e=>{e.stopPropagation();if(b.disabled)return;b.disabled=true;try{await fn()}finally{if(b.isConnected)b.disabled=disabled}};return b}
function doAction(op,after){
 return window.IdleSettlement.exclusive(()=>{
  const d=C.loadPersisted(localStorage);const r=op(d);if(!r)return null;C.persist(localStorage,'mengbeast-city-v2-state',d);
  data=d;header();return r;
 }).then(r=>{if(r)after?.(r);else notify(words().failed);return r},()=>{notify(words().failed);return null})
}
function goto(panel,card){
 const dialog=card.closest('dialog');if(dialog?.open)dialog.close();show(panel);if(panel==='tasks')document.querySelector('.formQuestSection')?.scrollIntoView({block:'start',behavior:'smooth'});
}
function detail(card,id,key,refresh,compact=false){
 if(compact||!card.classList.contains('petDetailCard')||!C.FORM_EVOLUTIONS[id]||!C.validIndividual(data,id,key))return;
 const w=words(),s=C.formQuestStatus(data,id,key),legacy=!!C.FORMS[id],name=legacy?({zh:"结晶共鸣",en:"Crystal Resonance",ja:"結晶共鳴",ko:"결정 공명"})[document.documentElement.lang.split("-")[0]]||"Crystal Resonance":w.title;
 // A completed permanent transformation has no further requirements or purchase controls.
 if(s.unlocked)return;
 
 const box=h('section','formQuestDetail'),head=h('header','formQuestHeading');head.append(heart(),h('strong','',w.form+' · '+name));box.append(head);
 const art=h('img','formQuestPreview');art.src=legacy?"assets/forms/"+id+"/front.webp?v=85":FORM;art.alt=name;art.draggable=false;box.append(art);
 for(const [label,value,ok] of (s.unlocked?[]:[[w.apt,s.aptitude?'✓':'✗',s.aptitude],[w.level,'Lv '+s.level+' / 50',s.levelOK],[w.count,s.heart+' / 1',s.heart>=1]])){
  const row=h('div','formQuestCondition');row.dataset.ok=String(ok);row.append(h('span','',label),h('b','',value));box.append(row);
 }
 const actions=h('div','formQuestActions');
 if(s.unlocked){box.append(h('strong','formQuestDone',w.done));actions.classList.add('formQuestCompleteActions')}
 else actions.append(btn(w.unlock,()=>doAction(d=>C.unlockPureForm(d,id,key),refresh),!s.aptitude||!s.levelOK||s.heart<1));
 actions.append(btn(w.task,()=>goto('tasks',card)),btn(w.shop,()=>goto('shop',card)));box.append(actions);
 if(!s.combat&&!s.unlocked)box.append(h('small','formQuestHint',w.preview));
 box.append(h('small','formQuestHint',legacy?({zh:'永久幻化，不能恢复原形；基础有效属性+10%。原有突破仍需独立完成。',en:'Permanent evolution; cannot revert. Effective base attributes +10%. Breakthrough remains separate.',ja:'永久幻化、元に戻せません。有効基礎属性+10%。突破は別途。',ko:'영구 환화, 원상 복귀 불가. 유효 기본 속성 +10%. 돌파는 별도입니다.'})[document.documentElement.lang.split('-')[0]]||'Permanent evolution: +10% base attributes. Breakthrough remains separate.':w.pure));card.append(box)
}
function shop(root){
 const w=words(),box=h('section','formQuestShop'),title=h('header','formQuestHeading');title.append(heart(),h('strong','',w.heart));box.append(title);
 box.append(h('p','',w.need),h('p','',w.count+' '+C.formHeartCount(data)),h('strong','formQuestPrice','12,000 '+w.price));
 box.append(btn(w.purchase,()=>doAction(d=>C.buyFormHeart(d),()=>shopPanel()),data.coins<C.FORM_HEART_PRICE));
 if(data.coins<C.FORM_HEART_PRICE)box.append(h('small','formQuestHint',w.poor));root.prepend(box)
}
function tasks(root){
 const w=words(),box=h('section','formQuestSection'),head=h('header','formQuestHeading');head.append(heart(),h('strong','',w.quest));box.append(head,h('small','formQuestHint',w.rule));let count=0;
 for(const id of Object.keys(C.FORM_EVOLUTIONS).map(Number))for(const key of C.individualKeys(data,id)){
  const s=C.formQuestStatus(data,id,key);if(!s.aptitude)continue;count++;
  const q=s.quest,item=h('article','formQuestTask');item.dataset.noticeTask='form:'+key;item.tabIndex=0;
  const title=h('strong','',creatureName(id)+petMark(id,key));item.append(title);
  for(const [label,n,max] of [[w.wins,q?.wins||0,60],[w.elite,q?.elite||0,10],[w.guard,q?.guardian||0,3]]){
   const row=h('div','formQuestCondition');row.append(h('span','',label),h('b','',n+' / '+max));item.append(row);const track=h('div','formQuestTrack'),bar=h('i');bar.style.width=(100*n/max)+'%';track.append(bar);item.append(track);
  }
  const action=!q?btn(w.begin,()=>doAction(d=>C.startFormQuest(d,id,key),()=>taskPanel()),!s.levelOK||!s.combat||s.unlocked):btn(q.claimed?w.claimed:w.claim,()=>doAction(d=>C.claimFormQuest(d,id,key),()=>taskPanel()),!q.complete||q.claimed);
  item.append(action);if(!q&&!s.combat)item.append(h('small','formQuestHint',w.preview));box.append(item);
 }
 if(!count)box.append(h('small','formQuestHint',w.noQuest+' · '+w.goto));root.prepend(box);
}
function name(){return words().heart}
window.FormQuestUI={detail,shop,tasks,name,heartPath:HEART,formPath:FORM};
})();