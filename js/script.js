/* ================================================================
   ZÊNITE MOTORS — SCRIPT.JS
   ----------------------------------------------------------------
   JavaScript puro (sem dependências). Organizado em módulos
   pequenos, cada um responsável por uma seção do site, todos
   inicializados a partir do bloco "INIT" no final do arquivo.

   Depende de js/data.js (deve ser carregado ANTES deste arquivo),
   que expõe: DEALERSHIP_CONFIG, VEHICLES, TESTIMONIALS,
   FINANCING_RATES, BRANDS.
   ================================================================ */

"use strict";

/* ----------------------------------------------------------------
   HELPERS GERAIS
---------------------------------------------------------------- */
const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const formatKm = (value) => `${value.toLocaleString("pt-BR")} km`;

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/* ----------------------------------------------------------------
   MÓDULO: CONFIGURAÇÃO DA LOJA (suporte a multi-concessionária)
   Preenche todos os pontos do template que dependem do objeto
   DEALERSHIP_CONFIG, para que o mesmo HTML sirva qualquer loja
   apenas trocando o conteúdo de js/data.js (ou buscando a config
   certa de uma API, futuramente, por slug).
---------------------------------------------------------------- */
function initDealershipInfo() {
  const cfg = DEALERSHIP_CONFIG;
  const waBase = `https://wa.me/${cfg.whatsapp}`;

  document.title = `${cfg.name} — Concessionária Premium Multimarcas`;

  const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const setHref = (id, value) => { const el = document.getElementById(id); if (el) el.setAttribute("href", value); };

  setText("infoEndereco", cfg.address);
  setText("footerEndereco", cfg.address);

  setText("infoTelefone", cfg.phoneDisplay);
  setHref("infoTelefone", `tel:+${cfg.phone.replace(/\D/g, "")}`);
  setText("footerTelefone", cfg.phoneDisplay);
  setHref("footerTelefone", `tel:+${cfg.phone.replace(/\D/g, "")}`);

  setText("infoEmail", cfg.email);
  setHref("infoEmail", `mailto:${cfg.email}`);
  setText("footerEmail", cfg.email);
  setHref("footerEmail", `mailto:${cfg.email}`);

  setHref("whatsappFloat", `${waBase}?text=${encodeURIComponent(`Olá! Vim pelo site da ${cfg.name} e gostaria de mais informações.`)}`);

  // Horário de atendimento (renderizado em dois lugares: contato e footer)
  ["hoursList", "hoursListFooter"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = cfg.hours.map((h) => `<li><span>${h.day}</span><span>${h.time}</span></li>`).join("");
  });

  const year = document.getElementById("anoAtual");
  if (year) year.textContent = new Date().getFullYear();
}

/* ----------------------------------------------------------------
   MÓDULO: TEMA (claro / escuro)
---------------------------------------------------------------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const STORAGE_KEY = "zenite-theme";

  // localStorage pode estar bloqueado (modo privado, políticas do navegador):
  // nunca deixe isso derrubar o restante da inicialização.
  const readTheme = () => { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } };
  const saveTheme = (value) => { try { localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* ignora */ } };

  const saved = readTheme();
  if (saved) {
    root.setAttribute("data-theme", saved);
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.setAttribute("data-theme", "light");
  }

  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    saveTheme(next);
  });
}

/* ----------------------------------------------------------------
   MÓDULO: MENU MOBILE
---------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");

  const closeMenu = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Fecha o menu ao clicar em qualquer link (comportamento esperado em mobile)
  qsa("a", menu).forEach((link) => link.addEventListener("click", closeMenu));

  window.addEventListener("resize", () => { if (window.innerWidth > 860) closeMenu(); });
}

/* ----------------------------------------------------------------
   MÓDULO: CTA DO HEADER/HERO -> pré-seleciona o motivo de contato
---------------------------------------------------------------- */
function initContactShortcuts() {
  const interesseSelect = document.getElementById("contInteresse");
  if (!interesseSelect) return;

  qsa("[data-testdrive-link]").forEach((link) =>
    link.addEventListener("click", () => { interesseSelect.value = "testdrive"; })
  );
  qsa("[data-orcamento-link]").forEach((link) =>
    link.addEventListener("click", () => { interesseSelect.value = "orcamento"; })
  );
}

