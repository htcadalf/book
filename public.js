'use strict';

// pages.js owns the hash routes and calls these hooks on either side of a page change.
function beforePage(){
  document.querySelector('dialog.releaseMagnify[open]')?.close();
  if(location.hash.startsWith('#plate/') && category!=='plate'){
    plateSource = route ? {page:route, y:scrollY} : null;
  }
}

function afterPage(){
  const destination = returning?.page===route ? returning.y : backNav ? posByPage.get(route) : 0;
  returning = null;
  backNav = false;
  history.replaceState({...history.state, seen:true}, '');

  // Keyboard navigation should resume inside the new content, including linked assessments.
  const anchor = location.hash.split('~')[1] || '';
  const linked = /^(?:return-)?sg-[a-z0-9-]+$/i.test(anchor) && document.getElementById(anchor);
  const focus = linked && linked.closest('#reader') ? linked : stage.querySelector('main');
  if(focus && (linked || (posByPage.size && !destination))){
    focus.tabIndex = -1;
    focus.focus({preventScroll:true});
  }
  const section = category==='home' && (anchor==='published' || anchor==='part2')
    ? document.getElementById(anchor==='published' ? 'published-title' : 'part-two-start') : null;
  if(section && !destination){
    const above = anchor==='published' ? Math.min(76, innerHeight*.06) : Math.min(205, innerHeight*.25);
    scrollTo({left:0, top:section.getBoundingClientRect().top + scrollY - above, behavior:'instant'});
  }else{
    scrollTo({left:0, top:destination || 0, behavior:'instant'});
  }
}

document.addEventListener('keydown', event=>{
  if(category!=='pdf' || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  if(event.target.closest('input, textarea, select, dialog, [contenteditable]')) return;
  if(event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
  event.preventDefault();
  const page = part + (event.key==='ArrowRight' ? 1 : -1);
  if(page>=1 && page<=latest.pages) go('pdf/'+page);
});

render();
