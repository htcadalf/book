'use strict';
// Every chapter is read from its own original HTML file. Only the displayed DOM is adapted.
const Volumes=(()=>{
 const {rows,sets}=BookFiles;
 const groups=[['one','Part 1','Aging and disease'],['two','Part 2','The platform'],['twoa','Part 2A','The circulation-mediated architecture'],['twob','Part 2B','The living-conduit architecture'],['shared','Part 2','Shared operations']].filter(([id])=>rows.some(r=>r.section===id));
 const titles=['','Aging and disease','The platform'];
 const byRoute=new Map(rows.map(r=>[r.route,r])),byFile=new Map(rows.map(r=>[r.file+'.html',r]));
 const group=id=>rows.filter(r=>r.section===id);
 const label=r=>r.chapter?r.code+' · '+r.name:r.name==='Opening page'?'Part '+r.part+' opening page':r.name;
 const latest=items=>items.reduce((a,b)=>a.time>=b.time?a:b);
 const date=r=>new Date(r.time).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
 const stamp=r=>`<time datetime="${r.time}" title="DigiCert timestamp · ${r.time}">${date(r)} · ${r.time.slice(11,19)} UTC</time>`;
 const pdf=(r,wide=false)=>`<a class="formatLink" href="${r.path}.pdf?v=${r.pdfKey}" download="${esc(r.file)}.pdf" aria-label="Download PDF of ${esc(label(r))}" title="Download PDF">${ic('down',16)}<span>${wide?'<span class="downloadWord">Download </span>':''}PDF</span></a>`;
 const chapterRow=r=>`<li class="fileEntry" data-volume-code="${r.code}">
  <a class="readEntry" href="#${r.route}"><span class="fileCode">${r.code}</span><span><strong>${esc(r.name)}</strong><small>Manuscript ${r.version} &nbsp;·&nbsp; ${r.pages} ${r.pages===1?'page':'pages'}</small></span></a>
  ${pdf(r)}</li>`;
 const heading=([id,part,heading])=>`<section class="volumeGroup" id="group-${id}"><div class="groupHeading">${tag(part)}<h2>${esc(heading)}</h2></div><ul class="fileEntries">${group(id).map(chapterRow).join('')}</ul></section>`;
 function catalogue(){
  return `<main class="wrap page bookShelf"><aside><div class="stay">
   ${tag('The book')}<h1>Contents</h1>
   <p class="volumeCount">${rows.filter(r=>r.chapter).length} chapters · 4 introductions · 1 appendix</p>
   <nav class="jumpParts" aria-label="Jump to a part">${groups.map(([k,n,t])=>`<button data-to="group-${k}">${k==='shared'?t:n} ${ic('arrow',14)}</button>`).join('')}<a href="#grades">Solution grading ${ic('arrow',14)}</a></nav>
   <a class="otherEditions" href="#editions">Editions and history ${ic('arrow',15)}</a>
  </div></aside>
  <div class="shelfMain"><div class="shelfLead"><p>Choose a title to read online or download the PDF.</p>
   <p>Part 1 ${sets[0].version} &nbsp; · &nbsp; Part 2 ${sets[1].version} &nbsp; · &nbsp; ${date(latest(rows))} UTC</p></div>
   ${groups.map(heading).join('')}
   <section class="volumeGroup appendixListing"><div class="groupHeading">${tag('Appendix')}</div>${GradeReader.listing()}</section>
   <div class="shelfAfter"><h2>Next installments</h2><p>Part 3 explores applications. Part 4 considers the experiments that could test the proposals.</p>
   <div class="actions">${chapterDiscussion()}${button('ai','Writing with AI','textLink')}</div></div>
  </div></main>`;
 }
 function edition(){
  return `<section class="currentSets"><h2>Chapter editions</h2>
   <p>Read each chapter online or download its PDF. Each PDF carries a DigiCert timestamp and records the fingerprint of the corresponding HTML file.</p>
   <div class="releasePair">${sets.map(set=>`<article>${tag('Part '+set.part+' · '+set.version)}<h3>${titles[set.part]}</h3>
   <p>${set.part===1?'5 chapters · 1 opening page':rows.filter(r=>r.part===set.part&&r.chapter).length+' chapters · 3 introductions'}<br>${set.pages} PDF pages · ${date(latest(rows.filter(r=>r.part===set.part)))} UTC</p>
   <a href="#chapter/${set.part}/0" class="enterBook">Read Part ${set.part} ${ic('arrow',16)}</a></article>`).join('')}</div>
   ${GradeReader.listing()}
   ${button('book','Browse all chapters '+ic('arrow',16),'primary')}</section>`;
 }
 // Derive both expanded lists from the same reading order as the sidebar.
 const platformContents=()=>rows.filter(r=>r.part===2&&r.code!=='02.00').map(r=>
  `<li><a href="#${r.route}"><b>${esc(r.code)}</b> <span>${esc(r.name)}</span></a></li>`
 ).join('');
 function homeTwo(){
  return `<section class="wrap split long ruled argument readingGuide" aria-labelledby="part-two-start"><div>
    ${tag('Part 2')}<h2 id="part-two-start">The platform</h2>
    <p id="platform-entry">How could an AI receive reports from cells and send instructions back? Part 2 explores two designs. One uses the circulation. The other uses a living conduit.</p>
    ${button('chapter/2/0','Read Part 2 '+ic('arrow'),'textLink')}</div>
    <ul class="platformContents" aria-label="Part 2 contents">${platformContents()}</ul></section>`;
 }
 function page(r){
  const i=rows.indexOf(r),prev=rows[i-1],next=rows[i+1];
  const siblings=rows.filter(x=>x.part===r.part);
  return `<main class="wrap reading chapterView" data-chapter="${r.code}" data-notes="${r.noteKey||''}">
   <aside class="index"><div class="stay"><a href="#book">${ic('back',16)} All chapters</a>
    <details class="sectionNav" id="inChapter" open><summary>On this page</summary><div id="sectionJumps"></div></details>
    <details class="volumeIndex"><summary>Part ${r.part} contents</summary><div class="indexLinks">${siblings.map(x=>`<a href="#${x.route}" ${x===r?'class="here" aria-current="page"':''}><b>${x.code}</b> ${esc(x.name)}</a>`).join('')}</div></details>
   </div></aside>
   <div class="readingMain">
    <div class="readerNav line"><div><button data-type="-1" aria-label="Smaller text">A−</button><button data-type="1" aria-label="Larger text">A+</button></div>
     ${chapterDiscussion(r.chapter?r.code:null,true)}
     ${pdf(r,true)}
     
    </div>
    <div class="fileFacts"><div>Part ${r.part} · ${r.code} &nbsp;/&nbsp; Collection ${sets[r.part-1].version} · Manuscript ${r.version}<br><span>${stamp(r)} &nbsp;·&nbsp; ${r.pages} PDF ${r.pages===1?'page':'pages'}</span></div>${r.noteKey?`<details class="noteGuide"><summary>Source notes</summary><p>Hover over a citation or focus it with Tab to see its justification. Select the small <b>i</b> to keep the note open. Select the citation itself to open the source.</p></details>`:''}</div>
    <div class="chapterText" id="reader" style="--reading:${readingSize}px">${r.code==='02.00'?`<template id="platformIndex">${platformContents()}</template>`:''}</div>
    <nav class="leafTurn" aria-label="Reading order">${prev?`<a href="#${prev.route}">${ic('back')}<span><small>Previous · ${prev.code}</small>${esc(prev.name)}</span></a>`:'<a href="#book">All chapters</a>'}
    ${next?`<a href="#${next.route}"><span><small>Next · ${next.code}</small>${esc(next.name)}</span>${ic('arrow')}</a>`:'<a href="#grades">Solution grading appendix →</a>'}</nav>
    <div class="leafEnd"><a href="#book">All chapters</a>${chapterDiscussion(r.chapter?r.code:null)}${r.part===1?`<a href="#history/${Number(r.code.slice(-2))}">Earlier drafts</a>`:next?'<a href="#grades">Solution grading appendix</a>':''}</div>
   </div></main>`;
 }
 const routes=Object.fromEntries(rows.map(r=>[r.route,[label(r),()=>page(r)]]));
 async function load(id){
  const r=byRoute.get(id);
  if(!r)return null;
  try{
   const response=await fetch(r.path+'.html');
   if(!response.ok)throw Error();
   const text=await response.text(),opening='<main id="reading">',start=text.indexOf(opening),end=text.indexOf('</main>',start);
   if(start<0||end<=start)throw Error();
   const tpl=document.createElement('template');
   tpl.innerHTML=text.slice(start+opening.length,end);
   const body=tpl.content;
   // The original files stay paired with their timestamped PDFs. Omit references
   // to the withheld chapter from the online introductions while it is absent.
   if(!byRoute.has('chapter/2/2')){
    if(r.code==='02.00'){
     const intro=body.querySelector('[id="02-00-b00003"]');
     if(intro)intro.textContent=intro.textContent.replace(/, and Basic Maintenance Operations brings them together[^.]*\.$/,'.');
    }
    if(r.code==='02b.00'){
     body.querySelector('[id="02b-00-b00024"]')?.remove();
     const overview=body.querySelector('[id="02b-00-b00026"]');
     if(overview)overview.textContent=overview.textContent.replace(/ The shared operations chapter gives [^.]*\.$/,'');
    }
   }
   if(body.querySelector('script,iframe,object,embed,style,link,form'))throw Error();
   for(const a of body.querySelectorAll('a[href]')){
    const href=a.getAttribute('href'),file=byFile.get(href.split('#')[0].replaceAll('%20',' '));
    if(a.classList.contains('grade-link')){
     const [name,block]=href.split('#'),appendix=BookFiles.appendices.find(x=>x.file+'.html'===name);
     if(!appendix||!/^sg-[a-zA-Z0-9-]+$/.test(block)||!appendix.groups.some(g=>g.code===r.code&&g.blocks.includes(block)))throw Error();
     a.setAttribute('href',GradeReader.entry(block));
     a.dataset.web=appendix.path+'.html#'+block;continue;
    }
    if(file)a.setAttribute('href','#'+file.route);
    else if(/^https?:/i.test(href)){a.target='_blank';a.rel='noopener noreferrer'}
    else a.removeAttribute('href');
   }
   return body;
  }catch{return false}
 }
 function mount(body){
  const area=$('#reader');
  if(!body){
   area.innerHTML='<p class="notice">The chapter could not be loaded. Reload this page or download the PDF above.</p>';
   return;
  }
  // Expand the online contents without rewriting the HTML paired with the signed PDF.
  const index=area.querySelector('#platformIndex');
  if(index){
   const [first,...rest]=body.querySelectorAll('.part-opening ul.part-contents');
   if(first){
    first.classList.add('platformContents');
    first.replaceChildren(index.content);
    for(const list of rest)list.remove();
   }
  }
  area.replaceChildren(body);
  const code=area.closest('[data-chapter]').dataset.chapter;
  NotesUI.attach(area,ChapterNotes[code]||[]);
  const jumps=$('#sectionJumps');
  for(const h of $$('h2[id], h3[id]',area)){
   const b=document.createElement('button');b.dataset.to=h.id;b.textContent=h.textContent.trim();
   if(h.localName==='h3')b.className='secondLevel';
   jumps.append(b);
  }
  $('#inChapter').hidden=!jumps.children.length;
  if(!jumps.children.length&&innerWidth>=900)$('.volumeIndex').open=true;
 }
 function magnify(b){
  const img=$('img',b),chart=img?null:$('.kidney-chart',b.closest('figure'));
  if(!img&&!chart)return;
  const d=document.createElement('dialog');d.className='releaseMagnify';
  d.setAttribute('aria-label',b.getAttribute('aria-label')||'Illustration');
  d.innerHTML='<div class="magTools"><button type="button">Enlarge</button><button aria-label="Close illustration" type="button">Close ×</button></div><div class="magImage"></div>';
  const copy=(img||chart).cloneNode(true);
  copy.removeAttribute('loading');
  for(const el of $$('[contenteditable]',copy))el.removeAttribute('contenteditable');
  $('.magImage',d).append(copy);
  const [zoom,close]=$$('button',d);
  zoom.onclick=()=>{zoom.textContent=d.classList.toggle('actual')?'Fit to window':'Enlarge'};
  close.onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
  d.onclose=()=>d.remove();
  d.addEventListener('keydown',e=>e.stopPropagation());
  document.body.append(d);d.showModal();close.focus();
 }
 return {routes,load,mount,catalogue,edition,homeTwo,magnify,byRoute};
})();