/* ----------------------------------------------------------------
   MÓDULO: ESTOQUE (renderização + filtros + modal de detalhes)
---------------------------------------------------------------- */
const StockModule = (() => {
  const grid = document.getElementById("vehicleGrid");
  const emptyState = document.getElementById("emptyState");
  const filterCount = document.getElementById("filterCount");
  const marcaSelect = document.getElementById("filtroMarca");
  const precoSelect = document.getElementById("filtroPreco");
  const buscaInput = document.getElementById("filtroBusca");
  const filterForm = document.getElementById("filterForm");

  function populateBrandFilter() {
    BRANDS.forEach((brand) => {
      const opt = document.createElement("option");
      opt.value = brand;
      opt.textContent = brand;
      marcaSelect.appendChild(opt);
    });
  }

  function vehicleCardTemplate(v) {
    return `
      <article class="vehicle-card" data-id="${v.id}">
        <div class="vehicle-media">
          <span class="vehicle-badge">${v.badge}</span>
          <img src="${v.imagem || "assets/images/car-placeholder.svg"}" alt="${v.marca} ${v.modelo}" loading="lazy" />
        </div>
        <div class="vehicle-body">
          <span class="vehicle-brand">${v.marca}</span>
          <h3 class="vehicle-name">${v.modelo}</h3>
          <div class="vehicle-meta">
            <span>${v.ano}</span>
            <span>${formatKm(v.km)}</span>
            <span>${v.cambio.split(" ")[0]}</span>
          </div>
          <div class="vehicle-price">${formatBRL(v.preco)}<small>à vista</small></div>
          <button class="btn btn-ghost" type="button" data-detail-btn data-id="${v.id}">Ver Detalhes</button>
        </div>
      </article>`;
  }

  function render(list) {
    grid.innerHTML = list.map(vehicleCardTemplate).join("");
    emptyState.hidden = list.length > 0;
    filterCount.textContent = `${list.length} veículo${list.length === 1 ? "" : "s"} encontrado${list.length === 1 ? "" : "s"}`;

    qsa("[data-detail-btn]", grid).forEach((btn) =>
      btn.addEventListener("click", () => ModalModule.open(btn.dataset.id))
    );
  }

  function applyFilters() {
    const marca = marcaSelect.value;
    const busca = buscaInput.value.trim().toLowerCase();
    const precoRange = precoSelect.value ? precoSelect.value.split("-").map(Number) : null;

    const filtered = VEHICLES.filter((v) => {
      const matchMarca = !marca || v.marca === marca;
      const matchBusca = !busca || v.modelo.toLowerCase().includes(busca) || v.versao.toLowerCase().includes(busca);
      const matchPreco = !precoRange || (v.preco >= precoRange[0] && v.preco <= precoRange[1]);
      return matchMarca && matchBusca && matchPreco;
    });

    render(filtered);
  }

  function init() {
    populateBrandFilter();
    render(VEHICLES);

    marcaSelect.addEventListener("change", applyFilters);
    precoSelect.addEventListener("change", applyFilters);
    buscaInput.addEventListener("input", applyFilters);
    filterForm.addEventListener("reset", () => setTimeout(applyFilters, 0));
  }

  return { init };
})();

