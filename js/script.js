/* The Oldest View — comportamento da página (sem dependências) */
(function () {
  "use strict";

  var raiz = document.documentElement;
  raiz.classList.add("com-js");

  var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ponteiroFino = window.matchMedia("(pointer: fine)");

  /* ---------- 1. lanterna que segue o cursor ---------- */

  (function lanterna() {
    if (!ponteiroFino.matches || reduzir.matches) return;

    var pendente = false;
    var x = 0, y = 0;

    document.body.classList.add("com-luz");

    document.addEventListener("pointermove", function (e) {
      x = e.clientX;
      y = e.clientY;
      if (pendente) return;
      pendente = true;
      requestAnimationFrame(function () {
        document.body.style.setProperty("--mx", x + "px");
        document.body.style.setProperty("--my", y + "px");
        pendente = false;
      });
    }, { passive: true });
  })();

  /* ---------- 2. revelação progressiva ---------- */

  (function revelar() {
    var alvos = document.querySelectorAll(".revelar");
    if (!alvos.length) return;

    if (reduzir.matches || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(alvos, function (el) { el.classList.add("visivel"); });
      return;
    }

    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    Array.prototype.forEach.call(alvos, function (el) { observador.observe(el); });
  })();

  /* ---------- 3. o gigante roda com o scroll ---------- */

  (function gigante() {
    var el = document.getElementById("gigante");
    if (!el) return;

    if (reduzir.matches) {
      // sem movimento: retirar a animação SMIL das bandeiras
      Array.prototype.forEach.call(el.querySelectorAll("animate"), function (a) {
        a.parentNode.removeChild(a);
      });
      return;
    }

    var pedido = false;

    function atualizar() {
      var rot = (window.scrollY * 0.06) % 360;
      el.style.setProperty("--rot", rot.toFixed(1));
      pedido = false;
    }

    window.addEventListener("scroll", function () {
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(atualizar);
    }, { passive: true });

    atualizar();
  })();

  /* ---------- 4. relógio REC ---------- */

  (function relogio() {
    var saida = document.getElementById("relogio");
    if (!saida) return;

    var inicio = Date.now();

    function dois(n) { return n < 10 ? "0" + n : String(n); }

    setInterval(function () {
      var s = Math.floor((Date.now() - inicio) / 1000);
      saida.textContent = dois(Math.floor(s / 3600) % 24) + ":" +
                          dois(Math.floor(s / 60) % 60) + ":" +
                          dois(s % 60);
    }, 1000);
  })();

  /* ---------- 5. ambiente sonoro (desligado por omissão) ---------- */

  (function ambiente() {
    var botao = document.getElementById("som");
    if (!botao) return;

    var ctx = null;
    var ganho = null;
    var ligado = false;

    function construir() {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;

      ctx = new Ctor();
      ganho = ctx.createGain();
      ganho.gain.value = 0;
      ganho.connect(ctx.destination);

      // zumbido grave: duas sinusoides ligeiramente desafinadas
      [42, 63.5].forEach(function (freq) {
        var osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(ganho);
        osc.start();
      });

      // "ar" do mall vazio: ruído branco filtrado
      var duracao = 4;
      var buffer = ctx.createBuffer(1, ctx.sampleRate * duracao, ctx.sampleRate);
      var dados = buffer.getChannelData(0);
      for (var i = 0; i < dados.length; i++) {
        dados[i] = (Math.random() * 2 - 1) * 0.35;
      }

      var ruido = ctx.createBufferSource();
      ruido.buffer = buffer;
      ruido.loop = true;

      var filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 420;
      filtro.Q.value = 0.7;

      var ganhoRuido = ctx.createGain();
      ganhoRuido.gain.value = 0.18;

      ruido.connect(filtro);
      filtro.connect(ganhoRuido);
      ganhoRuido.connect(ganho);
      ruido.start();

      return ctx;
    }

    botao.addEventListener("click", function () {
      if (!ctx) {
        if (!construir()) {
          botao.disabled = true;
          botao.title = "O teu browser não suporta Web Audio";
          return;
        }
      }

      if (ctx.state === "suspended") ctx.resume();

      ligado = !ligado;
      var agora = ctx.currentTime;
      ganho.gain.cancelScheduledValues(agora);
      ganho.gain.setValueAtTime(ganho.gain.value, agora);
      ganho.gain.linearRampToValueAtTime(ligado ? 0.06 : 0, agora + 1.2);

      botao.setAttribute("aria-pressed", String(ligado));
      botao.lastChild.textContent = ligado ? " Ambiente (ligado) " : " Ambiente ";
    });
  })();

  /* ---------- 6. link ativo no menu ---------- */

  (function menuAtivo() {
    if (!("IntersectionObserver" in window)) return;

    var ligacoes = document.querySelectorAll(".menu a");
    var seccoes = [];

    Array.prototype.forEach.call(ligacoes, function (a) {
      var alvo = document.querySelector(a.getAttribute("href"));
      if (alvo) seccoes.push({ link: a, alvo: alvo });
    });

    if (!seccoes.length) return;

    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var par = seccoes.filter(function (s) { return s.alvo === e.target; })[0];
        if (!par) return;
        if (e.isIntersecting) {
          Array.prototype.forEach.call(ligacoes, function (a) { a.style.color = ""; });
          par.link.style.color = "var(--texto)";
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    seccoes.forEach(function (s) { obs.observe(s.alvo); });
  })();
})();
