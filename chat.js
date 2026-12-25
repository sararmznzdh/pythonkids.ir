// Chat bubble on top of the WhatsApp button: the visitor types a question here and it opens WhatsApp with the text ready to send.
(function () {
  var btn = document.querySelector('.wa-float');
  if (!btn) return;
  var base = btn.href.split('?')[0];
  var panel = document.createElement('div');
  panel.className = 'wa-chat'; panel.hidden = true;
  panel.innerHTML =
    '<div class="wa-chat-head"><div><b>PythonKids</b><small>معمولاً در همان روز پاسخ می‌دهیم</small></div><button type="button" class="wa-x" aria-label="بستن">×</button></div>' +
    '<div class="wa-chat-body"><div class="wa-msg">سلام! 👋 سؤالتان را اینجا بنویسید و بفرستید؛ در واتس‌اپ باز می‌شود و پیامتان مستقیم برای ما ارسال می‌شود.</div>' +
    '<div class="wa-quick"><button type="button">دورهٔ مناسب فرزندم کدام است؟</button><button type="button">هزینه و زمان کلاس‌ها؟</button><button type="button">می‌خواهم کلاس آشنایی بگذارم</button></div></div>' +
    '<form class="wa-chat-form"><textarea rows="2" placeholder="سؤال خود را بنویسید…" aria-label="متن پیام"></textarea><button type="submit" aria-label="ارسال در واتس‌اپ"><i class="fa-solid fa-paper-plane"></i></button></form>';
  document.body.appendChild(panel);
  var ta = panel.querySelector('textarea');
  function toggle(show) { panel.hidden = show === undefined ? !panel.hidden : !show; if (!panel.hidden) ta.focus(); }
  btn.addEventListener('click', function (e) { e.preventDefault(); toggle(); });
  panel.querySelector('.wa-x').addEventListener('click', function () { toggle(false); });
  panel.querySelectorAll('.wa-quick button').forEach(function (b) { b.addEventListener('click', function () { ta.value = b.textContent; ta.focus(); }); });
  panel.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = ta.value.trim(); if (!t) { ta.focus(); return; }
    window.open(base + '?text=' + encodeURIComponent('سلام، ' + t), '_blank', 'noopener');
    ta.value = ''; toggle(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();
