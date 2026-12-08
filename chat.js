// ask AI: a small AI chat in the bottom right corner (styles in chat.css).
// The answers come from the function in chat-api/ (on Vercel), which holds the API key and the texts the bot knows.
// If API is empty, the chat stays hidden on the live site, and on localhost it answers with a canned test reply.
// A page can set window.askSource = function(messages, onText){ return Promise<text> } to answer some other way (the preview artifact does).
// Generative answers: the text comes with UI built from what it mentions. Key phrases marked [[phrase|question]] are tappable words that ask the question. A case link becomes a case card, the email brings
// the contact buttons, the cv brings the cv buttons, and a last line "NEXT: question | question" becomes the next questions to tap
(function(){
  var API = 'https://portfolio-chat-api-hazel.vercel.app/api/chat'; // the Vercel project chat-api
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var source = window.askSource;
  if (!API && !local && !source) return;
  var KEY = 'askjulie', HINT = 'askhint', MAX = 400;
  var MAIL = 'yuliyasuxui@gmail.com', TG = 'https://t.me/deinade', WA = 'https://wa.me/995599002336', LI = 'https://www.linkedin.com/in/yuliya-s-uxui';
  var DOC = 'https://docs.google.com/document/d/1XQBUlzGaVJoLqaDPMNDi5YRLbVcBTO3PGSygXFEmrWY/edit?usp=sharing';
  var CHIPS = ['what does julie design?', 'how does she use AI in her work?', 'tell me about the design system', 'is she open to new roles?', 'what is tiho?', 'how do I reach her?'];
  var WAIT = ['reading her cases…', 'checking the cv…', 'putting it into words…'];
  var HELLO = 'hey, I’m julie’s AI. ask me literally anything about her work';
  var svg = function(d, fill){ return '<svg viewBox="0 0 24 24" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') + ' aria-hidden="true">' + d + '</svg>'; };
  var I = {
    spark: svg('<path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5-4.6.5-7 2.9-7.5 7.5-.5-4.6-2.9-7-7.5-7.5 4.6-.5 7-2.9 7.5-7.5z"/><path d="M19 15.5c.2 1.8 1.1 2.7 2.9 2.9-1.8.2-2.7 1.1-2.9 2.9-.2-1.8-1.1-2.7-2.9-2.9 1.8-.2 2.7-1.1 2.9-2.9z"/>', 1),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    up: svg('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>'),
    go: svg('<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'),
    mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
    li: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 8v.01M11.5 16v-5.5M11.5 13a2.5 2.5 0 0 1 5 0v3"/>'),
    tg: svg('<path d="M21 4 3 11l6 2.2M21 4l-3 16-6.5-5.3M21 4 9 13.2v5.3l2.5-3.8"/>'),
    wa: svg('<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path d="M9.3 8.6c0 3.4 2.7 6.1 6.1 6.1l.9-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/>'),
    doc: svg('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>'),
    down: svg('<path d="M12 4v11M6.5 9.5 12 15l5.5-5.5M5 20h14"/>'),
    mic: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    stop: svg('<rect x="7" y="7" width="10" height="10" rx="2.5"/>', 1)
  };
  // voice: the browser's own speech recognition (Chrome, Safari, Edge). Where there is none, there is no microphone button
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var PH = SR ? 'go on, say or type' : 'go on, type anything';
  // everything sits next to this script: the portrait, the case pictures, the pdf, the case pages
  var me = document.currentScript && document.currentScript.src, base = window.askBase || (me ? me.replace(/chat\.js(\?.*)?$/, '') : '');
  // the chat's own portrait: Julie's head from the photo in the black suit (img/me_ai.jpg, cut from img/me_event.jpg)
  var ava = window.askAva || (base ? base + 'img/me_ai.jpg' : '');
  var face = ava ? '<img alt="" src="' + ava + '">' : '';
  // the cases the answers can point at (titles and lines as on the home rail)
  var CASES = {
    'calculation-results': ['calculation results', 'experts couldn’t explain their own totals', 'B2B, shipped', 'img/og/calculation-results.jpg'],
    'photos-and-ai': ['photos and AI', 'each photo is tied to a car part, and AI makes the first guess', 'B2B, shipped', 'img/og/photos-and-ai.jpg'],
    'claim-setup': ['claim setup', 'one long sheet of inputs became eight short steps', 'B2B, shipped', 'img/og/claim-setup.jpg'],
    'design-system': ['design system', 'from a small UI kit to a system in code', '2024 to 2026', 'img/og/design-system.jpg'],
    'tiho': ['tiho', 'one bold guess, tested, half wrong', 'web prototype, in testing, 2026', 'img/og/tiho.jpg'],
    'study-groups': ['study groups', 'the tool that replaced one Excel file', 'edtech platform, shipped, 2023 to 2024', 'img/og/study-groups.jpg']
  };
  var CASE_RE = /julieworks\.com\/cases\/([a-z-]+)/;
  // ways to reach Julie herself: only the names, never the username or the number
  var ways = function(cls){
    return '<a class="' + cls + '" href="mailto:' + MAIL + '" data-askmail>' + I.mail + '<span>email</span></a>'
      + '<a class="' + cls + '" href="' + TG + '" target="_blank" rel="noopener">' + I.tg + '<span>telegram</span></a>'
      + '<a class="' + cls + '" href="' + WA + '" target="_blank" rel="noopener">' + I.wa + '<span>whatsapp</span></a>';
  };

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ask-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ask');
  // the pill: Julie's head with a little sparkle on it and "ask AI"; while the chat is open the head turns into a cross
  btn.innerHTML = '<span class="ask-ic"><i class="is">' + (face ? face + '<b>' + I.spark + '</b>' : I.spark) + '</i><i class="ix">' + I.x + '</i></span><span class="ask-lb">ask AI</span>';
  var box = document.createElement('div'); // not a section: pages style their sections
  box.className = 'ask'; box.id = 'ask'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ask AI about julie');
  box.innerHTML = '<div class="ask-head"><span class="ask-ava">' + (face || I.spark) + '</span><div><h2>ask AI</h2></div>'
    + '<button class="ask-x" type="button" aria-label="Close the chat">' + I.x + '</button></div>'
    + '<div class="ask-log" aria-live="polite"></div>'
    + '<form autocomplete="off"><label for="askq" class="ask-sr">Your question</label>'
    + '<input id="askq" maxlength="' + MAX + '" placeholder="' + PH + '">'
    + (SR ? '<button class="ask-mic" type="button" aria-label="Speak your question" aria-pressed="false"><span class="i-mic">' + I.mic + '</span><span class="i-stop">' + I.stop + '</span></button>' : '')
    + '<button class="ask-go" type="submit" aria-label="Send" disabled>' + I.up + '</button></form>'
    + '<div class="ask-foot"><span class="ask-note" role="status">AI can be wrong</span><span class="ask-mini">' + ways('ask-m') + '</span></div>';
  document.body.appendChild(box); document.body.appendChild(btn);

  // on home, on wide screens, the pill lines up with the right edge of "sidequests" (the page column has a max width, the window may be wider)
  var sq = document.querySelector('[data-sq]'), wide = matchMedia('(min-width:761px)'), root = document.documentElement;
  function place(){
    var on = !!sq && wide.matches; root.classList.toggle('ask-al', on); if (!on) return;
    root.style.setProperty('--ask-right', Math.max(8, Math.round(root.clientWidth - sq.getBoundingClientRect().right)) + 'px');
  }
  if (sq) { place(); addEventListener('resize', place); addEventListener('scroll', place, { passive: true }); if (document.fonts) document.fonts.ready.then(place); }

  var log = box.querySelector('.ask-log'), form = box.querySelector('form'), q = box.querySelector('input'), go = box.querySelector('.ask-go'), lb = btn.querySelector('.ask-lb');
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

  // an answer is text plus a last line "NEXT: a | b". While it streams, a half-written "NEXT" is hidden too
  function split(t){
    var i = t.search(/\s*\bNEXT\s*:/);
    if (i < 0) return { text: t.replace(/\s*\bN(E(X(T)?)?)?$/, ''), next: [] };
    return { text: t.slice(0, i), next: t.slice(i).replace(/^\s*NEXT\s*:/, '').split('|').map(function(s){ return s.trim().replace(/^["“]|["”]$/g, ''); }).filter(function(s){ return s && s.length < 90; }).slice(0, 3) };
  }
  // the text: https links and email addresses become links (built from text nodes, never markup); a case link reads as the case name and stays in this tab
  // [[phrase|question]] marks words the reader can tap: the phrase stays in the sentence, a tap asks the question.
  // While it streams, a half-written mark shows as plain words
  function fill(el, text){
    el.textContent = '';
    text = text.replace(/\[\[([^\]|]*)(\|[^\]]*)?\]?$/, '$1');
    text.split(/(\[\[[^\]]+\]\]|https:\/\/[^\s)\]]+|[\w.+-]+@[\w-]+\.[\w.]+\w)/g).forEach(function(p, i){
      if (i % 2 && p.indexOf('[[') === 0) { var parts = p.slice(2, -2).split('|'), w = parts[0].trim(), qq = (parts[1] || '').trim() || ('tell me more about ' + w);
        var t = document.createElement('button'); t.type = 'button'; t.className = 'ask-q'; t.textContent = w; t.setAttribute('data-q', qq); t.title = qq; el.appendChild(t); return; }
      // an email address is a link too: a tap copies it (the same handler as the email buttons)
      if (i % 2 && p.indexOf('@') > -1 && p.indexOf('https://') !== 0) { var m0 = document.createElement('a'); m0.href = 'mailto:' + p; m0.setAttribute('data-askmail', ''); m0.textContent = p; el.appendChild(m0); return; }
      if (i % 2) { var url = p.replace(/[.,;:!?]+$/, ''), tail = p.slice(url.length), a = document.createElement('a'), m = url.match(CASE_RE);
        a.href = url;
        if (m && CASES[m[1]]) { a.textContent = CASES[m[1]][0]; }
        else if (/julieworks\.com\/about/.test(url)) a.textContent = 'about';
        else { a.textContent = url.replace(/^https:\/\/(www\.)?/, ''); a.target = '_blank'; a.rel = 'noopener'; }
        el.appendChild(a); if (tail) el.appendChild(document.createTextNode(tail)); }
      else if (p) el.appendChild(document.createTextNode(p));
    });
  }
  function el(tag, cls, html){ var d = document.createElement(tag); if (cls) d.className = cls; if (html) d.innerHTML = html; return d; }
  // the UI an answer brings: case cards, contact buttons, cv buttons
  function gen(text){
    var g = el('div', 'ask-gen'), seen = {}, cards = el('div', 'ask-cards');
    (text.match(/julieworks\.com\/cases\/[a-z-]+/g) || []).forEach(function(u){
      var k = u.match(CASE_RE)[1], c = CASES[k]; if (!c || seen[k]) return; seen[k] = 1;
      var a = el('a', 'ask-card'); a.href = base + 'cases/' + k + '/';
      a.innerHTML = '<span class="ask-pic' + (c[3] ? '' : ' ds') + '">' + (c[3] ? '<img alt="" loading="lazy" src="' + base + c[3] + '">' : '<i></i><i></i><i></i>') + '</span><b></b><small></small><em></em>';
      a.querySelector('b').textContent = c[0]; a.querySelector('small').textContent = c[1]; a.querySelector('em').textContent = c[2];
      cards.appendChild(a);
    });
    if (cards.children.length) { if (cards.children.length === 1) cards.classList.add('one'); g.appendChild(cards); }
    var row = el('div', 'ask-acts');
    if (text.indexOf(MAIL) > -1 || /linkedin\.com/.test(text)) row.innerHTML += ways('ask-way') + '<a class="ask-way" href="' + LI + '" target="_blank" rel="noopener">' + I.li + '<span>linkedin</span></a>';
    if (/\b(cv|resume|résumé)\b/i.test(text)) row.innerHTML += '<a class="ask-way" href="' + base + 'resume.pdf" download="Yuliya-Semtsova-CV.pdf">' + I.down + '<span>cv pdf</span></a><a class="ask-way" href="' + DOC + '" target="_blank" rel="noopener">' + I.doc + '<span>cv doc</span></a>';
    if (row.children.length) g.appendChild(row);
    return g.children.length ? g : null;
  }
  // the next questions to tap: the ones the answer suggests, else the starters not asked yet
  function chips(list){
    var old = log.querySelector('.ask-next'); if (old) old.remove();
    if (!list.length) { var asked = history.filter(function(m){ return m.role === 'user'; }).map(function(m){ return m.content.toLowerCase(); });
      list = CHIPS.filter(function(t){ return asked.indexOf(t) < 0; }).slice(0, history.length ? 2 : 4); }
    if (!list.length) return;
    var d = el('div', 'ask-next');
    list.forEach(function(t, i){ var b = el('button', '', I.spark + '<span></span>'); b.type = 'button'; b.querySelector('span').textContent = t; b.style.animationDelay = (i * 60) + 'ms'; d.appendChild(b); });
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function bubble(who, text){ var d = el('div', 'ask-msg ask-' + who); if (who === 'bot') fill(d, text); else d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function talking(){ box.classList.toggle('talking', !!history.length); }

  // the hello is always the first message; then the conversation of this tab
  bubble('bot', HELLO).classList.add('ask-hello');
  history.forEach(function(m){ if (m.role === 'user') bubble('me', m.content); else { bubble('bot', m.content); var g = gen(m.content); if (g) log.appendChild(g); } });
  var lastNext = (history.length && history[history.length - 1].next) || [];
  chips(lastNext); talking();

  function open(o){
    box.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); lb.textContent = o ? 'close' : 'ask AI';
    if (o) { hey(false); setTimeout(function(){ q.focus(); log.scrollTop = log.scrollHeight; }, 60); } else { hush(true); if (box.contains(document.activeElement)) btn.focus(); }
  }
  btn.addEventListener('click', function(){ open(!box.classList.contains('open')); });
  box.querySelector('.ask-x').addEventListener('click', function(){ open(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('open')) open(false); });
  q.addEventListener('input', function(){ go.disabled = busy || !q.value.trim(); });

  // voice, as in tiho ("say or type"): the microphone turns into stop, the words land in the line as they are heard,
  // and after the stop (or a pause) the text stays there to fix and send. Nothing is sent by itself
  var mic = box.querySelector('.ask-mic'), note = box.querySelector('.ask-note'), rec = null, noteT = 0;
  var NOTE = 'AI can be wrong', coarse = matchMedia('(pointer:coarse)');
  // a short line under the input: it stays for 5 s, then "AI can be wrong" is back
  function say(t){ clearTimeout(noteT); note.textContent = t; noteT = setTimeout(function(){ noteT = 0; note.textContent = NOTE; }, 5000); }
  function heard(on){
    var lb = on ? 'Stop listening' : 'Speak your question';
    form.classList.toggle('rec', on); mic.setAttribute('aria-pressed', on ? 'true' : 'false'); mic.setAttribute('aria-label', lb); mic.title = lb.toLowerCase();
    q.placeholder = on ? 'listening…' : PH;
    // while it listens the line under the input says so, even after the first words have replaced the placeholder
    if (on) { clearTimeout(noteT); noteT = 0; note.textContent = 'listening, tap stop when you’re done'; } else if (!noteT) note.textContent = NOTE;
  }
  // stop listening; with drop the words still on their way are thrown out (the question was sent, or the chat closed)
  function hush(drop){ if (!rec) return; rec.mine = true; try { if (drop) { rec.onresult = null; rec.abort(); } else rec.stop(); } catch (e) {} }
  if (mic) { mic.title = 'speak your question'; mic.addEventListener('click', function(){
    if (rec) return hush();
    var r, was = q.value.trim(), got = false, bad = false;
    try { r = new SR(); } catch (e) { return say('voice input didn’t start'); }
    r.lang = navigator.language || 'en-US'; r.interimResults = true; r.continuous = false;
    r.onresult = function(e){
      var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      if (t.trim()) got = true;
      q.value = ((was ? was + ' ' : '') + t.trim()).slice(0, MAX); go.disabled = busy || !q.value.trim();
    };
    r.onerror = function(e){
      var c = e && e.error; bad = true;
      if (c === 'not-allowed' || c === 'service-not-allowed') say('the microphone is blocked in the browser');
      else if (c === 'audio-capture') say('no microphone found');
      else if (c === 'network') say('voice input needs a connection');
      else if (c === 'no-speech') say('didn’t catch that, try again');
      else bad = false;
    };
    r.onend = function(){
      if (rec === r) rec = null;
      // it ended by itself with no words and no error to show: say so instead of going quiet
      if (!got && !bad && !r.mine) say('didn’t catch that, try again');
      heard(false);
      // on a phone the keyboard stays down: the words are in the line, the next tap is "send"
      if (box.classList.contains('open') && !coarse.matches) q.focus();
    };
    try { r.start(); } catch (e) { return say('voice input didn’t start'); }
    rec = r; heard(true); if (coarse.matches) q.blur(); if (window.stat) stat('ask AI: voice');
  }); }

  // on localhost without the API: a canned reply, streamed word by word, to check the look
  function fake(msgs, onText){
    var t = 'This is a test answer on localhost. On the live site the AI answers from [[the cases|which case should I read first?]], for example https://julieworks.com/cases/design-system/ and https://julieworks.com/cases/tiho/, and the cv. Or write to Julie at ' + MAIL + '.\nNEXT: how was the design system moved into code? | what did tiho teach her?', i = 0;
    return new Promise(function(done){ setTimeout(function tick(){ i += 3; onText(t.slice(0, i)); if (i < t.length) setTimeout(tick, 30); else done(t); }, 1400); });
  }
  async function real(msgs, onText){
    var res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
    if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'Too many questions. Try again in a few minutes.' : 'bad');
    var reader = res.body.getReader(), dec = new TextDecoder(), text = '';
    for (;;) { var r = await reader.read(); if (r.done) break; text += dec.decode(r.value, { stream: true }); onText(text); }
    return text;
  }
  var answer = source || (local && !window.askReal ? fake : real);

  var busy = false;
  async function ask(text){
    text = (text || '').trim().slice(0, MAX); if (!text || busy) return;
    hush(true); busy = true; go.disabled = true; q.value = '';
    if (window.stat) stat('ask AI: question');
    var old = log.querySelector('.ask-next'); if (old) old.remove();
    bubble('me', text); history.push({ role: 'user', content: text }); talking();
    // while it thinks: a line with a light running over it, a new line every 1.8 s
    var out = bubble('bot', ''), w = 0; out.classList.add('ask-wait'); out.textContent = WAIT[0];
    var tick = setInterval(function(){ w = Math.min(w + 1, WAIT.length - 1); out.textContent = WAIT[w]; }, 1800);
    var show = function(t){ var s = split(t || ''); if (!s.text.trim()) return; clearInterval(tick); out.classList.remove('ask-wait'); fill(out, s.text); log.scrollTop = log.scrollHeight; };
    try {
      var msgs = history.slice(-19).map(function(m){ return { role: m.role, content: m.content }; });
      var a = await answer(msgs, show), s = split(a || '');
      if (!s.text.trim()) throw new Error('bad');
      s.text = s.text.trim(); show(s.text);
      history.push({ role: 'assistant', content: s.text, next: s.next }); save();
      var g = gen(s.text); if (g) { log.appendChild(g); }
      chips(s.next);
      // the answer with its cards may be taller than the chat: keep its first line in view
      log.scrollTop = Math.min(log.scrollHeight, Math.max(0, out.offsetTop - 60));
    } catch (e) {
      clearInterval(tick); history.pop(); talking(); out.classList.remove('ask-wait');
      out.textContent = e && e.message && e.message.indexOf('Too many') === 0 ? e.message : 'I couldn’t answer just now. Try again, or write to Julie at ' + MAIL;
      chips([]);
    }
    busy = false; go.disabled = !q.value.trim(); q.focus();
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); ask(q.value); });
  log.addEventListener('click', function(e){
    var t = e.target.closest('.ask-q'); if (t) return ask(t.getAttribute('data-q'));
    var b = e.target.closest('.ask-next button'); if (b) ask(b.textContent);
  });

  // the hint: once a visit, Julie's head pops up over the button and says the AI knows things.
  // Not while the case hint (toss.js) is on screen, not after the chat was opened, gone after 7 s; a tap on it opens the chat
  var heyEl = null, heyT = 0;
  function hey(on){
    if (!on) { if (heyEl) heyEl.classList.remove('on'); clearTimeout(heyT); return; }
    if (!heyEl) { heyEl = document.createElement('button'); heyEl.type = 'button'; heyEl.className = 'ask-hey'; heyEl.tabIndex = -1;
      heyEl.innerHTML = '<span>hey, my AI knows smth</span>'; document.body.appendChild(heyEl);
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
