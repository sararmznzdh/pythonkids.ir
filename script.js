// Form validation (kept from the original; only runs if a form exists on the page)
var contactForm = document.querySelector('form');
if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
        var name = document.getElementById('name');
        var email = document.getElementById('email');
        if (!name || !email || !name.value || !email.value) {
            alert('لطفا تمامی فیلدها را پر کنید');
            event.preventDefault();
        }
    });
}

// Mobile menu
(function () {
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.firstElementChild.className = open ? 'fa fa-xmark' : 'fa fa-bars';
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
})();

// Highlight the nav link of the section currently in view (home page only)
(function () {
    var links = document.querySelectorAll('header nav a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting && map[en.target.id]) {
                links.forEach(function (a) { a.classList.remove('active'); });
                map[en.target.id].classList.add('active');
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
    });
})();

// Gentle reveal-on-scroll
(function () {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
        items.forEach(function (el) { el.classList.add('in'); });
        return;
    }
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) {
        el.style.transitionDelay = (i % 3) * 90 + 'ms';
        io.observe(el);
    });
})();

// Back-to-top button + scroll progress bar
(function () {
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'to-top'; btn.setAttribute('aria-label', 'بازگشت به بالای صفحه');
    btn.innerHTML = '<i class="fa fa-arrow-up"></i>';
    var bar = document.createElement('div'); bar.className = 'progress';
    document.body.appendChild(btn); document.body.appendChild(bar);
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    function onScroll() {
        var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
        btn.classList.toggle('show', h.scrollTop > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

// Live "typing" terminal in the hero
(function () {
    var el = document.getElementById('term');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var kw = /\b(for|in|import|if)\b/g, fn = /\b(print|range|forward|input)\b/g;
    function hl(t) {
        t = esc(t).replace(/("[^"]*")/g, '\u0001$1\u0002').replace(/\b(\d+)\b/g, '\u0003$1\u0002');
        t = t.replace(kw, '\u0004$1\u0002').replace(fn, '\u0005$1\u0002');
        return t.replace(/\u0001/g, '<span class="s">').replace(/\u0003/g, '<span class="s">')
                .replace(/\u0004/g, '<span class="k">').replace(/\u0005/g, '<span class="f">').replace(/\u0002/g, '</span>');
    }
    var script = [
        [{ c: 'print("Hello, PythonKids!")' }, { o: 'Hello, PythonKids!' }, { c: 'for i in range(3):' }, { c: '    print("level", i + 1)', p: '...' }, { o: 'level 1\nlevel 2\nlevel 3' }],
        [{ c: 'name = "Pyko"' }, { c: 'print("Hi", name, "🐍")' }, { o: 'Hi Pyko 🐍' }, { c: 'print(8 * 2)' }, { o: '16' }]
    ];
    var round = 0, done = '';
    function render(typing) { el.innerHTML = done + typing + '<span class="caret"></span>'; }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    async function run() {
        while (true) {
            done = '';
            for (var step of script[round % script.length]) {
                if (step.c !== undefined) {
                    var pr = '<span class="p">' + (step.p === '...' ? '...' : '&gt;&gt;&gt;') + '</span> ';
                    for (var i = 1; i <= step.c.length; i++) { render(pr + hl(step.c.slice(0, i))); await wait(45 + Math.random() * 50); }
                    done += pr + hl(step.c) + '\n'; render(''); await wait(350);
                } else { done += esc(step.o) + '\n'; render(''); await wait(550); }
            }
            await wait(2600); round++;
        }
    }
    el.removeAttribute('data-static'); el.innerHTML = ''; run();
})();

// 3D tilt on course cards (mouse only)
(function () {
    if (!window.matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll('.course').forEach(function (c) {
        c.addEventListener('mousemove', function (e) {
            var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
            c.style.transform = 'perspective(800px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg) translateY(-8px)';
        });
        c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
})();
