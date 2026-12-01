const $=s=>document.querySelector(s),chapters=window.CHAPTERS;
const questions=chapters.flatMap(c=>c.questions.map(q=>({...q,chapter:c.id})));
let current=1,query='',onlyBookmarks=false;
let saved;try{saved=JSON.parse(localStorage.getItem('hdream-study-v1')||'{}');}catch{saved={};}
const mastered=new Set(saved.mastered||[]),bookmarks=new Set(saved.bookmarks||[]),opened=new Set(['q-1-1']);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function persist(){try{localStorage.setItem('hdream-study-v1',JSON.stringify({mastered:[...mastered],bookmarks:[...bookmarks]}));}catch{toast('浏览器未允许保存；标记仅保留到本次关闭前。');}updateProgress();}
function updateProgress(){$('#progress-text').textContent=`${mastered.size} / ${questions.length}`;$('#progress').style.width=`${mastered.size/questions.length*100}%`;}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200);}
function renderNav(){$('#chapters').innerHTML=chapters.map(c=>`<a href="#ch-${c.id}" class="chapter-link ${current===c.id&&!query&&!onlyBookmarks?'active':''}"><span class="chapter-no">0${c.id}</span><span><small>第${c.id}章</small><strong>${c.id===3?'二阶矩过程的<br>均方微积分':c.title}</strong></span><span class="chapter-count">${c.questions.length}</span></a>`).join('');}
function card(q){const marked=mastered.has(q.id),bookmarked=bookmarks.has(q.id);return `<article class="question ${marked?'mastered':''}" id="${q.id}"><div class="question-top"><span class="question-number">${String(q.chapter).padStart(2,'0')} / ${String(q.number).padStart(2,'0')}</span><div class="question-actions"><button data-action="bookmark" data-id="${q.id}" class="bookmark ${bookmarked?'selected':''}" aria-pressed="${bookmarked}" aria-label="${bookmarked?'取消收藏':'收藏'}第${q.chapter}章第${q.number}题">${bookmarked?'★':'☆'}</button><button data-action="master" data-id="${q.id}" aria-pressed="${marked}" class="master-btn ${marked?'selected':''}">${marked?'✓ 已掌握':'○ 标记掌握'}</button></div></div><h3>${esc(q.title)}</h3><div class="prompt prose">${q.prompt}</div><button class="disclosure" data-action="toggle" data-id="${q.id}" aria-expanded="${opened.has(q.id)}" aria-controls="answer-${q.id}"><span>${opened.has(q.id)?'收起详解':'查看详细解答'}</span><span class="disclosure-icon">${opened.has(q.id)?'−':'+'}</span></button><div class="answer-panel" id="answer-${q.id}" ${opened.has(q.id)?'':'hidden'}><section class="answer-section"><h4><span>01</span>详细解答</h4><div class="prose">${q.answer}</div></section><section class="knowledge answer-section"><h4><span>02</span>对应知识点</h4><div class="prose">${q.knowledge}</div></section><section class="approach answer-section"><h4><span>03</span>本题思路</h4><div class="prose">${q.approach}</div></section><section class="refs answer-section"><h4><span>04</span>课件位置与类似题型</h4>${q.source?`<p class="source-note">${esc(q.source)}</p>`:''}${q.refs.length?`<ul>${q.refs.map(([c,p,label])=>`<li><a target="_blank" rel="noopener" href="sources/chapter-${c}.pdf#page=${p}"><span class="ref-chapter">第${c}章 · P${p}</span><span>${esc(label)}</span><span class="ref-arrow">↗</span></a></li>`).join('')}</ul>`:'<p class="source-note">原课件精确页码待核对，请依据上方知识点定位相应小节。</p>'}</section></div></article>`;}
function visibleQuestions(){return questions.filter(q=>(query||onlyBookmarks||q.chapter===current)&&(!query||q.search.toLowerCase().includes(query.toLowerCase()))&&(!onlyBookmarks||bookmarks.has(q.id)));}
function render(){renderNav();const c=chapters.find(c=>c.id===current),filtered=visibleQuestions(),special=query||onlyBookmarks;
$('#chapter-heading').innerHTML=special?`<div class="chapter-heading"><div class="eyebrow">${onlyBookmarks?'MY COLLECTION':'SEARCH RESULTS'}</div><h2>${onlyBookmarks?'我的收藏题':'全章搜索'}</h2><p class="chapter-description">${query?`关键词「${esc(query)}」`:'收藏需要再回看的题目，集中复习。'}</p></div>`:`<div class="chapter-heading"><div class="chapter-kicker"><span>CHAPTER 0${c.id}</span><div></div><span>${c.questions.length} 道习题</span></div><h2>${esc(c.title)}</h2><p class="chapter-description">${esc(c.description)}</p><div class="tags">${c.topics.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p class="chapter-notice"><span>材料说明</span>${esc(c.notice)}</p></div>`;
$('#result-label').textContent=`${special?'找到':'本章共'} ${filtered.length} 道题`;
$('#questions').innerHTML=filtered.length?filtered.map(card).join(''):'<div class="empty"><span>∅</span><h3>暂时没有符合条件的题目</h3><p>试试更简短的关键词，或返回章节继续阅读。</p><button data-action="reset">返回全部章节</button></div>';
$('.outline-title').textContent=special?'结果目录':'本章题目';$('#question-nav').innerHTML=filtered.map(q=>`<a href="#${q.id}"><span>${special?q.chapter+'.':''}${String(q.number).padStart(2,'0')}</span>${esc(q.title)}</a>`).join('');$('#bookmarks').setAttribute('aria-pressed',onlyBookmarks);$('#bookmarks').classList.toggle('active',onlyBookmarks);updateProgress();}
function route(){const hash=location.hash.slice(1);if(hash.startsWith('ch-')){current=Number(hash.slice(3))||1;if(!chapters.some(c=>c.id===current))current=1;query='';$('#search').value='';onlyBookmarks=false;render();window.scrollTo({top:0,behavior:'instant'});}else if(hash.startsWith('q-')){const q=questions.find(x=>x.id===hash);if(q){current=q.chapter;query='';$('#search').value='';onlyBookmarks=false;opened.add(q.id);render();requestAnimationFrame(()=>document.getElementById(q.id).scrollIntoView({block:'start',behavior:'smooth'}));}}else render();}
$('#questions').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const id=b.dataset.id;switch(b.dataset.action){case'toggle':{const panel=document.getElementById(`answer-${id}`);if(opened.has(id))opened.delete(id);else opened.add(id);panel.hidden=!opened.has(id);b.setAttribute('aria-expanded',opened.has(id));b.innerHTML=`<span>${opened.has(id)?'收起详解':'查看详细解答'}</span><span class="disclosure-icon">${opened.has(id)?'−':'+'}</span>`;break;}case'bookmark':{bookmarks.has(id)?bookmarks.delete(id):bookmarks.add(id);persist();b.classList.toggle('selected',bookmarks.has(id));b.textContent=bookmarks.has(id)?'★':'☆';b.setAttribute('aria-pressed',bookmarks.has(id));b.setAttribute('aria-label',`${bookmarks.has(id)?'取消收藏':'收藏'}第${questions.find(q=>q.id===id).chapter}章第${questions.find(q=>q.id===id).number}题`);if(onlyBookmarks)render();break;}case'master':{mastered.has(id)?mastered.delete(id):mastered.add(id);persist();b.classList.toggle('selected',mastered.has(id));b.textContent=mastered.has(id)?'✓ 已掌握':'○ 标记掌握';b.setAttribute('aria-pressed',mastered.has(id));b.closest('.question').classList.toggle('mastered',mastered.has(id));break;}case'reset':query='';onlyBookmarks=false;$('#search').value='';render();}});
$('#search').addEventListener('input',e=>{query=e.target.value.trim();render();});$('#bookmarks').onclick=()=>{onlyBookmarks=!onlyBookmarks;render();};
$('#expand-all').onclick=()=>{visibleQuestions().forEach(q=>opened.add(q.id));render();};$('#collapse-all').onclick=()=>{visibleQuestions().forEach(q=>opened.delete(q.id));render();};
$('#print').onclick=()=>window.print();$('#source-btn').onclick=()=>$('#sources').showModal();$('#close-sources').onclick=()=>$('#sources').close();$('#sources').addEventListener('click',e=>{if(e.target===$('#sources')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
window.addEventListener('hashchange',route);document.querySelectorAll('a[href="#main"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}));route();

$('#chapters').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();route();}});

// Keep the user's reading colors independent from progress and bookmarks.
const paletteColors={sage:'#6b8f80',blue:'#668db4',rose:'#bd7e8d',lavender:'#8a80b6'};
const paletteSelect=$('#palette-preset'),paletteColor=$('#palette-color');
const paletteStorageKey='hdream-question-palette-v1';
function applyPalette(name,color,save=true){
  if(!Object.hasOwn(paletteColors,name)&&name!=='custom')name='sage';
  const chosen=name==='custom'&&/^#[0-9a-f]{6}$/i.test(color||'')?color:(paletteColors[name]||paletteColors.sage);
  if(name==='custom'&&!/^#[0-9a-f]{6}$/i.test(color||''))name='sage';
  function tint(amount){const rgb=[1,3,5].map(i=>parseInt(chosen.slice(i,i+2),16));return '#'+rgb.map(c=>Math.round(c+(255-c)*amount).toString(16).padStart(2,'0')).join('');}
  const style=document.documentElement.style;
  style.setProperty('--question-a',tint(.87));style.setProperty('--question-b',tint(.93));
  style.setProperty('--question-border',tint(.54));style.setProperty('--question-detail',tint(.96));
  paletteSelect.value=name;paletteColor.value=chosen;
  if(save){try{localStorage.setItem(paletteStorageKey,JSON.stringify({name,color:chosen}));}catch{toast('配色已应用，但浏览器未允许保存。');}}
}
try{const p=JSON.parse(localStorage.getItem(paletteStorageKey)||'null');applyPalette(p?.name||'sage',p?.color,false);}catch{applyPalette('sage',null,false);}
paletteSelect.addEventListener('change',()=>applyPalette(paletteSelect.value,paletteColor.value));
paletteColor.addEventListener('input',()=>applyPalette('custom',paletteColor.value));

// Page backgrounds are independent of question colors and study progress.
const pageBackgrounds={paper:'#f6f5f0',blue:'#edf3fa',green:'#edf4ef',gray:'#f0f2f4',night:'#17232d'};
const backgroundSelect=$('#background-preset'),backgroundColor=$('#background-color');
const backgroundStorageKey='hdream-page-background-v1';
function applyPageBackground(name,color,save=true){
  if(!Object.hasOwn(pageBackgrounds,name)&&name!=='custom')name='paper';
  if(name==='custom'&&!/^#[0-9a-f]{6}$/i.test(color||''))name='paper';
  const bg=name==='custom'?color:pageBackgrounds[name];
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const mix=(a,b,t)=>'#'+rgb(a).map((c,i)=>Math.round(c+(rgb(b)[i]-c)*t).toString(16).padStart(2,'0')).join('');
  const luminance=hex=>rgb(hex).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  let ink=contrast(bg,'#233a36')>=contrast(bg,'#f5f7f6')?'#233a36':'#f5f7f6';
  if(contrast(bg,ink)<4.5)ink=contrast(bg,'#000000')>=contrast(bg,'#ffffff')?'#000000':'#ffffff';
  let panel=mix(bg,ink,.04);
  if(contrast(panel,ink)<4.5)panel=bg;
  const candidate=ink==='#233a36'?'#53665d':'#c0cdc8';
  const muted=Math.min(contrast(candidate,bg),contrast(candidate,panel))>=4.5?candidate:ink;
  const values={'--page-bg':bg,'--page-panel':panel,'--page-ink':ink,'--page-muted':muted,'--page-line':mix(bg,ink,.22)};
  for(const [key,value] of Object.entries(values))document.documentElement.style.setProperty(key,value);
  backgroundSelect.value=name;backgroundColor.value=bg;
  if(save){try{localStorage.setItem(backgroundStorageKey,JSON.stringify({name,color:bg}));}catch{toast('背景已应用，但浏览器未允许保存。');}}
}
try{const p=JSON.parse(localStorage.getItem(backgroundStorageKey)||'null');applyPageBackground(p?.name||'paper',p?.color,false);}catch{applyPageBackground('paper',null,false);}
backgroundSelect.addEventListener('change',()=>applyPageBackground(backgroundSelect.value,backgroundColor.value));
backgroundColor.addEventListener('input',()=>applyPageBackground('custom',backgroundColor.value));
