// small bubbles under two contact links (styles in mail.css):
// email (data-mail): one tap copies the address and says so, with the mail app as a second option.
// If copying is not allowed, the bubble just shows the address.
// cv (data-cv): one tap offers the pdf to download or the Google Doc in a new tab.
// Without JS both links still work: the mail app and the pdf
(function(){
  // a bubble inside the link's parent: opens with set(true), closes on Escape, a tap elsewhere or leaving it with the mouse
  function bubble(link,id,html,role){
    var wrap=link.parentNode,timer=0;
    var pick=document.createElement('div');pick.className='mailpick';pick.id=id;if(role)pick.setAttribute('role',role);
    pick.innerHTML=html;wrap.appendChild(pick);
    function set(o,ms){wrap.classList.toggle('menu',o);clearTimeout(timer);if(o&&ms)timer=setTimeout(function(){if(!wrap.matches(':hover'))set(false);},ms);if(link.hasAttribute('aria-expanded'))link.setAttribute('aria-expanded',o?'true':'false');}
    wrap.addEventListener('mouseleave',function(){if(wrap.classList.contains('menu'))timer=setTimeout(function(){set(false);},900);});
    wrap.addEventListener('mouseenter',function(){clearTimeout(timer);});
    pick.addEventListener('click',function(e){if(e.target.closest('a'))setTimeout(function(){set(false);},0);});
    document.addEventListener('click',function(e){if(!wrap.contains(e.target))set(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&wrap.classList.contains('menu')){set(false);link.focus();}},true);
    return {set:set,pick:pick,open:function(){return wrap.classList.contains('menu');}};
  }

  document.querySelectorAll('a[data-mail][href^="mailto:"]').forEach(function(mail,i){
    var addr=mail.getAttribute('href').slice(7);
    var b=bubble(mail,'mailpick'+i,'<b>email copied</b><small>'+addr+'</small><a class="mp" href="mailto:'+addr+'">open in mail app</a>','status');
    mail.setAttribute('aria-describedby','mailpick'+i);
    var head=b.pick.querySelector('b');
    mail.addEventListener('click',function(e){
      e.preventDefault();
      // copied: say so; not allowed to copy: show the address to copy by hand, with the mail app next to it
      function say(ok){head.textContent=ok?'email copied':'my email';b.set(true,2600);}
      if(navigator.clipboard)navigator.clipboard.writeText(addr).then(function(){say(true);},function(){say(false);});else say(false);
    });
  });

  document.querySelectorAll('a[data-cv]').forEach(function(cv,i){
    var pdf=cv.getAttribute('href'),doc=cv.getAttribute('data-cv');
    cv.setAttribute('aria-haspopup','true');cv.setAttribute('aria-expanded','false');cv.setAttribute('aria-controls','cvpick'+i);
    var b=bubble(cv,'cvpick'+i,'<b>my cv</b><a class="mp" href="'+pdf+'" download="Yuliya-Semtsova-CV.pdf">download pdf</a><a class="mp" href="'+doc+'" target="_blank" rel="noopener">open google doc</a>');
    cv.addEventListener('click',function(e){
      e.preventDefault();
      var o=!b.open();b.set(o);
      // from the keyboard, go straight to the first option
      if(o&&e.detail===0)setTimeout(function(){b.pick.querySelector('a').focus();},30);
    });
  });
})();
