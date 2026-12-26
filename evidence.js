'use strict';
function noteHelp(){
 return `<details class="readingHelp"><summary>How to read the source notes</summary><p>Hover over a citation or focus it with Tab to see the supporting passage. Tap the small <b>i</b> to keep the note open. Select the author’s name to open the DOI or original source.</p><p>Where the manuscript has no separate explanation, the note identifies the claim the source supports.</p></details>`;
}
function decorateLinks(root,i){
 let bodyIndex=0,figureIndex=0;
 $$('a.source-citation, figcaption a[href^="http"]',root).forEach(a=>{
  const id=a.matches('.source-citation')?'c'+i+'-'+(++bodyIndex):'f'+i+'-'+(++figureIndex);
  const note=SourceNotes.db[id];if(!note)return;
  a.dataset.evidence=id;a.setAttribute('href',note.link);a.target='_blank';a.rel='noopener noreferrer';
  a.removeAttribute('title');
  const pin=document.createElement('span');pin.className='notePin';pin.dataset.evidence=id;
  pin.setAttribute('role','button');pin.tabIndex=0;pin.setAttribute('aria-label',note.kind+' for '+note.title);
  pin.setAttribute('aria-expanded','false');a.after(pin);
 });
 }
function decorateChapter(i){
 decorateLinks($('#reader'),i);
 if(i===5){
  ['05','06'].forEach((n,j)=>$('#sec-01-05-'+n)?.closest('section')?.insertAdjacentHTML('beforeend',`<div class="grade-marker"><a class="grade-link" href="${GradeReader.entry(j?'sg-02-01-03':'sg-02-01-02')}">Solution grading →</a></div>`));
 }
}
function printEvidence(i){
 const page=SourceNotes.pages[i];if(!page)return '';
 return page.links.map(([key,x,y,w,h])=>{
  const n=SourceNotes.db[key];
  return `<a class="printSource" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" href="${esc(n.link)}" data-evidence="${key}" aria-label="Open source for ${esc(n.title)}" target="_blank" rel="noopener noreferrer"></a>`;
 }).join('')+page.notes.map(([key,x,y])=>`<button class="notePin printPin" style="left:${x}%;top:${y}%" data-evidence="${key}" aria-label="${esc(SourceNotes.db[key].kind+' for '+SourceNotes.db[key].title)}" aria-expanded="false"></button>`).join('');
}
const NotesUI=(()=>{
 let active=null,pinned=false,wait=0,skipFocus=false;
 const panel=document.createElement('aside');panel.className='sourcePopup';panel.id='citationPopup';panel.hidden=true;
 panel.setAttribute('aria-label','Source note');panel.setAttribute('role','dialog');document.body.append(panel);
 // Keep chapter notes tied to the exact citation occurrence, even when a DOI repeats.
 const byElement=new WeakMap();
 function attach(area,rows){
  const anchors=Array.from(area.querySelectorAll('a'));
  for(const row of rows){
   const a=anchors[row.i];
   if(!a||a.getAttribute('href')!==row.href)continue;
   const n={kind:'Justification',title:a.textContent.trim(),link:row.href,text:row.text,body:row.body};
   const pin=document.createElement('span');
   pin.className='notePin';pin.setAttribute('role','button');pin.tabIndex=0;
   pin.setAttribute('aria-label','Justification for '+n.title);
   pin.setAttribute('aria-expanded','false');pin.setAttribute('aria-controls','citationPopup');
   for(const el of [a,pin]){byElement.set(el,n);el.dataset.evidence='note-'+row.i}
   a.after(pin);
  }
 }

 const source=t=>t?.closest?.('[data-evidence]');
 function hide(){
  clearTimeout(wait);
  if(active){active.removeAttribute('aria-describedby');if(active.matches('.notePin'))active.setAttribute('aria-expanded','false')}
  panel.hidden=true;pinned=false;active=null;
 }
 function position(){
  if(!active||panel.hidden)return;
  const r=active.getBoundingClientRect(),pad=12,bar=pad;
  if(r.bottom<bar||r.top>innerHeight){hide();return}
  const above=r.top-bar-10,below=innerHeight-r.bottom-pad-10;
  const sideSpace=Math.max(r.left,document.documentElement.clientWidth-r.right);
  if(sideSpace>panel.offsetWidth+2*pad&&Math.max(above,below)<470){
   panel.style.maxHeight=Math.max(100,innerHeight-bar-pad)+'px';
   panel.style.left=(r.left>document.documentElement.clientWidth-r.right?r.left-panel.offsetWidth-8:r.right+8)+'px';
   panel.style.top=Math.max(bar,Math.min(innerHeight-pad-panel.offsetHeight,r.top-panel.offsetHeight*.42))+'px';
   return;
  }
  const up=below<280&&above>below;
  panel.style.maxHeight=Math.max(100,up?above:below)+'px';
  const w=panel.offsetWidth,h=panel.offsetHeight;
  panel.style.left=Math.max(pad,Math.min(document.documentElement.clientWidth-w-pad,r.left+r.width/2-w*.42))+'px';
  panel.style.top=Math.max(bar,Math.min(innerHeight-h-pad,up?r.top-h-8:r.bottom+8))+'px';
 }
 function show(el,pin=false){
  clearTimeout(wait);if(!el||pinned&&!pin)return;
  if(active===el&&!pin)return;
  const n=byElement.get(el)||SourceNotes.db[el.dataset.evidence];if(!n)return;
  hide();active=el;pinned=pin;
  panel.setAttribute('aria-label',(n.kind==='Citation context'?'Citation context for ':'Source note for ')+n.title);
  panel.innerHTML=`<button class="noteClose" aria-label="Close source note">×</button><div id="citationText">${n.body||`<p>${esc(n.text)}</p>`}</div><a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${n.link.includes('doi.org/')?'Open DOI':'Open source'} ↗</a>`;
  panel.hidden=false;panel.scrollTop=0;el.setAttribute('aria-describedby','citationText');
  if(el.matches('.notePin'))el.setAttribute('aria-expanded','true');
  position();
 }
 function delay(){clearTimeout(wait);if(!pinned)wait=setTimeout(hide,260)}
 function dismiss(){
  const old=active;hide();if(old&&panel.contains(document.activeElement)){skipFocus=true;old.focus({preventScroll:true});skipFocus=false}
 }
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  if(panel.contains(e.target)){clearTimeout(wait);return}
  const a=source(e.target);if(a)show(a);
 });
 document.addEventListener('pointerout',e=>{
  if(source(e.target)||panel.contains(e.target)&&!panel.contains(e.relatedTarget))delay();
 });
 document.addEventListener('focusin',e=>{
  if(skipFocus)return;if(panel.contains(e.target)){clearTimeout(wait);return}
  const el=source(e.target);if(el){if(el!==active)hide();show(el)}else hide();
 });
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!source(e.target))hide()},true);
 document.addEventListener('click',e=>{
  if(panel.contains(e.target)){if(e.target.closest('button'))dismiss();return}
  const el=source(e.target);
  if(el?.matches('.notePin')){
   if(el===active&&pinned){hide();return}
   show(el,true);if(!e.detail)panel.querySelector('button').focus({preventScroll:true});
  }else if(el)hide();
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();dismiss()}
  if(['Enter',' '].includes(e.key)&&e.target.matches('.notePin[role="button"]')){e.preventDefault();e.target.click()}
 },true);
 addEventListener('scroll',position,{passive:true});addEventListener('resize',position);
 return {hide,attach};
})();
