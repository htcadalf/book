
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 pen:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4M4 16l4 4',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',up:'M5 12l7-7 7 7M12 5v15',
 external:'M6 18 18 6M7 6h11v11',down:'M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1.5 1.1-2 1.2-2 2.8m0 3v.2',
 pointer:'M4 3l16 9-7 1.5-4 7z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 note:'M20 15a3 3 0 0 1-3 3h-6l-6 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 10h8m-4-4v8',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
 book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5Q16 3 12 6v14',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
 chat:'M21 11c0 6-6 10-12 8l-6 2 1.6-5A9 9 0 1 1 21 11zM8 11h.1m3.9 0h.1m3.9 0h.1',
 close:'M5 5l14 14M19 5 5 19',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6',
 check:'M4 13l5 5L20 6',expand:'M4 9V4h5M4 15v5h5M15 20h5v-5M20 9V4h-5',
 plus:'M12 4v16M4 12h16',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0m-2 5 6 6',
};
const ic=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
$$('[data-icon]').forEach(el=>el.innerHTML=ic(el.dataset.icon));
const stage=$('#stage'), lib=Library, chapters=lib.reader, latest={...lib.editions[0],...SourceNotes.edition}, num=i=>String(i).padStart(2,'0');
const title='How to Cure All Diseases and Live Forever';
const emblem=`<svg class="emblem" aria-hidden="true" viewBox="0 0 44 44" width="40" height="40">
<path fill="currentColor" d="M5.5 7.6Q13 6.3 21 11v22.5q-6.9-4.3-15.5-3.6ZM23 11q8-4.7 15.5-3.4v22.3Q30 29.2 23 33.5Z"/>
<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" d="M2 12.3v21q10.6-.8 18.3 4h3.4q7.7-4.8 18.3-4v-21"/>
<path fill="#be552d" stroke="#faf9f3" stroke-width="1.45" d="M28.3 7.6Q31.7 6.2 35 6.5V22l-3.35-2.7L28.3 22Z"/></svg>`;
const logo=`<a class="brand" href="#home" aria-label="Home">${emblem}Home</a>`;
let route='',pageName='',category='',part='',trail='',readingSize=19,zoomLevel=0;
const nav=(id,label,selected)=>`<a href="#${id}" ${selected?'aria-current="page"':''}>${label}</a>`;
const discussionURL='https://github.com/htcadalf/book/discussions';
const discussionNotice='Anyone can read the discussions. Sign in to GitHub to join in.';
// Stable GitHub thread numbers, keyed by chapter code independently of reading order or edition.
const discussionNumbers=Object.freeze({
 "whole":1, "01.01":2, "01.02":3, "01.03":4, "01.04":5,
 "01.05":6, "02.01":7, "02a.01":8, "02a.02":9, "02a.03":10,
 "02a.04":11, "02a.05":12, "02b.01":13, "02b.02":14, "02b.03":15,
 "02b.04":16, "02b.05":17, "02b.06":18, "02b.07":19, "02b.08":20,
 "02b.09":21, "02b.10":22,
});
function discussionLink(label='GitHub Discussions',style='',key=''){
 const id=discussionNumbers[key];
 // General links open the pinned chapter guide. Numbered links go straight to their thread.
 const href=discussionURL+'/'+(id??24);
 const name=id?(key==='whole'?'Discuss the whole book':'Discuss Chapter '+key):label;
 return `<a class="forumLink ${style}" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(name)}${id?' on GitHub':''}" title="${id?esc(name):'Find a discussion in book order'} · ${discussionNotice}">${label} ${ic('external',15)}</a>`;
}
function chapterDiscussion(code,short=false){
 const subject=code?'Chapter '+esc(code):'the whole book';
 const label=short?'Discuss<span class="threadSubject">'+subject+'</span>':'Discuss '+subject;
 return discussionLink(label,'',code||'whole');
}
function discussionOptions(){
 return `<div class="actions">${discussionLink('GitHub Discussions','btn primary')}<a class="btn outline" href="mailto:${authorEmail}">Email the author</a></div>
  <small class="discussionNotice">${discussionNotice}</small>`;
}
function header(){return `<header class="mast"><div class="wrap line">${logo.replace('class="brand"','id="site-home" class="brand"')}
 <nav aria-label="Site">${nav('book','The book',['book','chapter','read','pdf','plate','grades','combined'].includes(category))}${nav('editions','Editions',['editions','history','draft'].includes(category))}${discussionLink('Discussions')}${nav('about','About',['about','ai'].includes(category))}</nav>
 <div class="extras"><a href="https://github.com/htcadalf/book" aria-label="GitHub repository">GitHub ${ic('external',15)}</a></div>
 </div></header>`}
