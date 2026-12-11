/* Curated, unattended exhibition walkthrough. No game actions are automated. */
(()=>{
  'use strict';
  const launch=document.getElementById('exhibitStart');
  if(!launch)return;
  const media=name=>window.FUCHENG_ASSETS?.[name]||'assets/'+name;
  const scenes=[
    {id:'goal',label:'玩什麼',seconds:12,kicker:'三人歷史推理桌遊',title:'拼出自己的圖像，\n推理三方的謎底。',text:'三人各持手機，在同一桌探索、交換拼圖，從圖像與歷史線索，判斷紅、藍、綠三方各自的答案。',takeaway:'你缺的拼圖，可能就在對手手上。',visual:'hero'},
    {id:'objects',label:'用什麼玩',seconds:14,kicker:'實體物件 × Android App',title:'桌上做選擇，\n手機找線索。',text:'27 片實體拼圖、個人 3×3 放置區與實體機會卡，搭配三人的手機，一起構成這款桌遊。',takeaway:'取得、交換、排列在桌面；圖片、AR、線索與驗證在 App。',visual:'objects'},
    {id:'start',label:'怎麼開始',seconds:16,kicker:'三人加入同一局',title:'開局後，\n先找自己的起始片。',text:'從「開始調查」建立或加入房間，選擇紅、藍、綠三方。跟著說明與 NPC 引導，找指定拼圖、查看圖片，再放上個人放置區。',takeaway:'每次開新局，都會重新配置謎底、圖片與線索。',visual:'phones',frames:[['home','首頁・開始調查'],['lobby','三人選色，加入同一局'],['guide-place','依引導放上個人放置區']]},
    {id:'scan',label:'怎麼查看',seconds:18,kicker:'掃描排列・點開任意一片',title:'同一桌拼圖，\n還有一層數位故事。',text:'鏡頭對準實體排列，看本局綁定的數位圖片。每片都能點開；單片開啟後，移開鏡頭也能繼續查看。',takeaway:'提示類：挑戰成功拿線索。機會類：依實體卡規則處理。',visual:'phones',frames:[['scan','多片排列・整體預覽'],['hint-detail','提示類・進入 AR 挑戰'],['chance-detail','機會類・抽卡與效果在桌面處理']]},
    {id:'ar',label:'怎麼拿線索',seconds:18,kicker:'提示類拼圖的 AR 分支',title:'完成 AR 挑戰，\n才獲得提示卡。',text:'轉動手機找目標，下拉蓄力後放開射擊。15 秒內命中 2 件指定物件；第三次擊中干擾物即失敗，可重新挑戰。',takeaway:'成功取得歷史線索，再帶回桌面推理。',visual:'phones',frames:[['hunt','AR 互動・尋找並射擊目標'],['hunt-success','挑戰成功・開放查看提示牌'],['hint','獲得數位提示卡・整理歷史線索']]},
    {id:'turn',label:'輪到你做什麼',seconds:16,kicker:'每回合，四種行動選一種',title:'觀察對手，\n決定下一步。',text:'你的選擇會改變資訊與拼圖的流向。是探索新拼圖、提出交換、整理推論，還是使用實體機會卡？',takeaway:'行動在桌面宣告與執行，App 協助查看與調查。',visual:'actions'},
    {id:'reason',label:'怎麼推理',seconds:16,kicker:'拼好圖像之外，也要理解其他玩家',title:'這片該交換嗎？\n線索又指向誰？',text:'觀察三方的圖片、排列與進展，把自己取得的線索連起來。決定需要哪片、願意交換什麼，並推測三方各自的謎底。',takeaway:'完成自己的拼圖，也要判斷三方答案。',visual:'reason'},
    {id:'finish',label:'怎麼結束',seconds:10,kicker:'驗證拼圖・各自作答・共同揭曉',title:'拼圖完成後，\n回答三方的謎底。',text:'驗證自己的排列，記錄完成順序，再各自回答紅、藍、綠三方謎底，最後共同公布結果。',takeaway:'三方全答對者，以拼圖驗證完成順序判勝負；無人全對則平手。',visual:'phones',frames:[['answer','各自選擇三方答案'],['result','共同公布謎底與結果']]}
  ];
  const actionData=[
    {key:'explore',name:'探索',text:'取得新拼圖，增加可觀察的資訊。',quote:'「先看下一片，還會帶來什麼？」'},
    {key:'trade',name:'交易',text:'觀察彼此需求，決定和誰交換哪片。',quote:'「你手上的那片，我想拿這片交換。」'},
    {key:'reason',name:'推理',text:'整理圖像與線索，推測三方謎底。',quote:'「這些線索，是否指向同一個答案？」'},
    {key:'chance',name:'機會',text:'依實體機會卡的規則執行效果。',quote:'「現在使用卡片，能改變什麼？」'}
  ];
  const screen=document.createElement('section');screen.id='exhibit';screen.className='exhibit';screen.hidden=true;
  screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-label','府城時空譯碼展覽循環播放');
  screen.innerHTML=`<header class="exhibit-header"><div class="exhibit-brand"><span class="seal" aria-hidden="true">譯</span><div>府城時空譯碼<small>三人歷史推理桌遊</small></div></div><p class="exhibit-now"><span id="exhibitStatus">自動循環</span><span id="exhibitCount"></span></p></header>
  <div class="exhibit-stage" id="exhibitStage"><div class="exhibit-copy"><p class="exhibit-kicker" id="exhibitKicker"></p><h2 id="exhibitTitle"></h2><p class="exhibit-description" id="exhibitText"></p><div class="exhibit-takeaway" id="exhibitTakeaway"></div></div><div class="exhibit-art" id="exhibitArt"></div></div>
  <footer class="exhibit-footer"><nav class="exhibit-route" aria-label="精選玩法段落"></nav><div class="exhibit-controls"><div class="exhibit-transport"><button id="exhibitPrevious" aria-label="上一段">上一段</button><button id="exhibitPause" aria-pressed="false">暫停</button><button id="exhibitNext" aria-label="下一段">下一段</button></div><label class="exhibit-speed">節奏<select id="exhibitSpeed"><option value="1">每輪 2 分鐘</option><option value="1.5">每輪 3 分鐘</option></select></label><div class="exhibit-window"><button id="exhibitFullscreen">全螢幕</button><button id="exhibitExit">返回網頁</button></div></div></footer>`;
  document.body.append(screen);
  const $=selector=>screen.querySelector(selector), route=$('.exhibit-route');
  scenes.forEach((scene,i)=>{const button=document.createElement('button');button.textContent=scene.label;button.dataset.scene=String(i);button.addEventListener('click',()=>show(i));const fill=document.createElement('span');fill.className='exhibit-route-fill';fill.setAttribute('aria-hidden','true');button.append(fill);route.append(button);});
  let active=false,index=0,elapsed=0,factor=1,paused=false,raf=0,lastTime=0,lastFrame=-1,returnFocus=null,scrollY=0,wakeLock=null,ownsFullscreen=false,loopCount=0;
  const outside=[...document.body.children].filter(e=>e!==screen&&!e.matches('script,#lightTunnel,.light-tunnel-shade'));
  const inertBefore=new Map();
  function img(name,alt,cls=''){return `<img class="${cls}" src="${media(name)}" alt="${alt}">`;}
  function phone(name,label){return `<figure class="exhibit-device"><div class="exhibit-phone">${img(name+'.webp',label)}</div><figcaption>${label}</figcaption></figure>`;}
  function visual(scene){
    if(scene.visual==='hero')return `<div class="exhibit-hero-visual"><figure class="exhibit-tabletop">${img('tabletop.webp','桌上可取得、交換與排列的實體拼圖')}<figcaption>同一桌，三方一起調查</figcaption></figure>${phone('scan','手機掃描，看本局數位圖片')}<div class="exhibit-facts"><span>3 位玩家</span><span>3 台手機</span><span>27 片實體拼圖</span></div></div>`;
    if(scene.visual==='objects')return `<div class="exhibit-object-pair"><article>${img('tabletop.webp','實體拼圖與桌面排列')}<h3>實體物件</h3><p>拼圖・放置區・機會卡</p><strong>取得、交換、排列、卡牌行動</strong></article><article>${img('scan.webp','App 掃描顯示數位圖片','exhibit-object-app')}<h3>應用程式</h3><p>圖片・AR・線索・NPC</p><strong>開局配置、內容查看與驗證</strong></article></div>`;
    if(scene.visual==='phones')return `<div class="exhibit-screen-demo">${phone(scene.frames[0][0],scene.frames[0][1])}<div class="exhibit-frame-path">${scene.frames.map((frame,i)=>`<span data-frame="${i}">${frame[1]}</span>`).join('')}</div></div>`;
    if(scene.visual==='actions')return `<div class="exhibit-action-demo"><div class="exhibit-players"><span class="red-player">紅方</span><span class="blue-player">藍方</span><span class="green-player">綠方</span></div><div class="exhibit-action-grid">${actionData.map(a=>`<div data-action="${a.key}"><h3>${a.name}</h3><p>${a.text}</p></div>`).join('')}</div><p class="exhibit-choice" id="exhibitChoice"></p></div>`;
    return `<div class="exhibit-reason-demo"><div class="exhibit-reason-players">${['紅方','藍方','綠方'].map((name,i)=>`<div><span class="${['red','blue','green'][i]}-player">${name}</span><div class="exhibit-puzzle" style="--puzzle:${i}">${Array.from({length:9},(_,n)=>`<i style="background-image:url('${media(i===1?'sample-b.webp':'sample-a.webp')}');background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></i>`).join('')}</div><strong>這方的謎底是什麼？</strong></div>`).join('')}</div><div class="exhibit-reason-question"><span>觀察三方圖像</span><span>整理歷史線索</span><span>做出交易與答案判斷</span></div><p class="exhibit-visual-note">圖像配置為說明示意</p></div>`;
  }
  function show(next){
    index=(next+scenes.length)%scenes.length;elapsed=0;lastTime=0;lastFrame=-1;
    const scene=scenes[index];screen.dataset.scene=scene.id;
    $('#exhibitKicker').textContent=scene.kicker;$('#exhibitTitle').textContent=scene.title;$('#exhibitText').textContent=scene.text;$('#exhibitTakeaway').textContent=scene.takeaway;$('#exhibitCount').textContent=`${index+1} / ${scenes.length}`;
    $('#exhibitArt').innerHTML=visual(scene);
    route.querySelectorAll('button').forEach((button,i)=>{button.setAttribute('aria-current',i===index?'step':'false');button.style.setProperty('--progress',i<index?'100%':'0%');});
    updateVisual();
  }
  function updateVisual(){
    const scene=scenes[index],parts=scene.frames?.length||(scene.visual==='actions'?4:1);
    const nextFrame=Math.min(parts-1,Math.floor(elapsed/(scene.seconds*factor*1000)*parts));
    if(nextFrame===lastFrame)return;lastFrame=nextFrame;
    if(scene.frames){const frame=scene.frames[nextFrame],image=$('.exhibit-phone img');image.src=media(frame[0]+'.webp');image.alt=frame[1];$('.exhibit-device figcaption').textContent=frame[1];screen.querySelectorAll('[data-frame]').forEach((el,i)=>el.classList.toggle('is-active',i===nextFrame));}
    if(scene.visual==='actions'){const action=actionData[nextFrame];screen.querySelectorAll('[data-action]').forEach(el=>el.classList.toggle('is-active',el.dataset.action===action.key));$('#exhibitChoice').textContent=action.quote;}
  }
  function stopClock(){if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0;}
  function wake(){if(active&&!paused&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;if(!active||paused||document.hidden){lastTime=0;return;}
    if(lastTime)elapsed+=Math.min(now-lastTime,1000);lastTime=now;
    if(elapsed>=scenes[index].seconds*factor*1000){if(index===scenes.length-1)loopCount++;show(index+1);}
    const percent=Math.min(100,elapsed/(scenes[index].seconds*factor*1000)*100);
    route.children[index].style.setProperty('--progress',percent+'%');updateVisual();wake();
  }
  function setPaused(value){paused=value;$('#exhibitPause').textContent=paused?'繼續播放':'暫停';$('#exhibitPause').setAttribute('aria-pressed',String(paused));$('#exhibitStatus').textContent=paused?'播放已暫停':'自動循環';stopClock();wake();}
  async function requestWakeLock(){if(!active||document.hidden||!navigator.wakeLock||wakeLock)return;try{const lock=await navigator.wakeLock.request('screen');if(!active){await lock.release();return;}wakeLock=lock;lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;});}catch(_){/* Browser setting may decline; playback remains usable. */}}
  function open(){
    if(active)return;returnFocus=document.activeElement===document.body?launch:document.activeElement;scrollY=window.scrollY;active=true;paused=false;loopCount=0;
    outside.forEach(el=>{inertBefore.set(el,el.inert);el.inert=true;});
    document.body.classList.add('exhibit-mode');screen.hidden=false;setPaused(false);show(0);$('#exhibitPause').focus({preventScroll:true});
    const url=new URL(location.href);url.searchParams.set('exhibit','1');history.replaceState(null,'',url);requestWakeLock();
    // Decode only the curated media ahead of its turn, including offline single-file assets.
    const names=new Set(['tabletop','scan','sample-a','sample-b',...scenes.flatMap(s=>(s.frames||[]).map(f=>f[0]))]);
    names.forEach(name=>{const image=new Image();image.src=media(name+'.webp');image.decode?.().catch(()=>{});});
  }
  function close(){
    if(!active)return;active=false;stopClock();screen.hidden=true;document.body.classList.remove('exhibit-mode');outside.forEach(el=>{el.inert=inertBefore.get(el);});inertBefore.clear();
    if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}
    if(ownsFullscreen&&document.fullscreenElement){document.exitFullscreen().catch(()=>{});}ownsFullscreen=false;
    const url=new URL(location.href);url.searchParams.delete('exhibit');history.replaceState(null,'',url);
    window.scrollTo({top:scrollY,behavior:'instant'});(returnFocus?.isConnected?returnFocus:launch).focus({preventScroll:true});
  }
  launch.addEventListener('click',open);$('#exhibitExit').addEventListener('click',close);$('#exhibitPrevious').addEventListener('click',()=>show(index-1));$('#exhibitNext').addEventListener('click',()=>show(index+1));$('#exhibitPause').addEventListener('click',()=>setPaused(!paused));
  $('#exhibitSpeed').addEventListener('change',event=>{const next=Number(event.target.value);elapsed=elapsed/factor*next;factor=next;lastFrame=-1;updateVisual();});
  const fullscreenButton=$('#exhibitFullscreen');fullscreenButton.hidden=!document.documentElement.requestFullscreen;
  fullscreenButton.addEventListener('click',async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();ownsFullscreen=false;}else{await document.documentElement.requestFullscreen();ownsFullscreen=true;}}catch(_){fullscreenButton.textContent='請使用瀏覽器全螢幕';}});
  document.addEventListener('fullscreenchange',()=>{fullscreenButton.textContent=document.fullscreenElement?'離開全螢幕':'全螢幕';});
  document.addEventListener('visibilitychange',()=>{stopClock();if(!document.hidden){wake();requestWakeLock();}});
  window.addEventListener('pagehide',()=>{stopClock();if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}});window.addEventListener('pageshow',()=>{wake();requestWakeLock();});
  screen.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();close();return;}
    if(event.target.matches('select'))return;
    if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}else if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}else if(event.code==='Space'&&!event.target.matches('button')){event.preventDefault();setPaused(!paused);}
    if(event.key==='Tab'){const items=[...screen.querySelectorAll('button:not([hidden]),select')],first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  });
  // Read-only playback state helps verify long-running loops without changing their timing.
  window.FuchengExhibit={open,close,get state(){return {active,index,scene:scenes[index].id,elapsed,paused,loops:loopCount,totalSeconds:scenes.reduce((sum,s)=>sum+s.seconds,0)*factor};}};
  if(new URL(location.href).searchParams.get('exhibit')==='1')open();
})();
