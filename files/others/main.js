(function () {
    'use strict';

    // ===== CONFIGURAÇÃO: substitua pelos contatos reais =====
    var CONFIG = {
        whatsapp: '5516992613128',          // DDI + DDD + número, só dígitos
        email: 'gabrielongaresi@hotmail.com'
    };

    document.documentElement.classList.add('js');

    var waBase = 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, '');
    var waDefault = waBase + '?text=' + encodeURIComponent('Olá, Dr. Gabriel! Gostaria de agendar uma conversa.');

    document.querySelectorAll('[data-wa]').forEach(function (a) {
        a.href = waDefault;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    });
    document.querySelectorAll('[data-mail]').forEach(function (a) {
        a.href = 'mailto:' + CONFIG.email;
        if (a.id === 'contact-email') a.textContent = CONFIG.email;
    });

    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    // Navbar on scroll
    var nav = document.getElementById('nav');
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');
    var setMenu = function (open) {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

    // Practice-area links prefill the form subject
    var areaSelect = document.getElementById('area');
    document.querySelectorAll('[data-area]').forEach(function (a) {
        a.addEventListener('click', function () { areaSelect.value = a.getAttribute('data-area'); });
    });

    // Reveal on scroll
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach(function (el) { io.observe(el); });
    } else {
        items.forEach(function (el) { el.classList.add('is-visible'); });
    }

    // Form: validation + handoff (no data is sent to or stored by this site)
    var form = document.getElementById('contact-form');
    var status = document.getElementById('form-status');
    var lastSubmit = 0;

    function setError(id, msg) {
        var input = document.getElementById(id);
        var err = document.getElementById(id + '-error');
        err.textContent = msg || '';
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (msg) input.setAttribute('aria-describedby', id + '-error');
        return !msg;
    }

    // Strip control chars and trim; values are only placed in URL-encoded strings, never in the DOM as HTML
    function clean(v, max) { return String(v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max); }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var channel = (e.submitter && e.submitter.getAttribute('data-channel')) || 'wa';
        var name = clean(form.elements.namedItem('name').value, 80);
        var message = clean(form.elements.namedItem('message').value, 1000);
        var area = clean(areaSelect.value, 40);

        var ok = setError('name', name.length < 2 ? 'Informe seu nome.' : '');
        ok = setError('message', message.length < 10 ? 'Conte um pouco mais (mín. 10 caracteres).' : '') && ok;
        ok = setError('consent', document.getElementById('consent').checked ? '' : 'É necessário concordar para continuar.') && ok;
        if (!ok) { status.textContent = 'Revise os campos destacados.'; form.querySelector('[aria-invalid="true"]').focus(); return; }

        var now = Date.now();
        if (now - lastSubmit < 3000) return;
        lastSubmit = now;

        var text = 'Olá, Dr. Gabriel! Meu nome é ' + name + '.' + (area ? '\nAssunto: ' + area : '') + '\n\n' + message;
        var url = channel === 'mail'
            ? 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Contato pelo site' + (area ? ' - ' + area : '')) + '&body=' + encodeURIComponent(text)
            : waBase + '?text=' + encodeURIComponent(text);

        if (channel === 'mail') { window.location.href = url; }
        else { var w = window.open(url, '_blank', 'noopener,noreferrer'); if (!w) window.location.href = url; }

        status.textContent = channel === 'mail' ? 'Abrindo seu aplicativo de e-mail…' : 'Abrindo o WhatsApp com sua mensagem…';
    });
})();
