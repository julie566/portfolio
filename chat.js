// ask about julie: a small AI chat in the bottom right corner (styles in chat.css).
// The answers come from the function in chat-api/ (on Vercel), which holds the API key and the texts the bot knows.
// If API is empty, the chat stays hidden on the live site, and on localhost it answers with a canned test reply.
// A page can set window.askSource = function(messages, onText){ return Promise<text> } to answer some other way (the preview artifact does)
(function(){
  var API = 'https://portfolio-chat-api-hazel.vercel.app/api/chat'; // the Vercel project chat-api
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var source = window.askSource;
  if (!API && !local && !source) return;
  var KEY = 'askjulie', HINT = 'askhint', MAX = 400;
  var MAIL = 'yuliyasuxui@gmail.com', TG = 'https://t.me/deinade', WA = 'https://wa.me/995599002336';
  var CHIPS = ['what does julie design?', 'how does she use AI in her work?', 'tell me about the design system', 'is she open to new roles?'];
  var WAIT = ['reading her cases…', 'checking the cv…', 'putting it into words…'];
  var svg = function(d, fill){ return '<svg viewBox="0 0 24 24" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') + ' aria-hidden="true">' + d + '</svg>'; };
  var I = {
    spark: svg('<path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5-4.6.5-7 2.9-7.5 7.5-.5-4.6-2.9-7-7.5-7.5 4.6-.5 7-2.9 7.5-7.5z"/><path d="M19 15.5c.2 1.8 1.1 2.7 2.9 2.9-1.8.2-2.7 1.1-2.9 2.9-.2-1.8-1.1-2.7-2.9-2.9 1.8-.2 2.7-1.1 2.9-2.9z"/>', 1),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    up: svg('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>'),
    go: svg('<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'),
    mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
    tg: svg('<path d="M21 4 3 11l6 2.2M21 4l-3 16-6.5-5.3M21 4 9 13.2v5.3l2.5-3.8"/>'),
    wa: svg('<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path d="M9.3 8.6c0 3.4 2.7 6.1 6.1 6.1l.9-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/>')
  };
  // the portrait sits next to this script: img/me.jpg (window.askAva can point elsewhere)
  var me = document.currentScript && document.currentScript.src, ava = window.askAva || (me ? me.replace(/chat\.js(\?.*)?$/, 'img/me.jpg') : '');
  var face = ava ? '<img alt="" src="' + ava + '">' : '';
  // ways to reach Julie herself: only the names, never the username or the number
  var ways = function(cls){
    return '<a class="' + cls + '" href="mailto:' + MAIL + '" data-askmail>' + I.mail + '<span>email</span></a>'
      + '<a class="' + cls + '" href="' + TG + '" target="_blank" rel="noopener">' + I.tg + '<span>' + 'telegram' + '</span></a>'
      + '<a class="' + cls + '" href="' + WA + '" target="_blank" rel="noopener">' + I.wa + '<span>' + 'whatsapp' + '</span></a>';
  };

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ask-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ask');
  // the pill: Julie's head with a little sparkle on it and "ask my AI"; while the chat is open the head turns into a cross
  btn.innerHTML = '<span class="ask-ic"><i class="is">' + (face ? face + '<b>' + I.spark + '</b>' : I.spark) + '</i><i class="ix">' + I.x + '</i></span><span class="ask-lb">ask my AI</span>';
  var box = document.createElement('div'); // not a section: pages style their sections
  box.className = 'ask'; box.id = 'ask'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ask my AI about julie');
  box.innerHTML = '<div class="ask-head"><span class="ask-ava">' + (face || I.spark) + '</span><div><h2>ask my AI</h2></div>'
    + '<button class="ask-x" type="button" aria-label="Close the chat">' + I.x + '</button></div>'
    + '<div class="ask-log" aria-live="polite"><div class="ask-intro"><h3>what do you wanna know?</h3><ul class="ask-sugg"></ul>'
    + '<div class="ask-human"><b>rather talk to a human? email julie</b><div>' + ways('ask-way') + '</div></div></div></div>'
    + '<form autocomplete="off"><label for="askq" class="ask-sr">Your question</label>'
    + '<input id="askq" maxlength="' + MAX + '" placeholder="ask anything about my work"><button class="ask-go" type="submit" aria-label="Send" disabled>' + I.up + '</button></form>'
    + '<div class="ask-foot"><span>AI can be wrong</span><span class="ask-mini">' + ways('ask-m') + '</span></div>';
  document.body.appendChild(box); document.body.appendChild(btn);

  var log = box.querySelector('.ask-log'), introEl = box.querySelector('.ask-intro'), sugg = box.querySelector('.ask-sugg');
  var form = box.querySelector('form'), q = box.querySelector('input'), go = box.querySelector('.ask-go'), lb = btn.querySelector('.ask-lb');
  CHIPS.forEach(function(t){ var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
    b.innerHTML = I.spark + '<span></span>' + I.go; b.querySelector('span').textContent = t; li.appendChild(b); sugg.appendChild(li); });
  // the icon-only links in the footer still need names for screen readers
  box.querySelectorAll('.ask-m').forEach(function(a){ var s = a.querySelector('span'); a.setAttribute('aria-label', s.textContent); a.title = s.textContent; s.remove(); });

  // email: a tap copies the address and says so, like the email link in the header; if copying is not allowed, the mail app opens
  box.addEventListener('click', function(e){
    var a = e.target.closest('[data-askmail]'); if (!a || !navigator.clipboard) return;
    e.preventDefault();
    navigator.clipboard.writeText(MAIL).then(function(){
      a.classList.add('ok'); var s = a.querySelector('span'), was = s && s.textContent; if (s) s.textContent = 'copied';
      setTimeout(function(){ a.classList.remove('ok'); if (s) s.textContent = was; }, 2200);
    }, function(){ location.href = 'mailto:' + MAIL; });
  });

  // the conversation survives moving between pages of the site (this tab only)
  var history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) {}
  function save(){ try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-20))); } catch (e) {} }

  // an answer is text; https links become links (built from text nodes, never markup)
  function fill(el, text){
    el.textContent = '';
    text.split(/(https:\/\/[^\s)]+)/g).forEach(function(p, i){
      if (i % 2) { var url = p.replace(/[.,;:!?]+$/, ''), tail = p.slice(url.length), a = document.createElement('a');
        a.href = url; a.textContent = url.replace(/^https:\/\/(www\.)?/, ''); a.target = '_blank'; a.rel = 'noopener'; el.appendChild(a); if (tail) el.appendChild(document.createTextNode(tail)); }
      else if (p) el.appendChild(document.createTextNode(p));
    });
  }
  function bubble(who, text){ var d = document.createElement('div'); d.className = 'ask-msg ask-' + who; if (who === 'bot') fill(d, text); else d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function intro(on){ introEl.hidden = !on; box.classList.toggle('talking', !on); }
  history.forEach(function(m){ bubble(m.role === 'user' ? 'me' : 'bot', m.content); });
  intro(!history.length);

  function open(o){
    box.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); lb.textContent = o ? 'close' : 'ask my AI';
    if (o) { hey(false); setTimeout(function(){ q.focus(); log.scrollTop = log.scrollHeight; }, 60); } else if (box.contains(document.activeElement)) btn.focus();
  }
  btn.addEventListener('click', function(){ open(!box.classList.contains('open')); });
  box.querySelector('.ask-x').addEventListener('click', function(){ open(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('open')) open(false); });
  q.addEventListener('input', function(){ go.disabled = busy || !q.value.trim(); });

  // on localhost without the API: a canned reply, streamed word by word, to check the look
  function fake(msgs, onText){
    var t = 'This is a test answer on localhost. On the live site the AI answers from the cases, for example https://julieworks.com/cases/design-system/ and the CV.', i = 0;
    return new Promise(function(done){ setTimeout(function tick(){ i += 3; onText(t.slice(0, i)); if (i < t.length) setTimeout(tick, 30); else done(t); }, 1400); });
  }
  async function real(msgs, onText){
    var res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
    if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'Too many questions. Try again in a few minutes.' : 'bad');
    var reader = res.body.getReader(), dec = new TextDecoder(), text = '';
    for (;;) { var r = await reader.read(); if (r.done) break; text += dec.decode(r.value, { stream: true }); onText(text); }
    return text;
  }
  var answer = source || (API ? real : fake);

  var busy = false;
  async function ask(text){
    text = (text || '').trim().slice(0, MAX); if (!text || busy) return;
    busy = true; go.disabled = true; intro(false); q.value = '';
    bubble('me', text); history.push({ role: 'user', content: text });
    // while it thinks: a line with a light running over it, a new line every 1.8 s
    var out = bubble('bot', ''), w = 0; out.classList.add('ask-wait'); out.textContent = WAIT[0];
    var tick = setInterval(function(){ w = Math.min(w + 1, WAIT.length - 1); out.textContent = WAIT[w]; }, 1800);
    var show = function(t){ if (!t) return; clearInterval(tick); out.classList.remove('ask-wait'); fill(out, t); log.scrollTop = log.scrollHeight; };
    try {
      var a = await answer(history.slice(-19), show);
      if (!a || !a.trim()) throw new Error('bad');
      show(a); history.push({ role: 'assistant', content: a }); save();
    } catch (e) {
      clearInterval(tick); history.pop(); out.classList.remove('ask-wait');
      out.textContent = e && e.message && e.message.indexOf('Too many') === 0 ? e.message : 'I couldn’t answer just now. Try again, or write to Julie at ' + MAIL;
    }
    busy = false; go.disabled = !q.value.trim(); q.focus();
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); ask(q.value); });
  sugg.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) ask(b.textContent); });

  // the hint: once a visit, Julie's head pops up over the button and says the AI knows things.
  // Not while the case hint (toss.js) is on screen, not after the chat was opened, gone after 7 s; a tap on it opens the chat
  var heyEl = null, heyT = 0;
  function hey(on){
    if (!on) { if (heyEl) heyEl.classList.remove('on'); clearTimeout(heyT); return; }
    if (!heyEl) { heyEl = document.createElement('button'); heyEl.type = 'button'; heyEl.className = 'ask-hey'; heyEl.tabIndex = -1;
      heyEl.innerHTML = face + '<span>hey, my AI knows smth</span>'; document.body.appendChild(heyEl);
      heyEl.addEventListener('click', function(){ open(true); }); void heyEl.offsetWidth; }
    heyEl.classList.add('on'); heyT = setTimeout(function(){ hey(false); }, 7000);
  }
  var seen = false; try { seen = sessionStorage.getItem(HINT) === '1'; } catch (e) {}
  if (!seen && !history.length) (function wait(){
    setTimeout(function(){
      if (box.classList.contains('open') || history.length) return;
      if (document.querySelector('.toss-me.on') || document.hidden) return wait();
      try { sessionStorage.setItem(HINT, '1'); } catch (e) {}
      hey(true);
    }, 6000);
  })();
})();