function sitePages(){return {...Volumes.routes,combined:['Part 1 · Combined v1.7',combined],ai:['Writing with AI',aiPage],grades:['Solution grading appendix',gradePage],home:['Home',home],book:['The book',Volumes.catalogue],editions:['Editions',editions],rights:['Reading and sharing',rights],about:['About the book',about]}}
function revisionLine(){
 if(typeof SiteRevision==='undefined')return '';
 const entry=SiteRevision.pages[route];
 const revision=entry?`<span>Page revision ${entry[0]}</span><time title="Last revision of this page" datetime="${entry[1]}">${historyDate(entry[1])}</time>`:'';
 return `<small id="site-revision" class="siteRevision"><span>Site v${SiteRevision.version}</span>${revision}</small>`;
}
const authorEmail='htcadalf@gmail.com';
function footer(){return `<footer class="siteFoot"><div class="wrap"><div class="line">${logo}<a href="#book">Read the book</a><a href="#editions">Editions</a>${discussionLink('Discussions')}<a href="#about">About</a><a href="mailto:${authorEmail}" title="${authorEmail}">Contact the author</a><a href="https://github.com/htcadalf/book">GitHub</a><button data-top>Top ${ic('up',15)}</button></div>
 <div class="line footSmall"><span class="siteCopyright">Copyright © 2026 Gabriel Borden, MD. All rights reserved.</span><span>Free to read, download and print for personal use. Please share links.</span><a href="#rights">Reading and sharing</a>${revisionLine()}</div></div></footer>`}
