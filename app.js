'use strict';
document.documentElement.classList.add('js');
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const asset=name=>window.FUCHENG_ASSETS?.[name]||'assets/'+name;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const visibleObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');visibleObserver.unobserve(e.target);}}),{threshold:.1});
$$('.reveal').forEach(e=>visibleObserver.observe(e));
const menu=$('.menu-toggle'),nav=$('#navigation');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','開啟導覽選單');nav.classList.remove('is-open');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'關閉導覽選單':'開啟導覽選單');nav.classList.toggle('is-open',open);});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting) $$('#navigation a').forEach(a=>{const active=a.hash==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}),{rootMargin:'-15% 0px -62% 0px',threshold:0});
$$('main > section[id]').filter(e=>['about','components','purpose','story','hybrid','play'].includes(e.id)).forEach(e=>sectionObserver.observe(e));
function tabKeyboard(tabs,select){tabs.forEach((tab,i)=>tab.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();select(tabs[n]);tabs[n].focus();}));}
const remixTabs=$$('.remix-tabs [role=tab]');
function setRemix(tab){const isB=tab.dataset.session==='b',label=isB?'乙':'甲';remixTabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;});$('#remixPanel').setAttribute('aria-labelledby',tab.id);const image=$('#remixFragment');image.src=asset(isB?'sample-b.webp':'sample-a.webp');image.alt='示意局'+label+'綁定到 P01 的數位圖像片段';$('#remixTitle').textContent='圖像'+label+'的一塊片段';$('#remixDescription').textContent='掃描 P01，顯示示意局'+label+'綁定的圖片；若為提示類，線索也對應本局謎底。';const fragment=$('.sample-fragment');fragment.classList.remove('remix-changing');if(!reducedMotion.matches){void fragment.offsetWidth;fragment.classList.add('remix-changing');}}
remixTabs.forEach(t=>t.addEventListener('click',()=>setRemix(t)));tabKeyboard(remixTabs,setRemix);
const viewTabs=$$('.view-tabs [role=tab]');let digital=false;
function setView(tab){digital=tab.id==='digitalTab';viewTabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});$('#physicalPanel').hidden=digital;$('#digitalPanel').hidden=!digital;$('#viewCopy').innerHTML=digital?'<h3>印刷圖案之外，還有一層故事。</h3><p>App 依追蹤位置顯示這片拼圖本局綁定的圖片，並標示提示類或機會類。多片一起掃描，就能觀察排列的整體樣貌。</p>':'<h3>每一片，都是資訊入口。</h3><p>實體拼圖供玩家取得、交易與排列。放置區承載排列，手機則辨識各片圖像。</p>';$('#scanTrigger').textContent=digital?'返回實體拼圖':'看看掃描後的內容';const viewer=$('.scan-viewer');viewer.classList.remove('is-scanning');if(digital&&!reducedMotion.matches){void viewer.offsetWidth;viewer.classList.add('is-scanning');}}
viewTabs.forEach(t=>t.addEventListener('click',()=>setView(t)));tabKeyboard(viewTabs,setView);$('#scanTrigger').addEventListener('click',()=>setView(digital?viewTabs[0]:viewTabs[1]));
const actions={
 explore:{kicker:'增加資訊',title:'下一片，會帶來什麼？',text:'透過探索取得拼圖，再用手機掃描，判斷本局圖片與附加內容，思考它與現有排列的關係。',question:'「先取得更多資訊，再決定怎麼排列。」',state:'取得新拼圖'},
 trade:{kicker:'玩家之間的選擇',title:'你願意用哪一片交換？',text:'觀察自己與其他玩家的需求，決定和誰交換、交換哪片。你缺少的圖像，也許正是對手手上的那一片。',question:'「這次交換，能讓我更接近完整圖像嗎？」',state:'與其他玩家交換拼圖'},
 reason:{kicker:'把資訊連成推論',title:'這些線索，指向哪個謎底？',text:'整理已看到的圖片與歷史線索，比較各方排列，推測紅、藍、綠三方各自的謎底。完成自己的圖像之外，也要理解其他玩家的圖像。',question:'「我知道的線索，足夠判斷三方答案了嗎？」',state:'觀察圖片、整理線索、推測謎底'},
 chance:{kicker:'運用實體卡效果',title:'現在，是改變局勢的時候嗎？',text:'依實體機會卡與桌遊規則處理效果，思考當下適合的選擇。道具由實體卡執行，App 不抽取或管理道具。',question:'「此刻使用卡片效果，會如何影響調查？」',state:'依實體卡牌效果行動'}
};
const actionTabs=$$('.action-tabs [role=tab]');
function setAction(tab){const key=tab.dataset.action,a=actions[key];actionTabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});$('#actionPanel').setAttribute('aria-labelledby',tab.id);$('#actionKicker').textContent=a.kicker;$('#actionTitle').textContent=a.title;$('#actionText').textContent=a.text;$('#actionQuestion').textContent=a.question;$('#tableState').textContent=a.state;$('.decision-table').dataset.action=key;}
actionTabs.forEach(t=>t.addEventListener('click',()=>setAction(t)));tabKeyboard(actionTabs,setAction);
const npcLines={story:{label:'故事開場',text:'你們將化身偵探，穿越時空，回到歷史的現場。'},actions:{label:'行動說明',text:'輪到你時，請在桌面宣告探索、交易、推理或機會。手機只協助查看內容，不代替你管理實體行動。'},browse:{label:'單片查看',text:'把鏡頭對準實體排列，就能觀看多片圖片。點選其中一片查看詳細內容；即使移開拼圖，已開啟的內容仍會保留。'},hint:{label:'提示解鎖',text:'提示類需要完成對應的 AR 互動，才能取得敘事線索。道具依實體卡處理；重複掃描與閱讀不會消耗機會。'}};
$$('[data-npc]').forEach(button=>button.addEventListener('click',()=>{const line=npcLines[button.dataset.npc];$$('[data-npc]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('#npcContext').textContent=line.label;$('#npcDialogue').textContent=line.text;}));
const grid=$('.fragment-grid');
function selectFragment(index){const hint=index%2===0;$$('.fragment-tile').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));$('#fragmentType').textContent=hint?'提示類':'機會類';$('#fragmentType').dataset.type=hint?'hint':'chance';$('#fragmentName').textContent='第 '+(index+1)+' 片';$('#selectedFragment').style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%';$('#selectedFragment').setAttribute('aria-label','第 '+(index+1)+' 片的數位圖片');$('#fragmentDetailTitle').textContent=hint?'圖片可直接查看，線索須完成挑戰。':'圖片與說明可查看，卡牌在實體處理。';$('#fragmentDetailText').textContent=hint?'點開提示類拼圖可先看單片圖片；進一步完成 AR 互動，成功後才獲得這片綁定的數位提示卡。':'點開機會類拼圖可看單片圖片與說明；依桌遊規則抽取、使用實體機會卡，App 不抽卡、不管理道具。';const link=$('#fragmentDetailLink');link.textContent=hint?'看 AR 挑戰與提示卡':'看機會類單片流程';link.href=hint?'#challenge':'#journey';link.dataset.type=hint?'hint':'chance';}
for(let i=0;i<9;i++){const button=document.createElement('button');button.className='fragment-tile';button.dataset.fragment=String(i);button.setAttribute('aria-pressed',String(i===0));button.setAttribute('aria-label','查看第 '+(i+1)+' 片，'+(i%2===0?'提示類':'機會類'));button.style.backgroundImage='url("'+asset('sample-a.webp')+'")';button.style.backgroundPosition=(i%3*50)+'% '+(Math.floor(i/3)*50)+'%';const label=document.createElement('span');label.textContent=i%2===0?'提示類':'機會類';button.append(label);button.addEventListener('click',()=>selectFragment(i));grid.append(button);}
const hintCard=$('#hintCard'),unlock=$('#unlockHint');let hintUnlocked=false,hintVisible=false;
function renderHintGate(message){hintCard.disabled=!hintUnlocked;hintCard.classList.toggle('is-flipped',hintVisible);$('.challenge-visual').classList.toggle('is-unlocked',hintUnlocked);hintCard.setAttribute('aria-pressed',String(hintVisible));hintCard.setAttribute('aria-label',!hintUnlocked?'提示卡鎖定，須挑戰成功':hintVisible?'收起已取得的提示卡':'查看已取得的提示卡');unlock.setAttribute('aria-pressed',String(hintUnlocked));unlock.textContent=hintUnlocked?'重新示範':'示意：挑戰成功';$('.card-back strong').textContent=hintUnlocked?'已取得提示卡':'提示卡鎖定';$('#hintCaption').textContent=hintVisible?'挑戰成功・獲得數位提示卡':hintUnlocked?'提示卡已取得，可點擊查看':'尚未取得數位提示卡';$('#hintGateStatus').textContent=message;}
unlock.addEventListener('click',()=>{hintUnlocked=!hintUnlocked;hintVisible=hintUnlocked;renderHintGate(hintUnlocked?'挑戰成功，獲得這片綁定的數位提示卡。':'尚未成功，提示卡保持鎖定。');});
$('#failHint').addEventListener('click',()=>{hintUnlocked=false;hintVisible=false;renderHintGate('挑戰失敗，提示卡仍鎖定；玩家可重新挑戰。');});
hintCard.addEventListener('click',()=>{if(!hintUnlocked)return;hintVisible=!hintVisible;renderHintGate('提示卡已取得，可再次點開查看。');});
const chapters={entry:'首頁與開局',intro:'說明、故事與起始引導',browse:'掃描與單片查看',challenge:'提示類 AR 挑戰分支',ending:'驗證、作答與共同揭曉'};
const journeySteps=[
 {id:'home',group:'entry',title:'首頁・開始調查',text:'從首頁按「開始調查」，進入開局選擇。',image:'home'},
 {id:'room',group:'entry',title:'建立或加入房間',text:'選擇線上建房或加入；三人進入同一房間。亦保留離線遊玩。',image:'room'},
 {id:'lobby',group:'entry',title:'選擇顏色，等待開局',text:'紅、藍、綠三方各選不同顏色，準備好後開始同一局。',image:'lobby'},
 {id:'rules-actions',group:'intro',title:'遊玩說明・桌面行動',text:'先了解探索、交易、推理與機會，並確認手機的輔助角色。',image:'rules-actions'},
 {id:'rules-arrange',group:'intro',title:'遊玩說明・排列與單片',text:'鏡頭對準排列看整體；點開任意一片可查看詳細內容。',image:'rules-arrange'},
 {id:'rules-cards',group:'intro',title:'遊玩說明・提示與機會',text:'提示類須通過 AR 互動；機會卡依實體桌遊規則處理。',image:'rules-cards'},
 {id:'story',group:'intro',title:'故事開場・NPC 敘事',text:'由譯碼使者介紹穿越調查的背景，帶玩家進入歷史情境。',image:'story'},
 {id:'guide-find',group:'intro',title:'起始引導・找指定拼圖',text:'依提示取得指定編號的起始拼圖，再用鏡頭掃描。',image:'guide-find'},
 {id:'single',group:'intro',title:'起始引導・查看圖片',text:'查看起始片本局綁定的圖片，了解提示挑戰入口。',image:'single'},
 {id:'guide-place',group:'intro',title:'起始引導・放置拼圖',text:'將拼圖放到個人放置區，接著開始自由查看；此步驟不驗證排列、不結束回合。',image:'guide-place'},
 {id:'scan-few',group:'browse',title:'自由查看・掃描已取得拼圖',text:'鏡頭辨識已取得的拼圖，顯示本局圖片與提示類／機會類標籤。',image:'scan-few'},
 {id:'scan',group:'browse',title:'多片排列・整體預覽',text:'鏡頭對準實體排列，顯示數位圖像；每片都能點開查看。',image:'scan'},
 {id:'hint-detail',group:'browse',title:'單片詳細・提示類',text:'先查看單片圖片；點「開始提示挑戰」進入 AR，成功後才獲得數位提示卡。',image:'hint-detail'},
 {id:'chance-detail',group:'browse',title:'單片詳細・機會類',text:'查看單片圖片，並可點「查看機會卡」閱讀說明；抽卡與效果依實體規則處理。',image:'chance-detail'},
 {id:'hunt-ready',group:'challenge',title:'AR 挑戰・操作說明',text:'由提示類單片進入，先了解瞄準、下拉蓄力與射擊方式。',image:'hunt-ready'},
 {id:'hunt',group:'challenge',title:'AR 互動・尋找並射擊',text:'15 秒內命中 2 件指定目標；第三次擊中干擾物即失敗，可重試。',image:'hunt'},
 {id:'hunt-success',group:'challenge',title:'挑戰成功',text:'成功後才開放查看這片拼圖綁定的數位提示卡。',image:'hunt-success'},
 {id:'hint',group:'challenge',title:'獲得數位提示卡',text:'查看歷史線索，帶回調查與推理，判斷圖像所對應的謎底。',image:'hint'},
 {id:'verified',group:'ending',title:'完成自己的拼圖',text:'排列通過驗證並記錄完成順序；鎖答前仍能返回自由查看。',image:'verified'},
 {id:'candidates',group:'ending',title:'查看本局 A～F 候選',text:'進入最終作答階段，才顯示這一局的候選名稱對照。',image:'candidates'},
 {id:'answer',group:'ending',title:'各自回答三方謎底',text:'每位玩家在自己的手機選擇紅、藍、綠三方答案並鎖定。',image:'answer'},
 {id:'result',group:'ending',title:'共同公布結果',text:'公布三方謎底、完成順序與各位玩家的答題結果。',image:'result'},
 {id:'reveal',group:'ending',title:'謎底卡與延伸探索',text:'點開完整謎底卡，閱讀牌面與 Hashtag，再自主探索歷史關聯。',image:'reveal'}
];
let journeyIndex=0;
function renderJourneyList(group){$('.journey-steps').replaceChildren();journeySteps.filter(s=>s.group===group).forEach(s=>{const li=document.createElement('li'),button=document.createElement('button');button.dataset.step=s.id;button.setAttribute('aria-pressed','false');const dot=document.createElement('span');dot.className='step-dot';dot.setAttribute('aria-hidden','true');const copy=document.createElement('span'),title=document.createElement('strong'),description=document.createElement('small');title.textContent=s.title;description.textContent=s.text;if(s.missing){const tag=document.createElement('em');tag.className='missing-tag';tag.textContent='待補截圖';title.append(tag);}copy.append(title,description);button.append(dot,copy);button.addEventListener('click',()=>selectJourney(s.id));li.append(button);$('.journey-steps').append(li);});}
function selectJourney(id){const index=journeySteps.findIndex(s=>s.id===id);if(index<0)return;journeyIndex=index;const s=journeySteps[index];if(!$('.journey-steps [data-step="'+s.id+'"]'))renderJourneyList(s.group);$$('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chapter===s.group)));$$('.journey-steps button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.step===s.id)));$('#journeyChapterTitle').textContent=chapters[s.group];$('#journeyImageButton').hidden=!!s.missing;$('#journeyMissing').hidden=!s.missing;if(s.missing){$('#journeyMissingTitle').textContent=s.title;$('#journeyCaption').textContent='待補實際截圖・'+s.title;}else{const img=$('#journeyImage');img.src=asset(s.image+'.webp');img.alt=s.title+'：'+s.text;$('#journeyImageButton').dataset.full=img.src;$('#journeyCaption').textContent='App 實際畫面・'+s.title;}$('#journeyPrevious').disabled=index===0;$('#journeyNext').disabled=index===journeySteps.length-1;const phone=$('.journey-phone');phone.classList.remove('switching');if(!reducedMotion.matches){void phone.offsetWidth;phone.classList.add('switching');}if(innerWidth<=800){const selected=$('.journey-steps [aria-pressed="true"]'),list=$('.journey-steps');list.scrollTo({left:selected.getBoundingClientRect().left-list.getBoundingClientRect().left+list.scrollLeft,behavior:reducedMotion.matches?'instant':'smooth'});}}
$$('[data-chapter]').forEach(button=>button.addEventListener('click',()=>selectJourney(journeySteps.find(s=>s.group===button.dataset.chapter).id)));
$('#journeyPrevious').addEventListener('click',()=>selectJourney(journeySteps[journeyIndex-1]?.id));$('#journeyNext').addEventListener('click',()=>selectJourney(journeySteps[journeyIndex+1]?.id));
$('#fragmentDetailLink').addEventListener('click',e=>{if(e.currentTarget.dataset.type==='chance')selectJourney('chance-detail');});
renderJourneyList('entry');selectJourney('home');
const dialog=$('#imageDialog');let lastImageTrigger=null;
$$('[data-full]').forEach(b=>b.addEventListener('click',()=>{lastImageTrigger=b;$('#dialogImage').src=b.dataset.full;$('#dialogImage').alt=$('img',b)?.alt||'App 實際畫面';$('#dialogCaption').textContent=$('#dialogImage').alt;dialog.showModal();}));
$('#closeDialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>lastImageTrigger?.focus());
