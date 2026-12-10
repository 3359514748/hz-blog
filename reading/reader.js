/* Shared reading preferences and public, anchored annotations. */
(() => {
  'use strict';
  const course = document.body.dataset.course;
  if (!course) return;
  const themes = {
    forest: {label:'纸白 · 墨绿',desc:'接近矩阵论的原始配色',page:'#f5f5ee',surface:'#fffefa',block:'#eef3e9',text:'#f7f4e9',highlight:'#ead49b',accent:'#285f4c'},
    linen: {label:'亚麻 · 暖砂',desc:'温暖的纸色与棕色细节',page:'#f3efe7',surface:'#fffcf6',block:'#eee5d7',text:'#f5eddf',highlight:'#e5c998',accent:'#795b3d'},
    mist: {label:'雾白 · 青灰',desc:'清淡、安静的蓝灰层次',page:'#eff2f3',surface:'#fcfdfd',block:'#e7eef0',text:'#edf2f4',highlight:'#c8dfe8',accent:'#426774'},
    plum: {label:'月白 · 灰紫',desc:'少量灰紫点缀的柔和纸面',page:'#f2f0f3',surface:'#fefcfe',block:'#eee8f0',text:'#f4edf2',highlight:'#e4cfe1',accent:'#725775'}
  };
  const fields = {page:'页面背景',surface:'正文 / 题卡',block:'知识点 / 文字块',text:'段落文字底色',highlight:'选中 / 批注高亮'};
  const key = 'hz-reader-v2:' + course;
  const valid = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
  const mix = (a,b,t) => '#'+rgb(a).map((n,i)=>Math.round(n+(rgb(b)[i]-n)*t).toString(16).padStart(2,'0')).join('');
  const lum = h => rgb(h).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
  const contrast = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const ink = bg => {
    const options = ['#26372f','#f8faf8','#000000','#ffffff'];
    return options.find(c => contrast(bg,c)>=7) || options.reduce((a,b)=>contrast(bg,a)>contrast(bg,b)?a:b);
  };
  let state = {...themes.forest, preset:'forest',textEnabled:false};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object') {
      const preset = Object.hasOwn(themes,saved.preset) || saved.preset === 'custom' ? saved.preset : 'forest';
      state = {...(themes[preset] || themes.forest),preset,textEnabled:saved.textEnabled === true};
      for(const f of [...Object.keys(fields),'accent']) if(valid(saved[f])) state[f]=saved[f];
    }
  } catch {}
  const bar = document.createElement('div');
  bar.className = 'rt-bar';
  bar.innerHTML = `<a class="rt-home" href="../#section/knowledge">← 知识库</a><span class="rt-bar-caption">READING ROOM</span><div class="rt-bar-actions"><button id="rt-comments-button" aria-expanded="false" aria-controls="rt-comments">批注与补充 <span aria-hidden="true">↗</span></button><button id="rt-theme-button" aria-expanded="false" aria-controls="rt-theme"><span class="rt-color-dot" aria-hidden="true"></span>阅读配色</button></div>`;
  document.body.prepend(bar);
  const panel = document.createElement('section');
  panel.id = 'rt-theme'; panel.className = 'rt-panel'; panel.hidden=true;
  panel.setAttribute('aria-labelledby','rt-theme-title');
  panel.innerHTML = `<div class="rt-panel-head"><div><span class="rt-kicker">MAKE IT YOURS</span><h2 id="rt-theme-title">舒适地读下去</h2></div><button id="rt-theme-close" aria-label="关闭配色设置">×</button></div><p class="rt-description">先选一套纸色，再微调你喜欢的层次。</p><div class="rt-presets">${Object.entries(themes).map(([id,t])=>`<button data-rt-preset="${id}" aria-pressed="false"><span class="rt-swatch" style="background:${t.page}"><i style="background:${t.surface}"></i><i style="background:${t.block}"></i><i style="background:${t.accent}"></i></span><strong>${t.label}</strong><small>${t.desc}</small></button>`).join('')}</div><details class="rt-custom"><summary>自定义各层颜色</summary><div class="rt-color-fields">${Object.entries(fields).map(([id,label])=>`<label for="rt-${id}"><span>${label}</span><span class="rt-color-control"><code id="rt-value-${id}"></code><input id="rt-${id}" type="color"></span></label>`).join('')}</div><label class="rt-checkbox"><input id="rt-text-enabled" type="checkbox">给正文段落铺上文字底色</label><p class="rt-fine">深浅文字自动适配；高亮色用于选中文字与批注标记。</p></details><div class="rt-preview" aria-label="配色预览"><span class="rt-preview-kicker">阅读预览</span><strong>把每一步，读得更清楚。</strong><p>正文保持清晰，<mark>重要的想法</mark>轻轻标记。</p><div>知识点与补充说明</div></div><div class="rt-panel-foot"><button id="rt-reset">恢复纸白墨绿</button><span id="rt-save-status" role="status">仅记住这门课 · 当前浏览器</span></div>`;
  document.body.append(panel);
  const comments = document.createElement('aside');
  comments.id='rt-comments'; comments.hidden=true;
  comments.setAttribute('aria-labelledby','rt-comments-title');
  comments.innerHTML = `<div class="rt-panel-head"><div><span class="rt-kicker">MARGINALIA</span><h2 id="rt-comments-title">批注与补充</h2></div><button id="rt-comments-close" aria-label="收起批注栏">×</button></div><details class="rt-help" open><summary>怎样留下公开批注？</summary><p>选中正文 → Annotate → 登录后发表到 <b>Public</b>。也可用 Page Notes 补充整页内容，访客无需登录即可阅读。</p><p>图片：点编辑器的图片按钮，粘贴可公开访问的图片网址。本机图片需先上传到你使用的图床；这里不提供直接上传。</p><p>批注由 <a href="https://web.hypothes.is/help/annotation-basics/" target="_blank" rel="noopener">Hypothesis</a> 保存。公开内容对所有人可见；正文大改后，旧批注可能无法定位。</p></details><div id="rt-comment-status" role="status">正在连接公开批注服务…</div><div id="rt-hypothesis"></div>`;
  document.body.append(comments);
  const $ = id => document.getElementById(id);
  function apply(save=false) {
    const style=document.documentElement.style;
    for (const f of Object.keys(fields)) {
      style.setProperty('--rt-'+f,state[f]); style.setProperty('--rt-'+f+'-ink',ink(state[f]));
      $('rt-'+f).value=state[f]; $('rt-value-'+f).textContent=state[f].toUpperCase();
    }
    style.setProperty('--rt-accent',state.accent);
    style.setProperty('--rt-line',mix(state.surface,ink(state.surface),.18));
    style.setProperty('--rt-muted',mix(state.surface,ink(state.surface),.77));
    document.body.classList.toggle('rt-text-tint',state.textEnabled);
    $('rt-text-enabled').checked=state.textEnabled;
    panel.querySelectorAll('[data-rt-preset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rtPreset===state.preset));
    if(save) try {localStorage.setItem(key,JSON.stringify(state)); $('rt-save-status').textContent='已记住这门课的配色';} catch {$('rt-save-status').textContent='已应用；浏览器未允许保存';}
  }
  function toggleTheme(open) {panel.hidden=!open;$('rt-theme-button').setAttribute('aria-expanded',String(open));if(open)$('rt-theme-close').focus();}
  $('rt-theme-button').onclick=()=>toggleTheme(panel.hidden);
  $('rt-theme-close').onclick=()=>{toggleTheme(false);$('rt-theme-button').focus();};
  panel.querySelectorAll('[data-rt-preset]').forEach(b=>b.onclick=()=>{state={...themes[b.dataset.rtPreset],preset:b.dataset.rtPreset,textEnabled:false};apply(true);});
  for(const f of Object.keys(fields)) $('rt-'+f).addEventListener('input',e=>{state[f]=e.target.value;state.preset='custom';if(f==='text')state.textEnabled=true;apply(true);});
  $('rt-text-enabled').onchange=e=>{state.textEnabled=e.target.checked;apply(true);};
  $('rt-reset').onclick=()=>{state={...themes.forest,preset:'forest',textEnabled:false};apply(true);};
  let loading=false;
  function showComments(open) {
    comments.hidden=!open;document.body.classList.toggle('rt-comments-open',open);
    $('rt-comments-button').setAttribute('aria-expanded',String(open));
    if(open&&!loading) loadComments();
  }
  function loadComments() {
    loading=true;
    window.hypothesisConfig=()=>({
      openSidebar:true,showHighlights:true,externalContainerSelector:'#rt-hypothesis',
      sideBySide:{mode:'manual',isActive:()=>!comments.hidden},
      branding:{appBackgroundColor:'#f5f5ee',accentColor:'#285f4c',ctaBackgroundColor:'#285f4c',ctaTextColor:'#ffffff'},
      onLayoutChange:layout=>{if(layout.expanded) showComments(true);}
    });
    const script=document.createElement('script');script.src='https://hypothes.is/embed.js';script.async=true;
    script.onerror=()=>{loading=false;script.remove();$('rt-comment-status').textContent='暂时连不上批注服务。请检查网络，然后收起并重新打开批注栏；正文和配色仍可使用。';};
    document.head.append(script);
    const observer=new MutationObserver(()=>{
      const frame=$('rt-hypothesis').querySelector('iframe');
      if(frame) {
        $('rt-comment-status').textContent='Public 为公开批注；评论区空白时请检查网络或刷新。';
        observer.disconnect();
      }
    });
    observer.observe($('rt-hypothesis'),{childList:true,subtree:true});
  }
  $('rt-comments-button').onclick=()=>{toggleTheme(false);showComments(comments.hidden);};
  $('rt-comments-close').onclick=()=>{showComments(false);$('rt-comments-button').focus();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleTheme(false);showComments(false);}});
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!$('rt-theme-button').contains(e.target))toggleTheme(false);});
  // A selection followed by the embedded Annotate/Show control must also
  // reveal our external container after the reader has collapsed it.
  document.addEventListener('pointerup',e=>{
    if(loading && e.composedPath().some(n=>n.tagName==='HYPOTHESIS-ADDER' || n.classList?.contains('hypothesis-highlight'))) showComments(true);
  });
  document.addEventListener('keydown',e=>{
    if(loading && !e.ctrlKey && !e.metaKey && !e.altKey && ['a','h'].includes(e.key.toLowerCase()) && !e.target.closest('input,textarea,[contenteditable]') && window.getSelection()?.toString().trim()) showComments(true);
  });
  apply();
})();