/* ----------------------------------------------------------------
   MÓDULO: MODAL DE DETALHES DO VEÍCULO
---------------------------------------------------------------- */
const ModalModule = (() => {
  const backdrop = document.getElementById("vehicleModal");
  const closeBtn = document.getElementById("modalClose");

  const specLabels = { potencia: "Potência", torque: "Torque", consumo: "Consumo médio", aceleracao: "0 a 100 km/h" };

  function fillSpecs(specs) {
    const list = document.getElementById("modalSpecs");
    list.innerHTML = Object.entries(specs)
      .map(([k, v]) => `<div><span class="spec-k">${specLabels[k] || k}</span><span class="spec-v">${v}</span></div>`)
      .join("");
  }

  function open(id) {
    const v = VEHICLES.find((item) => item.id === id);
    if (!v) return;

    document.getElementById("modalImg").src = v.imagem || "assets/images/car-placeholder.svg";
    document.getElementById("modalImg").alt = `${v.marca} ${v.modelo}`;
    document.getElementById("modalBadge").textContent = v.badge;
    document.getElementById("modalTitle").textContent = `${v.marca} ${v.modelo}`;
    document.getElementById("modalVersion").textContent = `${v.versao} • ${v.ano} • ${formatKm(v.km)} • ${v.cor}`;
    document.getElementById("modalDesc").textContent = v.descricao;
    document.getElementById("modalPrice").textContent = formatBRL(v.preco);
    fillSpecs(v.specs);

    const waText = encodeURIComponent(`Olá! Tenho interesse no ${v.marca} ${v.modelo} (${v.ano}) anunciado no site, valor ${formatBRL(v.preco)}. Podem me passar mais detalhes?`);
    document.getElementById("modalWhatsapp").href = `https://wa.me/${DEALERSHIP_CONFIG.whatsapp}?text=${waText}`;

    const simularBtn = document.getElementById("modalSimular");
    simularBtn.onclick = () => {
      close();
      document.getElementById("simValor").value = v.preco;
      document.getElementById("simEntrada").value = Math.round(v.preco * FINANCING_RATES.entradaMinimaPercentual);
      SimulatorModule.recalculate();
      document.getElementById("financiamento").scrollIntoView({ behavior: "smooth" });
    };

    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  }

  function close() {
    backdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { backdrop.hidden = true; }, 350);
  }

  function init() {
    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !backdrop.hidden) close(); });
  }

  return { init, open, close };
})();

/* ----------------------------------------------------------------
   MÓDULO: VEÍCULO EM DESTAQUE
---------------------------------------------------------------- */
function initFeaturedVehicle() {
  const v = VEHICLES.find((item) => item.destaque) || VEHICLES[0];
  if (!v) return;

  const specLabels = { potencia: "Potência", torque: "Torque", consumo: "Consumo médio", aceleracao: "0 a 100 km/h" };

  const featuredImg = document.getElementById("featuredImg");
  featuredImg.src = v.imagem || "assets/images/car-placeholder.svg";
  featuredImg.alt = `${v.marca} ${v.modelo}`;
  document.getElementById("featuredBadge").textContent = v.badge;
  document.getElementById("featuredTitle").textContent = `${v.marca} ${v.modelo}`;
  document.getElementById("featuredDesc").textContent = v.descricao;
  document.getElementById("featuredPrice").textContent = formatBRL(v.preco);

  document.getElementById("featuredSpecs").innerHTML = Object.entries(v.specs)
    .map(([k, val]) => `<div><span class="spec-k">${specLabels[k] || k}</span><span class="spec-v">${val}</span></div>`)
    .join("");

  const waText = encodeURIComponent(`Olá! Vi o ${v.marca} ${v.modelo} em destaque no site e quero saber mais.`);
  document.getElementById("featuredWhatsapp").href = `https://wa.me/${DEALERSHIP_CONFIG.whatsapp}?text=${waText}`;
}

/* ----------------------------------------------------------------
   MÓDULO: SIMULADOR DE FINANCIAMENTO
   Fórmula de amortização (Tabela Price):
   PMT = PV * i / (1 - (1 + i)^-n)
---------------------------------------------------------------- */
const SimulatorModule = (() => {
  const valorInput = document.getElementById("simValor");
  const entradaInput = document.getElementById("simEntrada");
  const prazoSelect = document.getElementById("simPrazo");
  const form = document.getElementById("simForm");
  const entradaHint = document.getElementById("entradaHint");

  function recalculate() {
    const valor = Math.max(Number(valorInput.value) || 0, 0);
    let entrada = Math.max(Number(entradaInput.value) || 0, 0);
    const prazo = Number(prazoSelect.value);
    const i = FINANCING_RATES.taxaMensal;

    const entradaMinima = valor * FINANCING_RATES.entradaMinimaPercentual;
    if (entrada > valor) entrada = valor;
    entradaHint.textContent = `Entrada mínima recomendada: ${formatBRL(entradaMinima)} (${FINANCING_RATES.entradaMinimaPercentual * 100}%)`;

    const financiado = Math.max(valor - entrada, 0);
    const parcela = financiado > 0 ? (financiado * i) / (1 - Math.pow(1 + i, -prazo)) : 0;
    const total = parcela * prazo + entrada;

    document.getElementById("simParcela").textContent = formatBRL(parcela);
    document.getElementById("simFinanciado").textContent = formatBRL(financiado);
    document.getElementById("simTotal").textContent = formatBRL(total);
    document.getElementById("simTaxa").textContent = `${(i * 100).toFixed(2)}% a.m.`;
  }

  function init() {
    [valorInput, entradaInput, prazoSelect].forEach((el) => el.addEventListener("input", recalculate));
    form.addEventListener("submit", (e) => { e.preventDefault(); recalculate(); });
    recalculate();
  }

  return { init, recalculate };
})();

