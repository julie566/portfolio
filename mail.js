// email links marked data-mail: a tap offers apple mail, gmail and outlook with the address already filled in, or copies it
(function(){
  document.querySelectorAll('a[data-mail][href^="mailto:"]').forEach(function(mail,i){
    var addr=mail.getAttribute('href').slice(7),q=encodeURIComponent(addr),wrap=mail.parentNode,id='mailpick'+i;
    var pick=document.createElement('div');pick.className='mailpick';pick.id=id;pick.setAttribute('role','menu');
    pick.innerHTML='<small>write to '+addr+'</small>'+
      '<a class="mp" role="menuitem" href="mailto:'+addr+'">apple mail</a>'+
      '<a class="mp" role="menuitem" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to='+q+'" target="_blank" rel="noopener">gmail</a>'+
      '<a class="mp" role="menuitem" href="https://outlook.live.com/mail/0/deeplink/compose?to='+q+'" target="_blank" rel="noopener">outlook</a>'+
      '<button class="mp" role="menuitem" type="button">copy address</button>';
    wrap.appendChild(pick);
    mail.setAttribute('aria-haspopup','menu');mail.setAttribute('aria-controls',id);mail.setAttribute('aria-expanded','false');
    var copy=pick.querySelector('button');
    function set(o){wrap.classList.toggle('menu',o);mail.setAttribute('aria-expanded',o?'true':'false');if(!o)copy.textContent='copy address';}
    mail.addEventListener('click',function(e){e.preventDefault();var o=!wrap.classList.contains('menu');set(o);if(o)pick.querySelector('a').focus({preventScroll:true});});
    pick.addEventListener('click',function(e){
      if(e.target===copy){
        var done=function(){copy.textContent='copied';setTimeout(function(){set(false);},900);};
        if(navigator.clipboard)navigator.clipboard.writeText(addr).then(done,function(){location.href='mailto:'+addr;});else location.href='mailto:'+addr;
        return;
      }
      if(e.target.closest('a'))setTimeout(function(){set(false);},0);
    });
    document.addEventListener('click',function(e){if(!wrap.contains(e.target))set(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&wrap.classList.contains('menu')){e.stopPropagation();e.preventDefault();set(false);mail.focus();}},true);
  });
})();