const button=(id,label,kind='primary')=>`<a class="btn ${kind}" href="#${id}">${label}</a>`;
const pdfDownload=(ed=latest,label='Download PDF',cls='outline')=>`<a class="btn ${cls}" href="${ed.file}?v=${ed.digest.slice(0,12)}" download>${ic('down',17)} ${label}</a>`;
const tag=t=>`<div class="eyebrow">${t}</div>`;
const partTitles=["", "The problem of biological maintenance", "Engineering a body-computer interface"];
const chapterItems=part=>BookFiles.rows.filter(r=>r.part===part&&r.route!==`chapter/${part}/0`);
const chapterList=part=>chapterItems(part).map(c=>
  `<li><a href="#${c.route}"><span>${esc(c.code)}</span> <b>${esc(c.name)}</b>${ic('arrow',21)}</a></li>`
).join('');
const question="How could artificial intelligence help us stay healthy or cure disease? \nHow would that actually work? What equipment would it need?";
function homeQuestions(){
 const [opening,follow]=question.split('\n');
 return '<span class="mainQuestion">'+esc(opening)+'</span>\n<span class="followUps">'+follow.split(/(?<=\?) /).map(q=>'<span>'+esc(q)+'</span>').join(' ')+'</span>';
}
const diagramLink=`<a href="#plate/0/1" aria-label="Enlarge the two proposed routes">${lib.diagram}</a>`;
const plate=`<figure class="routes">${diagramLink}<figcaption id="route-caption">${lib.diagramCaption}</figcaption></figure>`;
function home(){return `<main class="repairHome">
<section class="hero wrap">
  <div class="heroCopy" id="premise">
    <h1><span>How to Cure</span><span>All Diseases</span><span id="book-title-last">and Live Forever</span></h1>
    <p class="author">By <a href="#about">Gabriel Borden, MD</a></p>
    <p class="lead" id="maintenance-question">${homeQuestions()}</p>
    <div class="actions">${button('book','Read the book '+ic('arrow',20))}${button('editions',ic('file')+' View editions','outline')}</div>
  </div>
  <figure class="workerExample" id="worker-example">
    <div class="workerMap" id="worker-illustration">
      <a id="worker-enlarge" href="art/worker-transformer.png" aria-label="Open the labeled illustration at full size">
        <img id="worker-picture" src="art/worker-transformer.png" width="1536" height="1024" fetchpriority="high" alt="A magnified view of a man’s upper arm shows a teal engineered worker cell touching a gold host cell. Arrows show the worker exchanging signals with an AI system represented by a transformer diagram on a monitor.">
      </a>
      <div id="worker-host" class="mapTag"><span>Host cell</span><i aria-hidden="true"></i></div>
      <div id="worker-cell" class="mapTag"><span>Engineered worker cell</span><i aria-hidden="true"></i></div>
      <div id="worker-ai" class="mapTag"><span>Artificial intelligence</span></div>
    </div>
  </figure>
</section>
<section class="editionStrip"><div class="wrap line"><span class="eyebrow">Read online</span><a href="#chapter/1/0">Part 1 <i>·</i> ${partTitles[1]}</a><span aria-hidden="true"></span><a href="#chapter/2/0">Part 2 <i>·</i> ${partTitles[2]}</a></div></section>
<section class="wrap split long argument" aria-labelledby="io-question">
  <div><h2 id="io-question">A body–computer interface (BoCI)</h2></div>
  <div id="placement">
    <p id="interface">Artificial intelligence (AI) is advanced enough to drive a car today. But to accomplish that feat, it still needs access to sensors and actuators comparable to those a human driver would use.

To help humans maintain their bodies in optimal health, AI will need access to sensors and actuators comparable to those the body already uses, like the immune system and the nervous system.

How can such fine-grained inputs for an AI be gathered from the body? How could outputs from an AI be targeted and enacted with similar precision? This is a difficult problem that threatens to be a bottleneck. Two development paths are proposed in the book.
</p>
  </div>
</section>
<section class="wrap">
  <figure class="routes">${diagramLink}<figcaption id="route-caption">Two proposed ways to exchange messages with an external AI. On the left, a machine reads the cells’ molecular reports in a blood sample. An injection carries instructions back. On the right, coils outside the body exchange signals with an implanted relay. A living strand carries messages between the relay and a patrolling cell.</figcaption></figure>
</section>
<section id="precision-example" class="wrap split long argument ruled" aria-label="Precision in repair and maintenance">
  <figure id="repair-question" class="contextPlate">
    <h2 id="cell-question"><span class="decision">Which p16-positive cells</span> <span class="decision">should be ablated, and which</span> <span class="decision">should be left in place?</span></h2>
    <a id="marker-enlarge" href="art/p16-contexts-020.png" aria-haspopup="dialog" aria-label="Enlarge the five scenes and read the supporting studies" title="Enlarge and see the studies">
      <img id="marker-picture" src="art/p16-contexts-020.png" width="1122" height="1402" loading="lazy" alt="Teal marks p16-positive cells. The top pair shows one highlighted beta cell in a pancreatic islet and several in another. Below are a fibroblast under an airway lining, a heart muscle cell near a scar and a cell lining a small liver vessel.">
    </a>
  </figure>
  <div id="applications">
    <p id="repair-start">Ideal or even sufficient repair and maintenance will likely require more than recognition of one or even two local surface markers and systemic application of various molecules. A richer integration of information will be required, which in turn must inform interventions with greater precision, especially in the spatiotemporal domains.</p>
    <p id="aging-benefit">For example, in middle-aged mice, clearing a subset of cells expressing p16, a marker of senescence, <a href="https://doi.org/10.1038/nature16932" title="Selective clearance and lifespan in mice · Figures 1–2 and Extended Data Figures 3 and 10" target="_blank" rel="noopener noreferrer">extended median lifespan by 24% in one group and 27% in another</a>. The same paper reports that wounds closed more slowly when clearance continued during healing, implying that certain cells expressing markers of senescence should be spared.</p>
    <p id="aging-liver">In that study, the researchers found little evidence that the treatment cleared p16-positive cells in the liver.</p>
    <p id="liver-lining">Another study ablated senescent cells with a different method that acted in the liver. The mice <a href="https://doi.org/10.1016/j.cmet.2020.05.002" title="Liver sinusoidal endothelial cells and tissue integrity in aging mice" target="_blank" rel="noopener noreferrer">failed to replace senescent endothelial cells in the microvasculature and developed liver fibrosis</a>. But would sparing all senescent cells in the liver be optimal? <a href="https://doi.org/10.1016/j.cell.2024.09.021" title="Different functions of p16-positive cells during liver injury and repair" target="_blank" rel="noopener noreferrer">Probably not.</a></p>
    <p id="aging-action">Different drugs and different drug combinations can enable finer targeting, but for comprehensive repair and maintenance pharmacological targeting is inadequate, and much less precise than endogenous maintenance when it is working optimally.</p>
  </div>
</section>
<h2 class="wrap chaptersPublished" id="published-title">Chapters published to date</h2>
<section class="wrap split long argument readingGuide" aria-labelledby="part-one-start">
  <div>
    ${tag('Part 1')}
    <h2 id="part-one-start">${partTitles[1]}</h2>
    <p id="chapter-entry">Part 1 argues that even advanced therapies offer no general way to restore an aging or diseased body to health. What tools would an AI need to sense and act as precisely as the body’s own control systems?</p>
    ${button('chapter/1/0','Read Part 1 '+ic('arrow'),'textLink')}
  </div>
  <ul class="chapterList" aria-label="Part 1 contents">${chapterList(1)}</ul>
</section>
${Volumes.homeTwo()}
<section class="invite" aria-labelledby="invitation-title"><div class="wrap split long">
  <div><h2 id="invitation-title">An invitation</h2></div>
  <div>
    <p id="repair-invitation" class="big">If the book touches on your field, please critique the sections you know best. Everyone is welcome to ask questions, challenge an argument or point out an error.</p>
    ${discussionOptions()}
  </div>
</div></section></main>`}
function combined(){return `<main class="wrap page split book">
 <aside><div class="stay">${tag('Part 1 archive')}<h2>${partTitles[1]}</h2><p>Part 1 &nbsp; · &nbsp; v${latest.version} &nbsp; · &nbsp; ${latest.pages} pages</p>
 <div class="actions">${button('read/1','Start reading '+ic('arrow'))}${button('pdf/1','Print layout','outline')}</div>
 ${pdfDownload(latest,'PDF with source notes · '+latest.size+' MB','textLink')}<div class="bookExtras">${chapterDiscussion()}<a href="#ai">Writing with AI ${ic('arrow',15)}</a><a href="#history/1">Chapter history ${ic('arrow',15)}</a><a href="#grades">Solution grading · Part 2 ${ic('arrow',15)}</a></div></div></aside>
 <div><article class="copy">${lib.front}</article>${button('book','Current chapter files '+ic('arrow'),'textLink')}</div></main>`}
