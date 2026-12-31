'use strict';
const editionChanges={
 '1.0':'First surviving Superclean export of all five chapters. The copyright notice was added to this archive copy.',
 '1.1':'First export to include Gabriel Borden’s copyright notice.',
 '1.2':'Revised the discussion of kidney and lung function in older adults and expanded the sources in Chapter 5.',
 '1.3':'Added eight illustrations and expanded the discussion of how the proposed systems would work.',
 '1.4':'Revised the estimate of years gained by eliminating cancer or heart disease and added sources for the calculation.',
 '1.5':'Expanded figure captions, including the descriptions of patrolling cells and their communication routes.',
 '1.6':'Re-exported the illustrations. The words and page count stayed the same.',
 '1.7':'Expanded the illustrations from 24 to 45 and added tables on how cells sense and act on their surroundings.'
};
const recordMap=new Map(Archive.items.map(x=>[x.id,x]));
const archiveLabel=n=>n?'Chapter '+n:'Part 1 introduction';
const versionPath=x=>'versions/'+x.key+'.html';
const historyLink=n=>'history/'+n;
const draftLink=x=>'draft/'+x.id;
const historyDate=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
const dateSource=a=>`<time datetime="${a.date}">${historyDate(a.date)}</time><small>${esc(a.basis)}</small>`;
const chapterRecords=n=>Archive.items.filter(a=>a.ch===n);
function previousCollections(){
 return BookFiles.archive.map(set=>{
  const row=r=>{
   const url=encodeURI(r.path), title=esc(r.name);
   const label=r.code==='app'?'Appendix':r.code;
   return `<li><a class="pastTitle" href="${url}.html"><span class="pastCode">${label}</span><span>${title}
     <small>${r.code==='app'?'Appendix':'Manuscript'} ${r.version} · <time datetime="${r.time}" title="DigiCert timestamp · ${r.time}">${historyDate(r.time.slice(0,10))}</time> UTC</small></span></a>
     <a class="pastPdf" href="${url}.pdf" download="${esc(r.file)}.pdf" aria-label="Download earlier PDF of ${title}">${ic('down',15)} PDF</a></li>`;
  };
  const group=n=>{
   const list=set.rows.filter(r=>r.part===n);
   return `<details><summary>Part ${n} <span>Collection ${set.collection}</span></summary>
    <ul>${list.map(row).join('')}</ul></details>`;
  };
  return `<section class="pastCollections"><h2>Earlier chapter editions</h2>
    <p>These are the files replaced in the latest update. Select a title to read the earlier text. Each date comes from the original PDF timestamp.</p>
    ${group(1)}${group(2)}
    <a class="textLink" href="${set.directory}/index.html">Both complete ${set.collection} collections ${ic('arrow',16)}</a>
   </section>`;
 }).join('');
}
function editions(){
 const first=Archive.items.reduce((d,v)=>v.date<d?v.date:d,Archive.prepared);
 return `<main class="wrap page editionsPage"><div class="pageLead">${tag('Parts 1 and 2')}<h1>Editions</h1>
 <p class="big">The book appears one part or chapter at a time. When an installment changes, both versions stay here so you can compare them.</p></div>
 ${Volumes.edition()}${previousCollections()}<div class="feature split"><div>${tag('Earlier combined Part 1 &nbsp; · &nbsp; v'+latest.version)}<h2>${partTitles[1]}</h2><p>Five chapters · ${latest.pages} pages · ${latest.date}</p></div>
 <div class="actions">${button('combined','Read HTML '+ic('arrow'))}${button('pdf/1','Print layout','outline')}${pdfDownload(latest,'PDF with notes')}</div></div>
 <div class="editionInfo"><p>In this earlier edition, hover over a citation or tap its note. In the downloaded PDF, open a margin comment to read the justification. Hover support varies by PDF reader.</p>
 <details><summary>PDF record &nbsp; · &nbsp; Edition date</summary><p>This reading copy adds source notes to v${latest.version}. The date on the title page comes from the original edition record. This PDF has no independent timestamp.</p><p>${latest.annotations} source notes · ${latest.dois} DOI links · ${latest.size} MB</p><p>The SHA-256 checksum identifies this copy.</p><code>${latest.digest}</code></details></div>
 <section class="historyInvite"><div>${tag('Before and after the first PDF')}<h2>Part 1 chapter history</h2>
 <p>Read earlier versions going back to ${historyDate(first)}, compare passages and follow the changes chapter by chapter.</p></div>
 <div class="actions">${button('history/1','Browse '+Archive.items.length+' versions '+ic('arrow'))}</div></section>
 <section class="archive"><h2>Earlier Part 1 PDFs</h2><p>The title pages show the version and original export date from the author’s records. These labels were added later. The pagination is unchanged. The PDFs have no independent timestamps. Select a version for its file details.</p>
 ${lib.editions.map(ed=>`<div class="editionRow"><details><summary><span><b>v${ed.version}</b> <small>${ed.date}</small><span class="changeLine">${editionChanges[ed.version]}</span></span></summary><div><p>Superclean &nbsp; · &nbsp; ${ed.pages} pages &nbsp; · &nbsp; ${ed.size} MB &nbsp; · &nbsp; Unstamped</p><p>SHA-256</p><code>${ed.digest}</code></div></details>${pdfDownload(ed,'PDF','textLink')}</div>`).join('')}</section>
 </main>`;
}
const versionFilters=new Map();
function historyPage(n){
 const rows=chapterRecords(n),start=rows[0],last=rows.at(-1),label=n?chapters[n-1].title:'Part 1 introduction';
 return `<main class="wrap page historyPage">${button('editions',ic('back',16)+' Editions','textLink')}
 <div class="pageLead">${tag('Part 1 &nbsp; / &nbsp; Chapter history')}<h1>Chapter history</h1><p class="big">${Archive.items.length} versions of the introduction and five chapters. Follow a chapter back to its earliest surviving text.</p></div>
 <nav aria-label="Chapter history" class="chapterTabs">${[0,1,2,3,4,5].map(i=>nav(historyLink(i),i?'Chapter '+i:'Introduction',n===i)).join('')}</nav>
 <div class="versionIntro"><div><h2>${esc(label)}</h2><p>${rows.length} versions &nbsp; · &nbsp; ${historyDate(start.date)} – ${historyDate(last.date)}</p>${chapterDiscussion(n?'01.'+num(n):null)}</div>${button(draftLink(start),'Read earliest version '+ic('arrow',15),'outline')}</div>
 <details class="provenance"><summary>Where these dates and texts come from</summary><p>These reading copies draw on saved drafts and five early compilations. Each date comes from a draft record, the compilation, or the file’s modification date. File dates sometimes put version numbers out of order. None of these dates establishes publication or priority.</p><p>These text editions omit illustrations, editorial exchanges and the internal change logs. Some source links have been updated. Early drafts may contain citation errors. The summaries compare consecutive reading copies in date order. Identical copies under the same version label are grouped. A later chapter draft can postdate the latest Part 1 PDF.</p></details>
 <div class="historyFilters"><label>Find a version <input type="search" id="versionQuery" placeholder="Number, date or section"></label><label><input id="textOnly" type="checkbox"> Only changes to the text</label><output id="resultTotal">${rows.length} versions</output></div>
 <section class="versionList" aria-label="Versions, newest first">${rows.reverse().map(a=>`<a class="versionRow" data-id="${a.id}" href="#${draftLink(a)}"><span class="versionDate">${dateSource(a)}</span><b>${esc(a.version)}</b><span>${esc(a.change)}</span>${ic('arrow',19)}</a>`).join('')}</section>
 <p id="emptyHistory" hidden>No versions match these filters.</p>
 <div class="actions">${button(n?'read/'+n:'combined','Read Part 1 v1.7 '+ic('arrow',16),'outline')}${button('editions','All Part 1 PDFs','textLink')}</div></main>`;
}
function restoreVersions(){
 const query=versionFilters.get(part);
 if(!query)return;
 $('#versionQuery').value=query.text;$('#textOnly').checked=query.only;filterVersions();
}
function filterVersions(){
 const q=$('#versionQuery').value.trim().toLowerCase(),only=$('#textOnly').checked;let count=0;
 versionFilters.set(part,{text:$('#versionQuery').value,only});
 $$('.versionRow',stage).forEach(row=>{
  const a=recordMap.get(+row.dataset.id);row.hidden=(only&&!a.changed)||!([a.version,a.title,a.date,historyDate(a.date),a.change,a.basis,...a.sections].join(' ').toLowerCase().includes(q));if(!row.hidden)count++;
 });
 $('#resultTotal').textContent=count+(count===1?' version':' versions');$('#emptyHistory').hidden=count>0;
}
const oldTexts=new Map(),awaiting=new Map();
async function loadVersion(a){
 if(oldTexts.has(a.key))return oldTexts.get(a.key);
 if(!awaiting.has(a.key)){
  const task=fetch(versionPath(a)).then(r=>{if(!r.ok)throw new Error('Reading copy unavailable');return r.text()}).then(s=>{
   const article=new DOMParser().parseFromString(s,'text/html').querySelector('article');
   if(!article)throw new Error('Invalid reading copy');
   oldTexts.set(a.key,article);return article;
  }).finally(()=>awaiting.delete(a.key));
  awaiting.set(a.key,task);
 }
 return awaiting.get(a.key);
}
function versionCompare(a){
 const prior=recordMap.get(a.previous);
 if(!prior)return '';
 if(!a.changed)return `<p class="fine">The reading text matches <a href="#${draftLink(prior)}">${esc(prior.version)}</a>.</p>`;
 const old=oldTexts.get(prior.key),current=oldTexts.get(a.key);
 if(!old)return button(draftLink(prior),'Open previous text','textLink');
 const side=(el,i,j,label)=>i===j?'':`<div class="comparisonSide ${label.startsWith('Earlier')?'earlier':'current'}"><small>${esc(label)}</small>${Array.from(el.children).slice(i,j).map(e=>e.outerHTML).join('')}</div>`;
 const h=prior.title===a.title?'':`<section class="changeGroup"><p>${esc(prior.title)} → ${esc(a.title)}</p></section>`;
 return `<details class="compareVersion"><summary>Compare with ${esc(prior.version)}</summary><div class="changeGroups" tabindex="0" aria-label="Changed passages">${h}${a.blocks.map(([p,q,r,s])=>`<section class="changeGroup">${side(old,p,q,'Earlier · '+prior.version)}${side(current,r,s,'Here · '+a.version)}</section>`).join('')}</div></details>`;
}
function historicalReading(a){
 const doc=oldTexts.get(a.key),ch=a.ch;
 const adjacent=(id,label)=>id?button(draftLink(recordMap.get(id)),label,'outline'):'';
 const neighbors=`<div class="actions versionNav">${adjacent(a.previous,ic('back',15)+' Previous')}${button(historyLink(ch),'All versions','textLink')}${adjacent(a.next,'Next '+ic('arrow',15))}</div>`;
 return `<main class="narrow page copy reconstructed">${button(historyLink(ch),ic('back',15)+' Chapter history','textLink')}
 <header>${tag(archiveLabel(ch)+' &nbsp; / &nbsp; '+esc(a.version))}<h1>${esc(a.title)}</h1><p class="versionCredit">${esc(a.basis)} &nbsp; · &nbsp; ${historyDate(a.date)} &nbsp; / &nbsp; Reconstructed text</p>
 <p>${esc(a.change)}</p>
 <div class="versionTools">${button(ch?'read/'+ch:'combined','Read Part 1 v1.7','textLink')}${chapterDiscussion(ch?'01.'+num(ch):null)}</div>
 <p class="fine">This reading copy omits illustrations and editorial notes. Some source links have been updated. This copy was prepared on ${historyDate(Archive.prepared)} and has no timestamp.</p>
 ${neighbors}${doc?versionCompare(a):''}</header>
 <article id="historicalText">${doc?doc.innerHTML:'<p>Couldn’t open this reading copy. Reload the page to try again.</p>'}</article>${neighbors}</main>`;
}
