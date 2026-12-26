(function(){
'use strict';
const N=window.NewNotices;if(!N)return;
let queued=false;
const words={zh:['新内容','查看','关闭','返回战场'],en:['New content','View','Close','Return to battle'],ja:['新しい内容','詳細','閉じる','戦場に戻る'],ko:['새 콘텐츠','보기','닫기','전장으로']};
const label=()=>words[lang]||words.en;
function mark(el,on){
 if(!el)return;
 let dot=el.querySelector(':scope > .newNoticePearl');if(!on){dot?.remove();el.classList.remove('newNoticeAnchor');return}
 if(dot){dot.setAttribute("aria-label",label()[0]);dot.title=label()[0];return}
 if(getComputedStyle(el).position==='static')el.classList.add('noticeAnchorStatic');
 el.classList.add('newNoticeAnchor');dot=document.createElement('i');dot.className='newNoticePearl';dot.setAttribute('aria-label',label()[0]);dot.setAttribute('role','img');dot.title=label()[0];el.append(dot);
}
function ignorePetButton(has){
 const heading=document.getElementById('panelHead');let b=heading?.querySelector('.ignoreNewPets');if(!heading||opened!=='codex'||codexEntry!=='owned'||!has){b?.remove();return}
 const text=({zh:'忽略所有新宠提醒',en:'Dismiss all new pet notices',ja:'新しい萌獣の通知をすべて消す',ko:'새 몬스터 알림 모두 무시'})[lang]||'Dismiss all new pet notices';
 if(!b){b=document.createElement('button');b.type='button';b.className='ignoreNewPets';b.innerHTML='<span aria-hidden="true"><i></i><b></b></span>';b.onclick=()=>{const pending=N.list('pet').filter(id=>window.CityState?.FEATURES?.sacred===true||!/^p-(105|106|107|108)$/.test(id)).map(id=>({id,tokens:N.tokens('pet',id)}));for(const item of pending)N.read('pet',item.id,item.tokens);schedule()};heading.insertBefore(b,document.getElementById("close"))}
 b.title=text;b.setAttribute('aria-label',text)
}
function refresh(){
 queued=false;const features=window.CityState?.FEATURES||{},activeItem=id=>(!id.startsWith('weapons:')||features.weapons===true)&&(!id.startsWith('spirits:')||features.guardians===true)&&(id!=='eggs:sacred'||features.sacred===true),activePet=id=>features.sacred===true||!/^p-(105|106|107|108)$/.test(id);const pets=N.list('pet').some(activePet),items=N.list('item').some(activeItem),tasks=N.list('task').some(id=>id!=='sacredLogin'||features.sacred===true),eggs=N.list('item','eggs').some(activeItem),gems=N.count('item','gems')>0,spirits=features.guardians===true&&N.count('item','spirits')>0;
 for(const nav of document.querySelectorAll('#bottom,#battleNav')){
  mark(nav.querySelector('[data-nav=profile]'),pets);mark(nav.querySelector('[data-nav=bag]'),items);mark(nav.querySelector('[data-nav=egg]'),eggs);mark(nav.querySelector('[data-nav=shop]'),gems);
 }
 mark(document.getElementById('bookTasks'),tasks);ignorePetButton(pets);
 for(const el of document.querySelectorAll('.roster .card[data-pet-key],.specialCreatureCard[data-special-id]')){const id=el.dataset.petKey||'p-'+el.dataset.specialId;mark(el,N.has('pet',id))}
 for(const el of document.querySelectorAll('[data-notice-task]'))mark(el,N.has('task',el.dataset.noticeTask));
 for(const el of document.querySelectorAll('[data-notice-item]'))mark(el,N.has('item',el.dataset.noticeItem));
 for(const el of document.querySelectorAll('[data-weapon]'))mark(el,N.has('item','weapons:'+el.dataset.weapon));
 for(const el of document.querySelectorAll('[data-guardian]'))mark(el,N.has('item','spirits:'+el.dataset.guardian));
 for(const el of document.querySelectorAll('[data-bag-category]'))mark(el,N.count('item',el.dataset.bagCategory)>0);
 for(const el of document.querySelectorAll('[data-room-tier]'))mark(el,N.has('item','eggs:'+el.dataset.roomTier));
}
function schedule(){if(!queued){queued=true;setTimeout(refresh,80)}}
function detail(el,kind,id){
 const d=document.createElement('dialog');d.className='newNoticeDetail';const content=el.cloneNode(true);content.querySelectorAll('button,.newNoticePearl').forEach(x=>x.remove());content.removeAttribute('data-notice-item');content.removeAttribute('data-notice-task');content.removeAttribute('tabindex');content.removeAttribute('role');content.removeAttribute('data-bag-item');content.classList.remove('newNoticeAnchor','noticeAnchorStatic');
 const close=document.createElement('button');close.type='button';close.className='action';close.textContent=label()[2];close.onclick=()=>d.close();d.append(content,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();N.read(kind,id);
}
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-notice-item]');if(item&&!e.target.closest('button[data-buy]')&&!item.dataset.guardian){detail(item,'item',item.dataset.noticeItem);return}
 const task=e.target.closest('[data-notice-task]');if(task){if(e.target.closest('button[data-claim],#claimSacredEgg')){N.read('task',task.dataset.noticeTask);return}if(!e.target.closest('button'))detail(task,'task',task.dataset.noticeTask)}
},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('[data-notice-item],[data-notice-task]');if(!el||el!==e.target||el.matches('button'))return;e.preventDefault();el.click()});
N.subscribe(schedule);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});refresh();
window.NewNoticeUI={refresh,detail};
})();