function reader(i){
 const r=chapters[i-1];
 return `<main class="wrap reading">
 <aside class="index"><div class="stay"><a href="#combined">${ic('back',16)} Part 1 &nbsp; / &nbsp; v${latest.version}</a>
 <div class="indexLinks">${chapters.map((c,j)=>`<a href="#read/${j+1}" class="${j===i-1?'here':''}"><b>${num(j+1)}</b> ${c.title}</a>`).join('')}</div>
 <details class="sectionNav" open><summary>In this chapter</summary>${r.headings.map(([id,title])=>`<button data-to="${id}">${esc(title)}</button>`).join('')}</details>
 </div></aside>
 <div class="readingMain"><div class="readerNav line"><div><button data-type="-1" aria-label="Smaller text">A−</button><button data-type="1" aria-label="Larger text">A+</button></div>
 <a href="#pdf/${r.page}">${ic('file',16)} Print layout</a>${chapterDiscussion('01.'+num(i),true)}</div>
 <header>${tag('Part 1 &nbsp; / &nbsp; Chapter '+num(i)+' &nbsp; · &nbsp; v'+latest.version+' &nbsp; · &nbsp; '+latest.date)}<h1>${r.title}</h1></header>
 <div class="readerTools">${noteHelp()}<a href="#history/${i}">Chapter history ${ic('arrow',14)}</a></div>
 <article id="reader" style="--reading:${readingSize}px">${r.html}</article>
 ${i===5?button('grades','Solution grading · Part 2 '+ic('arrow',16),'textLink'):''}
 <div class="chapterEnd actions">${button(i===1?'combined':'read/'+(i-1),ic('back')+(i===1?' Contents':' Previous'),'outline')}${chapterDiscussion('01.'+num(i))}${button(i===5?'combined':'read/'+(i+1),(i===5?'Contents ':'Next chapter ')+ic('arrow'))}</div>
 </div></main>`
}
function sheet(i){
 let ch=chapters.filter(c=>c.page<=i).length;
 return `<main class="sheet"><div class="printNav line"><a href="#${ch?'read/'+ch:'combined'}">${ic('back',15)} Read HTML</a>
 <div class="pager"><button data-page="${Math.max(1,i-1)}" aria-label="Previous page" ${i===1?'disabled':''}>${ic('back')}</button>
 <label>Page <input type="number" aria-label="Page number" min="1" max="${latest.pages}" value="${i}" id="pageGo"></label><span>of ${latest.pages}</span>
 <button data-page="${Math.min(latest.pages,i+1)}" aria-label="Next page" ${i===latest.pages?'disabled':''}>${ic('arrow')}</button></div>
 <select aria-label="Jump to chapter" id="jump"><option value="1">Part 1</option>${chapters.map((c,j)=>`<option value="${c.page}" ${ch===j+1?'selected':''}>Ch. ${j+1} · ${c.title}</option>`).join('')}</select>
 <button data-zoom>${ic('expand',16)} ${zoomLevel?'Fit':'Enlarge'}</button>${pdfDownload(latest,'PDF','textLink')}</div>
 <div class="paper ${zoomLevel?'large':''}"><img src="proof/p-${num(i)}.jpg${i===1?'?v='+latest.digest.slice(0,12):''}" alt="Part 1 v${latest.version} · ${latest.date} · PDF page ${i}">${printEvidence(i)}</div>
 <div class="actions center">${i!==1?button('pdf/'+(i-1),ic('back')+' Previous','outline'):''}${chapterDiscussion(ch?'01.'+num(ch):null)}${i<latest.pages?button('pdf/'+(i+1),'Next page '+ic('arrow')):button('editions','Back to editions')}</div></main>`;
}
function platePage(i,j){
 const tmp=document.createElement('div');
 tmp.innerHTML=i?chapters[i-1].html:plate;
 if(i)decorateLinks(tmp,i);
 const im=$$('img',tmp)[j-1];if(!im)return home();
 const caption=im.closest('figure')?.querySelector('figcaption')?.innerHTML||esc(im.alt);
 return `<main class="wrap platePage page"><div class="line">${button(i?'read/'+i:'home',ic('back')+' Return','outline').replace('class="btn','data-return class="btn')}${tag(i?'Chapter '+num(i)+' &nbsp; · &nbsp; Illustration '+j:'Two proposed routes')}<button data-zoom class="btn outline">${ic('expand')} Enlarge</button></div><figure class="paper"><img src="${esc(im.getAttribute('src'))}" alt="${esc(im.alt)}"><figcaption>${caption}</figcaption></figure>
 <div class="actions center">${j>1?button('plate/'+i+'/'+(j-1),ic('back')+' Previous figure','outline'):''}${i?chapterDiscussion('01.'+num(i)):''}${i&&j<chapters[i-1].images?button('plate/'+i+'/'+(j+1),'Next figure '+ic('arrow')):''}</div></main>`
}


