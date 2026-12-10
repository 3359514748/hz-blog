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
renderQuestionNodes(filtered);
$('.outline-title').textContent=special?'结果目录':'本章题目';$('#question-nav').innerHTML=filtered.map(q=>`<a href="#${q.id}"><span>${special?q.chapter+'.':''}${String(q.number).padStart(2,'0')}</span>${esc(q.title)}</a>`).join('');$('#bookmarks').setAttribute('aria-pressed',onlyBookmarks);$('#bookmarks').classList.toggle('active',onlyBookmarks);updateProgress();}
function route(){const hash=location.hash.slice(1);if(hash.startsWith('ch-')){current=Number(hash.slice(3))||1;if(!chapters.some(c=>c.id===current))current=1;query='';$('#search').value='';onlyBookmarks=false;render();window.scrollTo({top:0,behavior:'instant'});}else if(hash.startsWith('q-')){const q=questions.find(x=>x.id===hash);if(q){current=q.chapter;query='';$('#search').value='';onlyBookmarks=false;opened.add(q.id);render();requestAnimationFrame(()=>document.getElementById(q.id).scrollIntoView({block:'start',behavior:'smooth'}));}}else render();}
$('#questions').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const id=b.dataset.id;switch(b.dataset.action){case'toggle':{const panel=document.getElementById(`answer-${id}`);if(opened.has(id))opened.delete(id);else opened.add(id);panel.hidden=!opened.has(id);b.setAttribute('aria-expanded',opened.has(id));b.innerHTML=`<span>${opened.has(id)?'收起详解':'查看详细解答'}</span><span class="disclosure-icon">${opened.has(id)?'−':'+'}</span>`;break;}case'bookmark':{bookmarks.has(id)?bookmarks.delete(id):bookmarks.add(id);persist();b.classList.toggle('selected',bookmarks.has(id));b.textContent=bookmarks.has(id)?'★':'☆';b.setAttribute('aria-pressed',bookmarks.has(id));b.setAttribute('aria-label',`${bookmarks.has(id)?'取消收藏':'收藏'}第${questions.find(q=>q.id===id).chapter}章第${questions.find(q=>q.id===id).number}题`);if(onlyBookmarks)render();break;}case'master':{mastered.has(id)?mastered.delete(id):mastered.add(id);persist();b.classList.toggle('selected',mastered.has(id));b.textContent=mastered.has(id)?'✓ 已掌握':'○ 标记掌握';b.setAttribute('aria-pressed',mastered.has(id));b.closest('.question').classList.toggle('mastered',mastered.has(id));break;}case'reset':query='';onlyBookmarks=false;$('#search').value='';render();}});
$('#search').addEventListener('input',e=>{query=e.target.value.trim();render();});$('#bookmarks').onclick=()=>{onlyBookmarks=!onlyBookmarks;render();};
$('#expand-all').onclick=()=>{visibleQuestions().forEach(q=>opened.add(q.id));render();};$('#collapse-all').onclick=()=>{visibleQuestions().forEach(q=>opened.delete(q.id));render();};
$('#print').onclick=()=>window.print();$('#source-btn').onclick=()=>$('#sources').showModal();$('#close-sources').onclick=()=>$('#sources').close();$('#sources').addEventListener('click',e=>{if(e.target===$('#sources')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
window.addEventListener('hashchange',route);document.querySelectorAll('a[href="#main"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}));route();

$('#chapters').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();route();}});

function renderQuestionNodes(filtered) {
  const container = $('#questions');
  if (!container.dataset.ready) {
    container.innerHTML = questions.map(card).join('') + '<div class="empty" id="no-questions" hidden><h3>暂时没有符合条件的题目</h3><button data-action="reset">返回全部章节</button></div>';
    container.dataset.ready = 'true';
  }
  const ids = new Set(filtered.map(q => q.id));
  for (const q of questions) {
    const node = document.getElementById(q.id);
    node.hidden = !ids.has(q.id);
    document.getElementById('answer-' + q.id).hidden = !opened.has(q.id);
    const toggle = node.querySelector('.disclosure');
    toggle.setAttribute('aria-expanded', opened.has(q.id));
    toggle.firstElementChild.textContent = opened.has(q.id) ? '收起详解' : '查看详细解答';
    toggle.lastElementChild.textContent = opened.has(q.id) ? '−' : '+';
  }
  $('#no-questions').hidden = filtered.length > 0;
}
document.addEventListener('scrolltorange', e => {
  const node = e.detail?.startContainer;
  const question = (node?.nodeType === 1 ? node : node?.parentElement)?.closest('.question');
  if (!question) return;
  const q = questions.find(item => item.id === question.id);
  current = q.chapter; query = ''; onlyBookmarks = false; $('#search').value = ''; opened.add(q.id); render();
  history.replaceState(null, '', '#'+q.id);
  e.waitUntil?.(new Promise(resolve => requestAnimationFrame(resolve)));
});
