document.addEventListener('DOMContentLoaded', function () {
    var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Cabeçalho: sombra ao rolar + botão de voltar ao topo ---------- */
    var header = document.querySelector('.site-header');
    var botaoTopo = document.getElementById('back-to-top');
    var aguardando = false;

    function aoRolar() {
        var y = window.scrollY || document.documentElement.scrollTop;
        header.classList.toggle('scrolled', y > 10);
        botaoTopo.classList.toggle('show', y > 400);
        aguardando = false;
    }
    window.addEventListener('scroll', function () {
        if (!aguardando) {
            aguardando = true;
            requestAnimationFrame(aoRolar);
        }
    }, { passive: true });
    aoRolar();

    botaoTopo.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduzirMovimento ? 'auto' : 'smooth' });
    });

    /* ---------- Menu mobile ---------- */
    var botaoMenu = document.getElementById('menu-toggle');
    var nav = document.getElementById('nav');

    function fecharMenu() {
        header.classList.remove('aberto');
        botaoMenu.setAttribute('aria-expanded', 'false');
        botaoMenu.setAttribute('aria-label', 'Abrir menu');
    }
    botaoMenu.addEventListener('click', function () {
        var aberto = header.classList.toggle('aberto');
        botaoMenu.setAttribute('aria-expanded', String(aberto));
        botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) fecharMenu();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') fecharMenu();
    });

    /* ---------- Link ativo no menu conforme a seção visível ---------- */
    var links = document.querySelectorAll('.nav-link');
    var secoes = ['services', 'contact'].map(function (id) { return document.getElementById(id); });

    if ('IntersectionObserver' in window) {
        var observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (!entrada.isIntersecting) return;
                links.forEach(function (link) {
                    link.classList.toggle('ativo', link.getAttribute('href') === '#' + entrada.target.id);
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        secoes.forEach(function (s) { if (s) observador.observe(s); });
    }

    /* ---------- Bolhas que dá para estourar ---------- */
    var camada = document.getElementById('bolhas');
    var hero = document.querySelector('.hero');

    function criarBolha() {
        var tamanho = Math.round(14 + Math.random() * 34);
        var subida = hero.offsetHeight + 140;
        var bolha = document.createElement('span');
        bolha.className = 'bolha';
        bolha.style.cssText =
            '--s:' + tamanho + 'px;' +
            'left:' + (Math.random() * 96).toFixed(1) + '%;' +
            '--dur:' + (10 + Math.random() * 9).toFixed(1) + 's;' +
            '--delay:' + (-Math.random() * 14).toFixed(1) + 's;' +
            '--sway:' + Math.round(Math.random() * 60 - 30) + 'px;' +
            '--rise:' + subida + 'px;';
        bolha.appendChild(document.createElement('i'));
        bolha.addEventListener('click', function () { estourar(bolha, tamanho); });
        camada.appendChild(bolha);
    }

    function estourar(bolha, tamanho) {
        if (bolha.classList.contains('pop')) return;

        var caixa = bolha.getBoundingClientRect();
        var base = camada.getBoundingClientRect();
        var anel = document.createElement('span');
        anel.className = 'anel';
        anel.style.cssText =
            'width:' + tamanho + 'px;height:' + tamanho + 'px;' +
            'left:' + (caixa.left - base.left) + 'px;top:' + (caixa.top - base.top) + 'px;';
        camada.appendChild(anel);

        bolha.classList.add('pop');
        setTimeout(function () { anel.remove(); }, 500);
        setTimeout(function () {
            bolha.remove();
            criarBolha();
        }, 700);
    }

    if (camada && hero && !reduzirMovimento) {
        var quantidade = window.innerWidth < 700 ? 8 : 14;
        for (var i = 0; i < quantidade; i++) criarBolha();
    } else {
        var dica = document.querySelector('.hero-hint');
        if (dica) dica.remove();
    }

    /* ---------- Aberto agora / fechado ---------- */
    var status = document.getElementById('status');
    var statusTexto = document.getElementById('status-texto');

    function atualizarStatus() {
        var partes = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Sao_Paulo',
            weekday: 'short',
            hour: 'numeric',
            minute: 'numeric',
            hour12: false
        }).formatToParts(new Date());

        var dia = '', hora = 0, minuto = 0;
        partes.forEach(function (p) {
            if (p.type === 'weekday') dia = p.value;
            if (p.type === 'hour') hora = parseInt(p.value, 10) % 24;
            if (p.type === 'minute') minuto = parseInt(p.value, 10);
        });

        var diaUtil = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(dia) !== -1;
        var minutos = hora * 60 + minuto;
        var abertura = 8 * 60, fechamento = 18 * 60;

        if (diaUtil && minutos >= abertura && minutos < fechamento) {
            status.dataset.estado = 'aberto';
            statusTexto.textContent = 'Aberto agora, fechamos às 18h';
        } else if (diaUtil && minutos < abertura) {
            status.dataset.estado = 'fechado';
            statusTexto.textContent = 'Fechado agora, abrimos hoje às 8h';
        } else if (['Mon', 'Tue', 'Wed', 'Thu'].indexOf(dia) !== -1) {
            status.dataset.estado = 'fechado';
            statusTexto.textContent = 'Fechado agora, abrimos amanhã às 8h';
        } else {
            status.dataset.estado = 'fechado';
            statusTexto.textContent = 'Fechado agora, abrimos segunda às 8h';
        }
    }
    if (status && window.Intl && Intl.DateTimeFormat.prototype.formatToParts) {
        atualizarStatus();
        setInterval(atualizarStatus, 60000);
    }

    /* ---------- Orçamento: a mensagem do WhatsApp muda conforme as escolhas ---------- */
    var opcoes = Array.prototype.slice.call(document.querySelectorAll('.chip input'));
    var botaoZap = document.getElementById('zap');

    function atualizarMensagem() {
        var escolhidos = opcoes.filter(function (o) { return o.checked; }).map(function (o) { return o.value; });
        var msg = 'Olá! Vim pelo site da Aquasec e gostaria de um orçamento';
        if (escolhidos.length) msg += ' para: ' + escolhidos.join(', ');
        msg += '.';
        botaoZap.href = 'https://wa.me/5511987747040?text=' + encodeURIComponent(msg);
    }
    opcoes.forEach(function (o) { o.addEventListener('change', atualizarMensagem); });

    /* ---------- Ano do rodapé ---------- */
    var ano = document.getElementById('ano');
    if (ano) ano.textContent = new Date().getFullYear();
});