function about(){
 const heading=(id,text)=>`<h2 id="${id}">${text}</h2>`;
 const bio=(i,id)=>lib.bio[i].replace(/<summary><strong>(.*?)<\/strong><\/summary>/,(_,label)=>heading(id,label));
 return `<main class="wrap page split aboutPage">
 <aside><div class="stay">
   <h1>About the <em>book</em></h1>
   <nav class="aboutIndex" aria-label="On this page">
    <button data-to="installments">Why publish in installments?</button>
    <button data-to="living">Why try to live indefinitely?</button>
    <button data-to="writing">Writing with AI</button>
    <button data-to="biography">About the author</button>
    <button data-to="invitation">An invitation</button>
   </nav>
   <div class="aboutLinks"><a class="btn textLink" href="https://github.com/htcadalf/book">View on GitHub ${ic('arrow',16)}</a></div>
 </div></aside>
 <article class="copy">
  <section>${heading('installments','Why publish in installments?')}${lib.why}</section>
  <section>${bio(0,'living')}</section>
  <section class="aiCopy">${lib.aiWriting.replace('<h2>', '<h2 id="writing">')}${button('ai','Read “Writing with AI” on its own '+ic('arrow',16),'textLink')}</section>
  <section>${bio(2,'biography')}</section>
  <section>${heading('invitation','An invitation')}${lib.invite}
   ${discussionLink('GitHub Discussions','btn primary')}
   <small class="discussionNotice">${discussionNotice}</small>
   <p id="private-correspondence">For private correspondence, email <a href="mailto:${authorEmail}">${authorEmail}</a>.</p>
   </section>
 </article></main>`
}
function aiPage(){return `<main class="narrow page copy aiPage">${tag('About the book &nbsp; / &nbsp; Gabriel Borden, MD')}
<article class="aiCopy">${lib.aiWriting.replace('<h2>Writing with AI</h2>','<h1>Writing with <em>AI</em></h1>')}</article>
<h2>An invitation</h2>${lib.invite}
${discussionOptions()}
${button('book','Read the book '+ic('arrow',16),'textLink')}
</main>`}
function rights(){return `<main class="narrow page copy">${tag('Copyright and permissions')}<h1>Reading and sharing</h1><p>© 2026 Gabriel Borden. All rights reserved.</p><p>You’re welcome to read the book for free, download a copy for personal use, print it for personal use, and share links to the book, its chapters, and individual editions.</p><p>Please link to the edition you’re discussing so your readers can find the same text. For other uses, including redistribution of the files, translation, and adaptation, please ask for permission unless the law already permits your use.</p><p>Material credited to others remains subject to its own terms.</p>
<p><a href="mailto:${authorEmail}">Request permission</a></p>${button('editions','See editions '+ic('arrow'),'textLink')}</main>`}
const posByPage=new Map();
let latestRender=0;
async function render(){
 const token=++latestRender;
 NotesUI.hide();
 let id=location.hash.slice(1).split('~')[0]||'home';
 if(id==='chapter/2/2'&&!Volumes.byRoute.has(id)){id='book';history.replaceState(null,'','#book')}
 let [v,p,k]=id.split('/'), i=+p,j=+k;
 if(v==='draft'&&recordMap.has(i)){
  const record=recordMap.get(i),prior=recordMap.get(record.previous);
  await Promise.allSettled([loadVersion(record),...(prior&&record.changed?[loadVersion(prior)]:[])]);
  if(token!==latestRender)return;
 }
 const chapterBody=v==='chapter'?await Volumes.load(id):null;
 const grading=v==='grades'?await GradeReader.load().catch(error=>{console.error(error);return null}):null;
 if(token!==latestRender)return;
 if(route)posByPage.set(route,scrollY);
 if(category==='grades')GradeReader.unmount();
 beforePage();
 let view=sitePages()[v==='chapter'?id:v];
 const valid=(n,max)=>Number.isInteger(n)&&n>0&&n<=max;
 if(v==='history'&&(i===0||valid(i,5)))view=['History · '+archiveLabel(i),()=>historyPage(i)];
 if(v==='draft'&&recordMap.has(i)){const a=recordMap.get(i);view=[archiveLabel(a.ch)+' · '+a.version,()=>historicalReading(a)]}
 if(v==='read'&&valid(i,5))view=['Chapter '+i+' · '+chapters[i-1].title,()=>reader(i)];
 if(v==='pdf'&&valid(i,latest.pages))view=['Print · page '+i,()=>sheet(i)];
 if(v==='plate'&&(i===0||valid(i,5))&&valid(j,i===0?1:chapters[i-1].images))view=[i?'Chapter '+i+' · Illustration '+j:'Two proposed routes',()=>platePage(i,j)];
 if(!Array.isArray(view)||!/^[a-z]+(\/\d{1,14}){0,2}$/.test(id)){v=id='home';view=['Home',home]}
 category=v;route=id;part=i;trail=j;pageName=view[0];
 document.title=pageName+' · '+title;
 stage.innerHTML=header()+view[1]()+footer();
 if(category==='read')decorateChapter(i);
 if(category==='history')restoreVersions();
 if(category==='chapter')Volumes.mount(chapterBody);
 else if(category==='grades')GradeReader.mount(grading);
 else $$('button.zoom',stage).forEach((b,index)=>b.dataset.full=index+1);
 $$('table.cell-table',stage).forEach(t=>{let div=document.createElement('div');div.className='tableFrame';t.before(div);div.append(t)});
 if(innerWidth<850&&$('.sectionNav'))$('.sectionNav').open=false;
 afterPage();
 if(category==='chapter'||category==='grades')GradeReader.position();
}
function go(id){if(route===id){scrollTo(0,0);return}location.hash=id}
stage.addEventListener('click',e=>{
 const a=e.target.closest('a,button');if(!a)return;
 const d=a.dataset;
 if(category==='chapter'&&a.matches('button.zoom,.open-numbers')){Volumes.magnify(a);return}
 if((category==='grades'||category==='chapter')&&a.getAttribute('href')===location.hash&&location.hash.includes('~')){
  e.preventDefault();GradeReader.position();return;
 }
 if(d.top!=null)scrollTo({top:0,behavior:'smooth'});
 if(d.page)go('pdf/'+d.page);
 if(d.to)document.getElementById(d.to)?.scrollIntoView({block:'start'});
 if(d.type){readingSize=Math.min(27,Math.max(15,readingSize+Number(d.type)));$('#reader').style.setProperty('--reading',readingSize+'px')}
 if(d.full)go('plate/'+part+'/'+d.full);
 if(d.zoom!=null){let big=$('.paper').classList.toggle('large');if(category==='pdf')zoomLevel=big;a.innerHTML=ic('expand',16)+(big?' Fit':' Enlarge')}
 if(d.return!=null&&plateSource){e.preventDefault();returning=plateSource;go(plateSource.page);plateSource=null}
 if(a.getAttribute('href')==='#'+route&&(category!=='grades'||location.hash==='#grades')){e.preventDefault();scrollTo(0,0)}
});
stage.addEventListener('input',e=>{if(['versionQuery','textOnly'].includes(e.target.id))filterVersions()});
function jumpSheet(e){
 if(e.target.id==='jump'||e.target.id==='pageGo'){
 let n=Math.max(1,Math.min(latest.pages,Math.round(Number(e.target.value)||part)));e.target.value=n;go('pdf/'+n)}
}
stage.addEventListener('change',e=>{jumpSheet(e)});
stage.addEventListener('keydown',e=>{if(e.key==='Enter')jumpSheet(e)});
let backNav=false,plateSource=null,returning=null;
history.scrollRestoration='manual';
window.addEventListener('hashchange',render);
window.addEventListener('popstate',e=>{backNav=!!e.state?.seen});
 function fullPlate(){
  const figure=document.getElementById('repair-question');
  const d=document.createElement('dialog');
  d.id='contextDialog';
  d.setAttribute('aria-labelledby','contextQuestion');
  const img=figure.querySelector('img');
  d.innerHTML=`<div class="plateBar"><button type="button" data-dismiss aria-label="Close illustration">×</button></div>
   <div class="contextBody">
    <img src="${esc(img.getAttribute('src'))}" alt="${esc(img.alt)}" width="1122" height="1402">
    <div>
     <h2 id="contextQuestion">${esc(figure.querySelector('h2').textContent)}</h2>
     <p>Teal marks cells expressing p16. The two pancreatic islets at the top illustrate a difference in abundance. A <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11194086/" target="_blank" rel="noopener noreferrer">study of human pancreases</a> found a higher proportion of beta cells with high p16 levels in older donors.</p>
     <p>The cell counts are illustrative. Would the number of similar cells nearby change the decision?</p>
     <p>The other scenes draw on mouse studies of <a href="https://doi.org/10.1126/science.abf3326" target="_blank" rel="noopener noreferrer">airway repair</a>, <a href="https://doi.org/10.1038/s41514-023-00113-5" target="_blank" rel="noopener noreferrer">heart muscle after a heart attack</a> and <a href="https://doi.org/10.1016/j.cmet.2020.05.002" target="_blank" rel="noopener noreferrer">cells lining the liver’s smallest blood vessels</a>.</p>
    </div>
   </div>`;
  document.body.appendChild(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.addEventListener('keydown',e=>e.stopPropagation());
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.showModal();
 }
 function fullWorker(){
  const el=document.getElementById('worker-example');
  const d=document.createElement('dialog');d.className='workerDialog';d.setAttribute('aria-label','Worker cell and artificial intelligence');
  d.innerHTML='<button data-dismiss aria-label="Close illustration">×</button>';
  const fig=el.cloneNode(true);
  fig.querySelector('a').replaceWith(fig.querySelector('img'));
  [fig,...fig.querySelectorAll('[id]')].forEach(node=>{node.classList.add(node.id);node.removeAttribute('id')});
  d.appendChild(fig);document.body.appendChild(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
  d.showModal();
 }
document.addEventListener('click',event=>{
 const target=event.target.closest('#marker-enlarge,#worker-enlarge,.workerDialog [data-dismiss],#contextDialog [data-dismiss]');
 if(!target||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 if(target.id==='marker-enlarge')fullPlate();
 else if(target.id==='worker-enlarge')fullWorker();
 else target.closest('dialog').close();
});
window.addEventListener('hashchange',()=>document.querySelector('.workerDialog,#contextDialog')?.close());

