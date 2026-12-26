'use strict';
// The signed appendix supplies the text, tier labels, citation bindings and return IDs.
const GradeReader=(()=>{
 const appendix=()=>BookFiles.appendices.at(-1);
 const entry=key=>'#grades~'+key;
 const rowFor=code=>BookFiles.rows.find(r=>r.part===2&&r.code===code);
 const pdf=(full=false)=>{
  const a=appendix();
  return `<a class="formatLink" href="${a.path}.pdf?v=${a.pdfKey}" download="${esc(a.file)}.pdf" aria-label="Download solution grading appendix PDF" title="Download appendix PDF">${ic('down',16)}<span>${full?'<span class="downloadWord">Download </span>':''}PDF</span></a>`;
 };
 function listing(){
  const a=appendix();
  return `<div class="gradeListing"><a class="readEntry" href="#grades"><span class="fileCode">Part 2</span><span><strong>Solution grading</strong><small>Appendix ${a.version} &nbsp;·&nbsp; ${a.blocks} assessments &nbsp;·&nbsp; ${a.pages} pages</small></span></a>${pdf()}</div>`;
 }
 function page(){
  const a=appendix(),date=new Date(a.time).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  return `<main class="wrap reading chapterView appendixView">
   <aside class="index"><div class="stay">
    <a href="#book">${ic('back',16)} All chapters</a>
    <details class="sectionNav" id="gradeNav" open><summary>Find an assessment</summary>
     <div class="gradeNavigation"><input id="gradeQuery" type="search" placeholder="Topic, tier or section" aria-label="Find an assessment by topic, tier or section">
     <div class="gradeStatus" role="status"></div><nav aria-label="Assessments by chapter" id="gradeGroups"></nav></div>
    </details>
   </div></aside>
   <div class="readingMain">
    <div class="readerNav line">
     <div class="appendixLabel"><h1>Solution grading appendix</h1><span id="gradeSection"></span></div>
     <div class="typeTools"><button data-type="-1" aria-label="Smaller text">A−</button><button data-type="1" aria-label="Larger text">A+</button></div>
     ${pdf(true)}<a href="#grades" class="appendixTop">Contents ${ic('up',15)}</a>
    </div>
    <div class="fileFacts"><div>Part 2 &nbsp;·&nbsp; Appendix ${a.version} &nbsp;·&nbsp; ${a.pages} PDF pages<br><span><time datetime="${a.time}" title="DigiCert timestamp">${date} · ${a.time.slice(11,19)} UTC</time></span></div></div>
    <div id="reader" class="chapterText assessments" style="--reading:${readingSize}px">
     <p class="summary">Each block assesses the evidence for one proposed solution. It explains which steps have been demonstrated and what remains to be shown for the solution as a whole.</p>
    </div>
    <div class="leafEnd"><a href="#book">All chapters</a><a href="#grades">Appendix contents ↑</a></div>
   </div></main>`;
 }
 async function load(){
  const app=appendix();
  const response=await fetch(app.path+'.html');
  if(!response.ok)throw Error('Appendix unavailable');
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');
  const text=doc.querySelector('main#reading'),nav=doc.querySelector('nav.toc .list');
  const cards=[...text.querySelectorAll('article[id^="sg-"]')];
  if(cards.length!==app.blocks||text.querySelector('script,style,iframe,object,form,embed'))throw Error('Unexpected appendix layout');
  const notes=JSON.parse(doc.getElementById('justification-data').textContent);
  const keys=JSON.parse(doc.getElementById('citation-keys').textContent);
  const links=[...text.querySelectorAll('a')],sources=links.filter(a=>a.matches('article a.source-citation'));
  if(keys.length!==sources.length)throw Error('Unexpected appendix citation count');
  const pins=[];
  keys.forEach(([href,ids],i)=>{
   const a=sources[i];
   if(a.getAttribute('href')!==href||!/^https?:\/\//i.test(href))throw Error('Invalid source link');
   a.target='_blank';a.rel='noopener noreferrer';
   if(ids.length)pins.push({i:links.indexOf(a),href,body:ids.map(id=>notes[id].html.trim()).join('\n')});
  });
  for(const el of text.querySelectorAll('a:not(.source-citation)')){
   const [file,id]=el.getAttribute('href').split('#');
   if(!file){el.setAttribute('href',id==='start'?'#grades':entry(id));continue}
   const article=el.closest('article'),row=rowFor(article.dataset.chapter);
   if(!row||file!==row.file+'.html'||id!==article.dataset.return)throw Error('Inconsistent return anchor');
   el.setAttribute('href','#'+row.route+'~'+id);
  }
  for(const a of nav.querySelectorAll('a[href^="#sg-"]'))a.setAttribute('href',entry(a.getAttribute('href').slice(1)));
  return {text,nav,pins};
 }
 function mount(model){
  const reader=$('#reader'),nav=$('#gradeGroups'),box=$('#gradeQuery');
  if(!model){
   $('#gradeNav').hidden=true;
   reader.innerHTML='<p class="notice">The appendix could not be loaded. Reload the page or download the PDF above.</p>';return;
  }
  // Use the reader's short introduction and keep the edition's links, legend and assessments.
  const intro=model.text.querySelector('.intro');
  if(intro){
   intro.querySelectorAll(':scope > .kicker,:scope > h1,:scope > .summary').forEach(el=>el.remove());
   intro.prepend(reader.querySelector('.summary'));
  }
  reader.replaceChildren(...model.text.children);
  nav.replaceChildren(...model.nav.querySelectorAll(':scope > h3,:scope > details'));
  // Count assessments in the displayed edition.
  const headings=[...nav.querySelectorAll('h3')];
  headings.forEach((heading,i)=>{
   const count=reader.querySelectorAll(i?'article.ext':'article.main').length;
   const total=document.createElement('small');
   total.textContent=count+(count===1?' assessment':' assessments');
   heading.replaceChildren(i?'Extensions':'Solutions in the main text',total);
  });
  NotesUI.attach(reader,model.pins);
  // Attach discussion links after the source notes have been matched to the edition.
  for(const card of reader.querySelectorAll('article[data-chapter]')){
   card.querySelector('.trail a')?.insertAdjacentHTML('afterend',chapterDiscussion(card.dataset.chapter));
  }
  track(reader,nav);
  const compact=()=>document.querySelector('.appendixView').offsetWidth<760;
  for(const a of nav.querySelectorAll('a'))a.addEventListener('click',()=>{if(compact())$('#gradeNav').open=false});
  box.oninput=()=>{
   const q=box.value.trim().toLowerCase(),terms=q.split(/\s+/);
   let hits=0;
   for(const d of nav.querySelectorAll('details')){
    const group=d.querySelector('summary').textContent;
    let count=0;
    for(const a of d.querySelectorAll('a')){
     const label=[group,a.dataset.key,a.textContent].join(' ').toLowerCase();
     a.hidden=!terms.every(w=>label.includes(w));
     if(!a.hidden)count++;
    }
    d.hidden=!count;d.open=!!q&&!!count;hits+=count;
   }
   for(const heading of headings){
    let next=heading.nextElementSibling;
    while(next?.matches('details[hidden]'))next=next.nextElementSibling;
    heading.hidden=!next?.matches('details');
   }
   $('.gradeStatus').textContent=q?(hits+' '+(hits===1?'assessment':'assessments')):'';
   
  };
 }
 // Track the block under the toolbar, even when the reader scrolls past a linked section.
 let detach;
 function unmount(){detach?.();detach=null}
 function track(reader,nav){
  const bar=$('.appendixView .readerNav'),section=$('#gradeSection');
  const cards=[...reader.querySelectorAll('article')];
  const links=new Map([...nav.querySelectorAll('a')].map(a=>[a.hash,a]));
  let current=null,offset=0,height=0;
  function update(){
   const edge=bar.getBoundingClientRect().bottom+18;
   // Reflow of earlier assessments can move the reader several sections away.
   if(current&&height!==reader.offsetHeight){
    const box=current.getBoundingClientRect();
    scrollBy({top:box.top+offset*box.height-edge,behavior:'instant'});
   }
   height=reader.offsetHeight;
   const row=cards.find(a=>a.getBoundingClientRect().bottom>edge+1);
   const box=row?.getBoundingClientRect();
   const active=box&&box.top<=edge+1?row:null;
   if(active)offset=Math.max(0,(edge-box.top)/box.height);
   if(current===active)return;
   if(current)links.get(entry(current.id))?.removeAttribute('aria-current');
   current=active;
   section.textContent=current?(current.querySelector('.kicker').textContent.match(/§[\w.]+/)?.[0]||'Ch. '+current.dataset.chapter):'';
   if(current)links.get(entry(current.id))?.setAttribute('aria-current','location');
  }
  const resize=new ResizeObserver(update);
  resize.observe(reader);
  resize.observe(bar);
  window.addEventListener('scroll',update,{passive:true});
  detach=()=>{resize.disconnect();window.removeEventListener('scroll',update)};
 }
 function position(){
  const hash=location.hash.split('~')[1]||'';
  if(!/^(?:return-)?sg-[a-z0-9-]+$/i.test(hash))return;
  const el=document.getElementById(hash);
  if(!el||!el.closest('#reader'))return;
  const back=hash.startsWith('return-');
  if(!back){
   const nav=$('#gradeGroups');
   const current=nav?.querySelector('a[href="#grades~'+hash+'"]');
   if(current){
    current.closest('details').open=true;
    const list=current.closest('.stay');
    if(getComputedStyle(list).position==='sticky')list.scrollTop+=current.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/2;
   }
  }
  const align=()=>{
   if(!el.isConnected)return;
   const bar=$('.readerNav')?.getBoundingClientRect().height||0;
   const y=bar+18;
   const aim=back?Math.max(y,innerHeight*.54):y;
   scrollTo({top:scrollY+el.getBoundingClientRect().top-aim,behavior:'instant'});
  };
  if(back)el.classList.add('backToGrade');
  align();
  requestAnimationFrame(()=>{align()});
 }
 return {entry,page,listing,load,mount,unmount,position};
})();
function gradePage(){return GradeReader.page()}
