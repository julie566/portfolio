// Visit stats: GoatCounter, https://julieworks.goatcounter.com (no cookies, so no consent banner; it skips localhost).
// It counts page views by itself. A few clicks are counted as events, by what they lead to:
// email, cv (and which one: pdf or google doc), linkedin, telegram, whatsapp, github, opening the chat, a question asked in it, voice input started in it.
// The text of a question is never sent.
(function(){
  window.goatcounter = window.goatcounter || {};
  window.goatcounter.endpoint = 'https://julieworks.goatcounter.com/count';
  var s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://julieworks.goatcounter.com/count');
  document.head.appendChild(s);

  function stat(name){
    var g = window.goatcounter;
    if (g && g.count) g.count({ path: name, title: name, event: true });
  }
  window.stat = stat;

  function what(el){
    var h = el.getAttribute('href') || '';
    if (el.closest('.mailpick')) {
      if (/docs\.google\.com/.test(h)) return 'cv: google doc';
      if (/resume\.pdf/.test(h)) return 'cv: pdf';
      if (/^mailto:/.test(h)) return 'email: mail app';
      return '';
    }
    if (el.hasAttribute('data-mail') || el.hasAttribute('data-askmail') || /^mailto:/.test(h)) return 'email';
    if (el.hasAttribute('data-cv') || /resume\.pdf|docs\.google\.com/.test(h)) return 'cv';
    if (/linkedin\.com/.test(h)) return 'linkedin';
    if (/t\.me\//.test(h)) return 'telegram';
    if (/wa\.me\//.test(h)) return 'whatsapp';
    if (/github\.com/.test(h)) return 'github';
    if (el.classList.contains('ask-btn') || el.classList.contains('ask-hey')) return 'ask AI: open';
    return '';
  }
  // after the page's own handlers, so the chat button already says whether it opened
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('a,button');
    if (!el) return;
    var n = what(el);
    if (n === 'ask AI: open' && el.classList.contains('ask-btn') && el.getAttribute('aria-expanded') !== 'true') return;
    if (n) stat(n);
  });
})();
