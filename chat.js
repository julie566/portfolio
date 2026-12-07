// ask about julie: a small AI chat in the bottom right corner (styles in chat.css).
// The answers come from the function in chat-api/ (on Vercel), which holds the API key and the texts the bot knows.
// If API is empty, the chat stays hidden on the live site, and on localhost it answers with a canned test reply
(function(){
  var API = 'https://portfolio-chat-api-hazel.vercel.app/api/chat'; // the Vercel project chat-api
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!API && !local) return;
  var KEY = 'askjulie', MAX = 400;
  var CHIPS = ['what does julie design?', 'how does she use AI in her work?', 'tell me about the design system', 'is she open to new roles?'];
  var SPARK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5-4.6.5-7 2.9-7.5 7.5-.5-4.6-2.9-7-7.5-7.5 4.6-.5 7-2.9 7.5-7.5z"/><path d="M19 15.5c.2 1.8 1.1 2.7 2.9 2.9-1.8.2-2.7 1.1-2.9 2.9-.2-1.8-1.1-2.7-2.9-2.9 1.8-.2 2.7-1.1 2.9-2.9z"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ask-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ask');
  btn.innerHTML = SPARK + '<span>ask about me</span>';
  var box = document.createElement('div'); // not a section: pages style their sections
  box.className = 'ask'; box.id = 'ask'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ask about julie');
  box.innerHTML = '<div class="ask-head"><div><h2>ask about julie</h2><p>An AI answers from my portfolio and CV. It can be wrong; my email is the safe bet</p></div>'
    + '<button class="ask-x" type="button" aria-label="Close the chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
    + '<div class="ask-log" aria-live="polite"><p class="ask-hi">hi! ask me about my work, my cases or how I work.</p><div class="ask-chips"></div></div>'
    + '<form autocomplete="off"><label for="askq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Your question</label>'
    + '<input id="askq" maxlength="' + MAX + '" placeholder="ask anything about my work"><button type="submit">ask</button></form>';
  document.body.appendChild(box); document.body.appendChild(btn);

  var log = box.querySelector('.ask-log'), hi = box.querySelector('.ask-hi'), chips = box.querySelector('.ask-chips');
  var form = box.querySelector('form'), q = box.querySelector('input'), go = form.querySelector('button');
  CHIPS.forEach(function(t){ var b = document.createElement('button'); b.type = 'button'; b.textContent = t; chips.appendChild(b); });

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
  function intro(on){ hi.hidden = !on; chips.hidden = !on; }
  history.forEach(function(m){ bubble(m.role === 'user' ? 'me' : 'bot', m.content); });
  intro(!history.length);

  function open(o){
    box.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) { setTimeout(function(){ q.focus(); log.scrollTop = log.scrollHeight; }, 60); } else if (box.contains(document.activeElement)) btn.focus();
  }
  btn.addEventListener('click', function(){ open(!box.classList.contains('open')); });
  box.querySelector('.ask-x').addEventListener('click', function(){ open(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('open')) open(false); });

  // on localhost without the API: a canned reply, streamed word by word, to check the look
  function fake(onText){
    var t = 'This is a test answer on localhost. On the live site the AI answers from the cases, for example https://julieworks.com/cases/design-system/ and the CV.', i = 0;
    return new Promise(function(done){ (function tick(){ i += 3; onText(t.slice(0, i)); if (i < t.length) setTimeout(tick, 30); else done(t); })(); });
  }
  async function real(onText){
    var res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-19) }) });
    if (!res.ok || !res.body) throw new Error(res.status === 429 ? 'Too many questions. Try again in a few minutes.' : 'bad');
    var reader = res.body.getReader(), dec = new TextDecoder(), text = '';
    for (;;) { var r = await reader.read(); if (r.done) break; text += dec.decode(r.value, { stream: true }); onText(text); }
    return text;
  }

  var busy = false;
  async function ask(text){
    text = (text || '').trim().slice(0, MAX); if (!text || busy) return;
    busy = true; go.disabled = true; intro(false); q.value = '';
    bubble('me', text); history.push({ role: 'user', content: text });
    var out = bubble('bot', 'thinking…'); out.classList.add('ask-wait');
    var show = function(t){ out.classList.remove('ask-wait'); fill(out, t); log.scrollTop = log.scrollHeight; };
    try {
      var answer = await (API ? real(show) : fake(show));
      if (!answer.trim()) throw new Error('bad');
      history.push({ role: 'assistant', content: answer }); save();
    } catch (e) {
      history.pop(); out.classList.remove('ask-wait');
      out.textContent = e && e.message && e.message !== 'bad' && e.message.indexOf('Too many') === 0 ? e.message : 'I couldn’t answer just now. Try again, or write to Julie at yuliyasuxui@gmail.com';
    }
    busy = false; go.disabled = false; q.focus();
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); ask(q.value); });
  chips.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) ask(b.textContent); });
})();
