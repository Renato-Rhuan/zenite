/* ================================================================
   ZÊNITE MOTORS — MOTION.JS
   ----------------------------------------------------------------
   Animações com GSAP + ScrollTrigger (arquivos em js/vendor/).
   Carregado DEPOIS de script.js. Se o GSAP não carregar, ou se a
   pessoa prefere "movimento reduzido", nada aqui roda e o site
   continua 100% funcional (a jornada vira uma lista estática).

   Conteúdo:
     1. initHero()      — entrada do hero + parallax na rolagem
     2. initReveals()   — entrada dos elementos .reveal (em lote)
     3. initSlides()    — [data-slide]: imagem "chega" rolando
     4. initJourney()   — seção FIXA (pin): a rolagem trava e as
                          4 etapas entram uma a uma; depois segue
     5. initAnchors()   — scroll suave nos links internos (#id)
     6. initRefreshGuards() — recalcula posições (fontes, imagens)
   ================================================================ */

"use strict";

(function () {
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /** Libera os elementos escondidos pelo CSS enquanto o GSAP não assumia. */
  const release = () => root.classList.remove("motion-pending");

  // Falha graciosa: sem GSAP, o site funciona normalmente.
  if (!window.gsap || !window.ScrollTrigger) {
    release();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const formatNumber = (value, decimals) =>
    value.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  /* ----------------------------------------------------------------
     1. HERO
     Entrada (uma vez): imagem assenta, título sobe linha a linha,
     textos e números entram em sequência.
     Rolagem (scrub): imagem desce mais devagar (parallax) e o
     conteúdo sobe e desaparece.
  ---------------------------------------------------------------- */
  function initHero() {
    const hero = $(".hero");
    if (!hero) return;

    const bg = $(".hero-bg", hero);
    const bgImg = $(".hero-bg img", hero);
    const content = $(".hero-content", hero);
    const lines = $$(".hero-title .line-inner", hero);
    const [eyebrow, ...rest] = $$("[data-hero]", hero);
    const cue = $("[data-hero-fade]", hero);
    const counters = $$("[data-count]", hero);

    // Estado inicial (igual ao que o CSS "motion-pending" já mostrava)
    gsap.set([eyebrow, ...rest], { autoAlpha: 0, y: 26 });
    gsap.set(lines, { yPercent: 110 });
    gsap.set(bgImg, { scale: 1.18 });
    if (cue) gsap.set(cue, { autoAlpha: 0 });
    counters.forEach((el) => {
      el.textContent = (el.dataset.prefix || "") + formatNumber(0, +(el.dataset.decimals || 0)) + (el.dataset.suffix || "");
    });
    release();

    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro
      .to(bgImg, { scale: 1, duration: 2.6, ease: "power2.out" }, 0)
      .to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.1)
      .to(lines, { yPercent: 0, duration: 1.1, stagger: 0.14 }, 0.3)
      .to(rest, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.85);

    counters.forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const decimals = +(el.dataset.decimals || 0);
      const state = { v: 0 };
      intro.to(
        state,
        {
          v: end,
          duration: 1.8,
          ease: "power2.out",
          onUpdate() {
            el.textContent = (el.dataset.prefix || "") + formatNumber(state.v, decimals) + (el.dataset.suffix || "");
          },
        },
        1.2
      );
    });
    if (cue) intro.to(cue, { autoAlpha: 1, duration: 0.8 }, 1.8);

    // Rolagem: parallax da imagem + saída suave do conteúdo
    gsap.to(bg, {
      yPercent: 9,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(content, {
      y: -70,
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "center top", scrub: true },
    });
  }

  /* ----------------------------------------------------------------
     2. REVEALS EM LOTE
     Substitui o IntersectionObserver de script.js quando o GSAP está
     ativo. Elementos que entram juntos aparecem em cascata.
  ---------------------------------------------------------------- */
  function initReveals() {
    const items = $$(".reveal");
    if (!items.length) return;

    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, overwrite: true }),
    });
  }

  /* ----------------------------------------------------------------
     3. SLIDES POR ROLAGEM ([data-slide])
     A imagem "chega" da esquerda enquanto a seção sobe na tela.
  ---------------------------------------------------------------- */
  function initSlides() {
    $$("[data-slide]").forEach((el) => {
      gsap.fromTo(
        el,
        { xPercent: -16, autoAlpha: 0.25 },
        {
          xPercent: 0,
          autoAlpha: 1,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top 92%", end: "top 38%", scrub: true },
        }
      );
    });
  }

  /* ----------------------------------------------------------------
     4. JORNADA DE COMPRA — seção fixa (pin)
     A seção trava na tela. Cada "unidade" de tempo da timeline
     equivale a uma etapa: texto antigo sai, imagem nova entra
     com um wipe, texto novo sobe, fatos entram em cascata.
     Quando a timeline termina, o pin solta e a página continua.
  ---------------------------------------------------------------- */
  function initJourney() {
    const section = $(".journey");
    if (!section) return;

    const steps = $$(".journey-step", section);
    const N = steps.length;
    if (N < 2) return;

    const copies = steps.map((step) => $(".step-copy", step));
    const figures = steps.map((step) => $(".step-visual", step));
    const imgs = figures.map((figure) => $("img", figure));
    const pulse = $(".journey-telemetry path", section);
    const railButtons = $$(".journey-rail button", section);

    // Ativa o layout "fixo" ANTES de medir qualquer coisa
    section.classList.add("is-pinned");

    // Estado inicial: só a etapa 1 visível
    gsap.set(copies.slice(1), { autoAlpha: 0, y: 40 });
    gsap.set(figures.slice(1), { clipPath: "inset(0% 0% 0% 100%)" });
    gsap.set(imgs, { scale: 1.12 });
    gsap.set(pulse, { strokeDashoffset: 1 });

    // Barra de etapas
    let active = -1;
    const setActive = (index) => {
      if (index === active) return;
      active = index;
      railButtons.forEach((btn, i) => {
        btn.classList.toggle("is-active", i === index);
        btn.classList.toggle("is-done", i < index);
        if (i === index) btn.setAttribute("aria-current", "step");
        else btn.removeAttribute("aria-current");
      });
    };
    setActive(0);

    // Entrada da etapa 1 quando a seção se aproxima (antes de travar)
    const entryTrigger = { trigger: section, start: "top 70%", once: true };
    gsap.from(Array.from(copies[0].children), {
      y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.09, ease: "power3.out", scrollTrigger: entryTrigger,
    });
    gsap.from(figures[0], {
      clipPath: "inset(0% 100% 0% 0%)", duration: 1.1, ease: "power3.inOut", scrollTrigger: entryTrigger,
    });

    // Timeline principal: 1 unidade = 1 etapa. Pulsos da linha ficam em 1, 2 e 3.
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * N * 0.8),
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
      onUpdate() {
        setActive(Math.min(N - 1, Math.floor(this.time() + 0.001)));
      },
    });

    // Imagem da etapa 1 "assenta" no começo
    tl.to(imgs[0], { scale: 1, duration: 0.9 }, 0);

    for (let i = 1; i < N; i++) {
      tl.to(copies[i - 1], { autoAlpha: 0, y: -30, duration: 0.3, ease: "power2.in" }, i - 0.3)
        .to(figures[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" }, i - 0.3)
        .fromTo(imgs[i], { scale: 1.12 }, { scale: 1, duration: 1.2 }, i - 0.3)
        .to(copies[i], { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, i + 0.05)
        .from($$(".step-facts li", steps[i]), { autoAlpha: 0, x: -16, stagger: 0.06, duration: 0.25, ease: "power2.out" }, i + 0.15);
    }

    // Linha de telemetria desenhada ao longo de toda a seção
    tl.to(pulse, { strokeDashoffset: 0, duration: N }, 0);

    // Clique na barra de etapas = rolar até aquela etapa
    const onRailClick = (event) => {
      const index = Number(event.currentTarget.dataset.goto);
      const st = tl.scrollTrigger;
      if (!st) return;
      const y = st.start + ((index + 0.45) / N) * (st.end - st.start);
      window.scrollTo({ top: y, behavior: "smooth" });
    };
    railButtons.forEach((btn) => btn.addEventListener("click", onRailClick));

    // Limpeza quando o matchMedia reverte (ex.: usuário ativa "movimento reduzido")
    return () => {
      railButtons.forEach((btn) => btn.removeEventListener("click", onRailClick));
      section.classList.remove("is-pinned");
    };
  }

  /* ----------------------------------------------------------------
     5. ÂNCORAS — scroll suave via JS
     (CSS scroll-behavior: smooth atrapalha o ScrollTrigger)
  ---------------------------------------------------------------- */
  function initAnchors() {
    document.addEventListener("click", (event) => {
      if (!root.classList.contains("gsap-on")) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (hash.length < 2) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: "smooth" });
      history.pushState(null, "", hash);
    });
  }

  /* ----------------------------------------------------------------
     6. RECÁLCULO DE POSIÇÕES
     Fontes, imagens e filtros do catálogo mudam a altura da página;
     o ScrollTrigger precisa medir de novo.
  ---------------------------------------------------------------- */
  function initRefreshGuards() {
    window.addEventListener("load", () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

    if (!("ResizeObserver" in window)) return;
    let lastHeight = document.body.offsetHeight;
    let timer;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const height = document.body.offsetHeight;
        if (Math.abs(height - lastHeight) > 4) {
          lastHeight = height;
          ScrollTrigger.refresh();
        }
      }, 250);
    }).observe(document.body);
  }

  /* ----------------------------------------------------------------
     BOOT
  ---------------------------------------------------------------- */
  function boot() {
    try {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        root.classList.add("gsap-on");
        initHero();
        initReveals();
        initSlides();
        const cleanupJourney = initJourney();
        return () => {
          if (cleanupJourney) cleanupJourney();
          root.classList.remove("gsap-on");
        };
      });

      // Movimento reduzido: sem animações; só libera o conteúdo.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        release();
      });

      initAnchors();
      initRefreshGuards();
    } catch (error) {
      // Qualquer falha: mostra tudo normalmente em vez de deixar conteúdo escondido.
      console.error("[motion.js]", error);
      release();
      root.classList.remove("gsap-on");
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