/* ----------------------------------------------------------------
   MÓDULO: DEPOIMENTOS (carrossel)
---------------------------------------------------------------- */
const TestimonialModule = (() => {
  const track = document.getElementById("testimonialTrack");
  const dotsWrap = document.getElementById("testimonialDots");
  const prevBtn = document.getElementById("testimonialPrev");
  const nextBtn = document.getElementById("testimonialNext");
  const viewport = qs(".carousel-viewport");

  let index = 0;
  let timer = null;

  function starString(nota) {
    return "★".repeat(nota) + "☆".repeat(5 - nota);
  }

  function render() {
    track.innerHTML = TESTIMONIALS.map(
      (t) => `
      <div class="testimonial-slide">
        <div class="testimonial-card">
          <div class="stars" aria-label="${t.nota} de 5 estrelas">${starString(t.nota)}</div>
          <p class="testimonial-text">"${t.texto}"</p>
          <p class="testimonial-name">${t.nome}</p>
          <p class="testimonial-city">${t.cidade}</p>
        </div>
      </div>`
    ).join("");

    dotsWrap.innerHTML = TESTIMONIALS.map((_, i) => `<button aria-label="Ir para depoimento ${i + 1}"></button>`).join("");
    update();
  }

  function update() {
    track.style.transform = `translateX(-${index * 100}%)`;
    qsa("button", dotsWrap).forEach((dot, i) => dot.classList.toggle("active", i === index));
  }

  function go(newIndex) {
    index = (newIndex + TESTIMONIALS.length) % TESTIMONIALS.length;
    update();
  }

  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(() => go(index + 1), 6000);
  }
  function stopAutoplay() { if (timer) clearInterval(timer); }

  function init() {
    render();
    prevBtn.addEventListener("click", () => { go(index - 1); startAutoplay(); });
    nextBtn.addEventListener("click", () => { go(index + 1); startAutoplay(); });
    qsa("button", dotsWrap).forEach((dot, i) => dot.addEventListener("click", () => { go(i); startAutoplay(); }));

    viewport.addEventListener("mouseenter", stopAutoplay);
    viewport.addEventListener("mouseleave", startAutoplay);

    startAutoplay();
  }

  return { init };
})();

/* ----------------------------------------------------------------
   MÓDULO: FORMULÁRIO DE CONTATO
---------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      feedback.textContent = "Verifique os campos destacados antes de enviar.";
      feedback.className = "form-feedback error";
      form.reportValidity();
      return;
    }

    /* TODO BACKEND: enviar via fetch('/api/contato', { method: 'POST', body: ... })
       Por ora, simulamos o envio para manter o protótipo funcional sem servidor. */
    const nome = document.getElementById("contNome").value.trim();
    feedback.textContent = `Obrigado, ${nome.split(" ")[0]}! Recebemos sua mensagem e retornaremos em breve.`;
    feedback.className = "form-feedback success";
    form.reset();
  });
}

/* ----------------------------------------------------------------
   MÓDULO: VOLTAR AO TOPO
---------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 600);
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ----------------------------------------------------------------
   MÓDULO: REVEAL ON SCROLL (IntersectionObserver)
---------------------------------------------------------------- */
function initRevealOnScroll() {
  // Se o GSAP está ativo (js/motion.js), ele assume os reveals — evita animação dupla.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.gsap && window.ScrollTrigger && !reduceMotion) return;

  const items = qsa(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------
   INIT — ponto único de inicialização
---------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initDealershipInfo();
  initThemeToggle();
  initMobileNav();
  initContactShortcuts();

  StockModule.init();
  ModalModule.init();
  initFeaturedVehicle();
  SimulatorModule.init();
  TestimonialModule.init();
  initContactForm();

  initBackToTop();
  initRevealOnScroll();
});
