// shared by the case pages and about
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // links inside the page scroll without adding history steps,
  // so going back always leaves the page instead of jumping to its top
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest('a[href^="#"]');if(!a)return;
    var id=a.getAttribute('href').slice(1),t=id?document.getElementById(id):null;
    if(id&&!t)return;
    e.preventDefault();
    if(t)t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    else window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
    history.replaceState(history.state,'',id?'#'+id:location.pathname+location.search);
  });

  // contacts on a phone: the portrait tab opens and closes the icons
  var reach=document.querySelector('.reach'),me=reach&&reach.querySelector('.reach-me'),phone=matchMedia('(max-width:760px)');
  function setReach(o){reach.classList.toggle('open',o);if(phone.matches)me.setAttribute('aria-expanded',o?'true':'false');}
  function fitReach(){
    if(phone.matches){me.setAttribute('role','button');me.setAttribute('tabindex','0');me.setAttribute('aria-label','Contacts');setReach(false);}
    else{['role','tabindex','aria-label','aria-expanded'].forEach(function(k){me.removeAttribute(k);});reach.classList.remove('open');}
  }
  if(me){
    fitReach();
    if(phone.addEventListener)phone.addEventListener('change',fitReach);
    me.addEventListener('click',function(){if(phone.matches)setReach(!reach.classList.contains('open'));});
    me.addEventListener('keydown',function(e){if(phone.matches&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setReach(!reach.classList.contains('open'));}});
    document.addEventListener('click',function(e){if(!reach.contains(e.target))setReach(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&reach.classList.contains('open')){setReach(false);me.focus();}});
  }

  // swipe right goes home, swipe left opens the next case (same order as the rail on home)
  var order=['calculation-results','photos-and-ai','claim-setup','design-system','tiho','study-groups'];
  var m=location.pathname.match(/\/cases\/([^\/]+)\//),here=m?m[1]:null;
  var up=here?'../../':/\/about\/$/.test(location.pathname)?'../':'./';
  var home=up,next=here?up+'cases/'+order[(order.indexOf(here)+1)%order.length]+'/':null;
  var gone=false;
  function go(dir){if(gone)return;var url=dir>0?next:home;if(!url)return;gone=true;hint(dir,1);location.href=url;}
  addEventListener('pageshow',function(){gone=false;hint(0,0);});

  // a small arrow at the edge shows where the swipe is taking you
  var h=document.createElement('div');h.className='swipe-hint';h.setAttribute('aria-hidden','true');
  h.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 10h9.2V5.2L21 12l-8.3 6.8V14H3.5z"/></svg><span></span>';
  document.body.appendChild(h);
  function hint(dir,p){
    if(!dir||(dir>0&&!next)){h.style.opacity=0;return;}
    h.classList.toggle('r',dir>0);h.lastChild.textContent=dir>0?'next case':'home';
    h.style.opacity=Math.min(1,p);h.style.setProperty('--p',Math.min(1,p));
  }

  // leave alone anything that moves sideways by itself: scrollers, sliders, draggable demos
  function busy(el){
    for(;el&&el!==document.body&&el.nodeType===1;el=el.parentNode){
      if(el.matches('input,textarea,select,[contenteditable],dialog,.ask'))return true;
      var cs=getComputedStyle(el);
      if(cs.touchAction&&cs.touchAction!=='auto'&&cs.touchAction!=='manipulation')return true;
      if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+2)return true;
    }
    return false;
  }

  // touch: a quick, mostly sideways swipe
  var sx=0,sy=0,st=0,on=false;
  addEventListener('touchstart',function(e){
    if(e.touches.length!==1||busy(e.target)){on=false;return;}
    on=true;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();
  },{passive:true});
  addEventListener('touchmove',function(e){
    if(!on)return;var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(Math.abs(dy)>Math.abs(dx)){on=false;hint(0,0);return;}
    hint(dx<0?1:-1,Math.abs(dx)/90);
  },{passive:true});
  addEventListener('touchend',function(e){
    if(!on)return;on=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-st<700)go(dx<0?1:-1);else hint(0,0);
  },{passive:true});

  // trackpad: a two-finger sideways swipe.
  // Right after the page opens the swipe is deaf until the trackpad is still: the inertia of the swipe that opened this page
  // (next case, or back from one) would otherwise go on and flip one more page
  var acc=0,locked=true,quiet=setTimeout(function(){acc=0;locked=false;},300);
  addEventListener('pageshow',function(e){if(!e.persisted)return;locked=true;clearTimeout(quiet);quiet=setTimeout(function(){acc=0;locked=false;},300);});
  addEventListener('wheel',function(e){
    if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.5||busy(e.target))return;
    clearTimeout(quiet);quiet=setTimeout(function(){acc=0;locked=false;hint(0,0);},260);
    if(locked)return;
    acc+=e.deltaX;var dir=acc>0?1:-1;
    hint(dir,Math.abs(acc)/220);
    if(Math.abs(acc)>220){locked=true;go(dir);}
  },{passive:true});
})();
