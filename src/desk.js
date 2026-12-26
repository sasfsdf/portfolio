// The desk shares the atlas profile, skills and project records.
export function makeDesk({profile, skills, projects, icon, openPanel, visit, discover}) {
  const desk = document.createElement('dialog');
  desk.id = 'desk';
  desk.setAttribute('aria-labelledby', 'desk-heading');
  document.body.append(desk);
  const github = 'https://github.com/sasfsdf/portfolio';
  const closeIcon = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4L16 16M16 4L4 16"/></svg>';
  const arrow = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12H20M13 5L20 12L13 19"/></svg>';
  const ticks = Array.from({length:92}, (_,i) => '<span>'+i+'</span>').join('');
  const button = (action, text, label, cls='') =>
    `<button type="button" class="${cls}" data-desk="${action}" aria-label="${label}">${text}</button>`;
  const back = button('letter',closeIcon,'Back to letter','desk-back');
  const source = `<a href="${github}" target="_blank" rel="noopener noreferrer">World on GitHub ↗</a>`;
  const photo = (n, alt='') => `<img alt="${alt}" src="./assets/islands/${n}.webp" decoding="async">`;
  const stamp = `<aside class="postage" aria-hidden="true">
    <div class="stamp"><div><b>IR</b>${photo(0)}<strong>EMTU</strong></div></div>
    <svg viewBox="0 0 154 86" fill="none" stroke="currentColor" stroke-width="1.4">
      <defs><path id="postmark" d="M 12 43 a 31 31 0 1 1 62 0 a 31 31 0 1 1 -62 0"/></defs>
      <circle cx="43" cy="43" r="41"/><circle cx="43" cy="43" r="28"/>
      <text fill="currentColor" stroke="none" letter-spacing="2"><textPath href="#postmark">MASHHAD ✦ IRAN ✦ POST ✦ </textPath></text>
      <path d="M76 25C98 10 119 35 154 16M79 32C103 17 121 41 154 23M82 39C105 25 122 48 154 30M84 46C106 33 126 55 154 37"/>
      <path stroke-width="3" d="M29 36L20 44L29 51M55 36L64 44L55 51M48 30L36 56"/>
    </svg></aside>`;
  desk.innerHTML = `
    <div class="mat" aria-hidden="true">
      <div class="ruler top">${ticks}</div><div class="ruler bottom">${ticks}</div>
      <div class="ruler left">${ticks}</div><div class="ruler right">${ticks}</div>
      <div class="mat-label"><b>A2</b> CUTTING MAT<br>600 × 450 mm</div>
      <div class="instrument"></div>
      <div class="polaroid">${photo(1)}<span>Campus, Mashhad</span></div>
      <div class="film">${photo(3)}<span>AFTER HOURS</span></div>
      <div class="decals"><i>&lt;/&gt;</i><b>✳</b></div>
      <div class="pin">${icon('compass',58)}</div>
      <div class="pencil"><i></i><b>EMTU &nbsp; ✦ &nbsp; MASHHAD</b><em>HB</em></div>
    </div>
    ${button('exit','<span>←</span> World','Return to the world','desk-exit')}
    ${button('skills','<span>Work</span><i></i>','Open work folder','folder')}
    <div class="desk-stage">
      <div class="letter-stack">
        <nav class="tabs" aria-label="Portfolio papers">
          ${button('profile','About me','About me')}
          ${button('skills','Work','Work')}
          ${button('projects','Projects','Projects')}
        </nav>
        <article class="paper letter">
          <div class="letter-top"><span>EMTU’S PORTFOLIO</span>${stamp}</div>
          <h1 id="desk-heading" tabindex="-1">Hey, I’m <em>Emtu.</em></h1>
          <p>My name is ${profile.fullName}. I study Computer Engineering in Mashhad, Iran.</p>
          <p>I like making tools I can use myself. I built SUB so I could look up English words without losing my place in a video.</p>
          <p>Take a look through the tabs above, or come walk around the islands with me.</p>
          <footer>
            ${button('profile','Emtu','Read my profile','signature')}
            ${button('note','Get in touch <svg viewBox="0 0 58 32" width="46" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 5c10 22 38 16 28 3C20-4 9 25 54 21m-9-6 10 6-7 9"/></svg>','Get in touch','write-note')}
          </footer>
        </article>
      </div>
      <div class="desk-detail" hidden></div>
    </div>`;
  const stage = desk.querySelector('.desk-stage');
  const stack = desk.querySelector('.letter-stack');
  const detail = desk.querySelector('.desk-detail');
  const title = desk.querySelector('h1');
  let section = 'letter', index = 0, trigger, priorFocus, start;
  const number = n => String(n).padStart(2,'0');
  function profileSheet() {
    return `<header class="folio-heading"><div><small>About me</small><h2 tabindex="-1">Emtu</h2>
      <strong>${profile.fullName}</strong></div><div class="profile-picture">${photo(0,'The Mashhad island')}</div></header>
      <p>I’m a Computer Engineering student and software developer in Mashhad. I build Android apps, browser extensions and tools for research.</p>
      <small>Education</small>
      <div class="entry">${icon('book',22)}<div><b>Computer Engineering</b><span>Islamic Azad University, Mashhad Branch</span></div></div>
      <small>Selected projects</small>
      ${projects.map((p,i) => button('project-'+i,`<i style="background:${p.color}">${icon(p.icon,18)}</i><div><b>${p.name}</b><span>${p.category}</span></div> →`,p.name,'entry')).join('')}
      <footer>${source}${button('walk','Walk to Mashhad →','Walk to Mashhad')}</footer>`;
  }
  function workSheet() {
    return `<small>Work</small><h2 tabindex="-1">What I do</h2><div class="work-list">${skills.map(([name,desc],i)=>
      `<div class="entry"><code>${number(i+1)}</code><div><b>${name}</b><span>${desc}</span></div></div>`).join('')}</div>
      <footer>${button('resume','Résumé ↗','View résumé')}${button('projects','View projects →','View projects')}</footer>`;
  }
  function projectSheet() {
    const p = projects[index];
    discover(p.id);
    const art = p.gallery.length ? p.gallery.map(g=>`<img src="${g.src}" alt="${g.caption}">`).join('') :
      `<div class="research-art">${photo(3)}<span>01 &nbsp; Question<br>02 &nbsp; Search<br>03 &nbsp; Compare<br>04 &nbsp; Synthesize</span></div>`;
    return `<div style="--accent:${p.color}"><small>Projects</small>
      <div class="project-art ${p.id}">${art}</div>
      <h2 tabindex="-1">${p.name}</h2><p>${p.description}</p><p class="second">${p.approach}</p>
      <footer>${button('case','View project ↗','View '+p.name+' details')}
      <div class="pager">${button('prev',arrow,'Previous project')}
        <span aria-live="polite">${number(index+1)} / ${number(projects.length)}</span>
        ${button('next',arrow,'Next project')}</div></footer></div>`;
  }
  function noteSheet() {
    return `<small>Correspondence</small><h2 tabindex="-1">Get in touch</h2>
      <p>Have an idea for this world? You can leave a public note on the project’s GitHub page.</p>
      <a class="note-link" href="${github}/issues/new" target="_blank" rel="noopener noreferrer">Open a GitHub issue ↗</a>
      <p class="second">For a project inquiry, you can prepare a brief and save it on your device.</p>
      <footer>${button('letter','← Flip back','Flip back')}${button('contact','Prepare a brief →','Prepare a brief')}</footer>`;
  }
  function show(next, origin) {
    if(section==='letter' && next!=='letter') priorFocus=origin;
    section=next;
    const letter = next==='letter';
    stack.inert = !letter;
    desk.dataset.page=next;
    detail.hidden=letter;
    detail.className='desk-detail '+next;
    if(letter){
      detail.replaceChildren();
      desk.setAttribute('aria-labelledby','desk-heading');
      (priorFocus?.isConnected ? priorFocus : title).focus({preventScroll:true});
    }else{
      detail.innerHTML=`<article class="paper folio">${back}${({profile:profileSheet,skills:workSheet,projects:projectSheet,note:noteSheet})[next]()}</article>`;
      const h=detail.querySelector('h2');
      h.id='paper-title';
      desk.setAttribute('aria-labelledby',h.id);
      h.focus({preventScroll:true});
    }
    stage.scrollTop=0;
  }
  function leave(panel) {
    desk.close();
    if(trigger?.isConnected && trigger.getClientRects().length) trigger.focus({preventScroll:true});
    else document.querySelector('#menu')?.focus({preventScroll:true});
    if(panel) openPanel(panel);
  }
  function step(dir) {
    index=(index+dir+projects.length)%projects.length;
    show('projects');
    detail.querySelector('[data-desk="'+(dir>0?'next':'prev')+'"]').focus({preventScroll:true});
  }
  desk.addEventListener('click', e=>{
    const b=e.target.closest('button[data-desk]');
    if(!b) {
      if(e.target===stage||e.target===desk) section==='letter'?leave():show('letter');
      return;
    }
    const action=b.dataset.desk;
    if(action==='exit') return leave();
    if(action==='prev'||action==='next')return step(action==='prev'?-1:1);
    if(action==='walk'){leave();visit();return}
    if(action==='case')return leave(projects[index].id);
    if(action==='contact'||action==='resume')return leave(action);
    if(action.startsWith('project-')){index=Number(action.slice(8));return show('projects',b)}
    if(action==='projects')index=0;
    show(action,b);
  });
  desk.addEventListener('cancel',e=>{e.preventDefault();section==='letter'?leave():show('letter')});
  desk.addEventListener('keydown',e=>{
    if(section==='projects' && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
    e.stopPropagation();
  });
  detail.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  detail.addEventListener('touchcancel',()=>{start=null},{passive:true});
  detail.addEventListener('touchend',e=>{
    if(section!=='projects'||!start)return;
    const t=e.changedTouches[0], dx=t.clientX-start.clientX, dy=t.clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1);
    start=null;
  },{passive:true});
  return {
    get open(){return desk.open},
    show(from){
      trigger=from;priorFocus=null;
      if(!desk.open)desk.showModal();show('letter');
    }
  };
}
