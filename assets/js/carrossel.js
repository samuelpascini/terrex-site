/* TERREX · carrossel do topo (só na página inicial)
   Desktop: os destaques trocam por opacidade, com setas laterais e abas.
   Celular: rolagem lateral nativa (deslizar com o dedo), com setas e abas embaixo.
   Troca automática a cada 7 s, que pausa com o mouse em cima, com o toque,
   quando o carrossel sai da tela e com "movimento reduzido" ativado. */
(function(){
  "use strict";
  const raiz = document.getElementById("topo"); if(!raiz) return;
  const trilho = raiz.querySelector(".slides");
  const slides = Array.from(raiz.querySelectorAll(".slide"));
  const abas = Array.from(raiz.querySelectorAll(".carrossel-aba"));
  const TEMPO = 7000;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)");
  let atual = 0, relogio = null, sobre = false, visivel = true, tocou = false, porCodigo = false, soltar = null;
  let inicio = performance.now(), gasto = 0;
  raiz.style.setProperty("--tempo", TEMPO + "ms");

  function redesenhar(el){ el.querySelectorAll(".anima").forEach(svg => { svg.classList.remove("visivel"); void svg.getBoundingClientRect(); requestAnimationFrame(() => svg.classList.add("visivel")); }); }
  // slide dos 75%: refaz o contador e as barras a cada vez que aparece
  function animarValor(el){
    el.querySelectorAll(".comparacao, .iso-colunas").forEach(x => { x.classList.remove("visivel"); void x.offsetWidth; requestAnimationFrame(() => x.classList.add("visivel")); });
    const n = el.querySelector("[data-conta]");
    if(n && !reduzido){
      const alvo = Number(n.dataset.conta), t0 = performance.now();
      const passo = t => { const k = Math.min(1, (t - t0) / 1600); n.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
  }
  function marcarAbas(i){
    abas.forEach((a, k) => { a.setAttribute("aria-selected", k === i); a.tabIndex = k === i ? 0 : -1; });
    const barra = abas[i].querySelector(".progresso"); barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = "";
  }
  function ativar(i){
    if(i === atual && slides[i].classList.contains("ativo")) return;
    slides[atual].classList.remove("ativo"); slides[atual].inert = true;
    slides[i].classList.add("ativo"); slides[i].inert = false;
    redesenhar(slides[i]);
    if(slides[i].querySelector("[data-conta]")) animarValor(slides[i]);
    atual = i;
  }
  function ir(i){
    i = (i + slides.length) % slides.length;
    ativar(i);
    if(celular.matches){
      porCodigo = true;
      trilho.scrollTo({left: i * trilho.clientWidth, behavior: reduzido ? "auto" : "smooth"});
      clearTimeout(ir.t); ir.t = setTimeout(() => { porCodigo = false; }, 800);
    }
    marcarAbas(i); gasto = 0; inicio = performance.now(); agendar();
  }
  const rodando = () => !reduzido && !sobre && visivel && !document.hidden;
  function agendar(){
    clearTimeout(relogio);
    raiz.classList.toggle("rodando", !reduzido);
    raiz.classList.toggle("parado", !rodando());
    if(rodando()) relogio = setTimeout(() => ir(atual + 1), Math.max(300, TEMPO - gasto));
  }
  const acumular = () => { gasto += performance.now() - inicio; };
  const marcar = () => { inicio = performance.now(); };

  abas.forEach((a, k) => a.addEventListener("click", () => { tocou = true; ir(k); }));
  abas.forEach((a, k) => a.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if(d){ e.preventDefault(); ir(k + d); abas[atual].focus(); }
  }));
  raiz.querySelectorAll(".carrossel-seta").forEach(b => b.addEventListener("click", () => { tocou = true; ir(atual + Number(b.dataset.dir)); }));

  // pausa: mouse e teclado (desktop) e toque (celular)
  const pausar = () => { if(rodando()) acumular(); sobre = true; agendar(); };
  const retomar = () => { sobre = false; marcar(); agendar(); };
  raiz.addEventListener("mouseenter", pausar); raiz.addEventListener("mouseleave", retomar);
  raiz.addEventListener("focusin", pausar); raiz.addEventListener("focusout", e => { if(!raiz.contains(e.relatedTarget)) retomar(); });
  raiz.addEventListener("touchstart", () => { tocou = true; raiz.classList.add("tocou"); clearTimeout(soltar); pausar(); }, {passive:true});
  raiz.addEventListener("touchend", () => { clearTimeout(soltar); soltar = setTimeout(retomar, 4000); }, {passive:true});
  document.addEventListener("visibilitychange", () => { if(document.hidden) acumular(); else marcar(); agendar(); });
  new IntersectionObserver(en => { const v = en[0].isIntersecting; if(!v && visivel) acumular(); if(v && !visivel) marcar(); visivel = v; agendar(); }, {threshold:.3}).observe(raiz);

  // celular: a rolagem lateral define o destaque ativo
  let fimRolagem = null;
  trilho.addEventListener("scroll", () => {
    if(!celular.matches || porCodigo) return;
    clearTimeout(fimRolagem);
    fimRolagem = setTimeout(() => {
      const i = Math.round(trilho.scrollLeft / trilho.clientWidth);
      if(i !== atual && slides[i]){ ativar(i); marcarAbas(i); gasto = 0; marcar(); agendar(); }
    }, 90);
  }, {passive:true});
  // desktop e tablet: deslizar com o dedo também troca
  let x0 = null;
  raiz.addEventListener("touchstart", e => { if(!celular.matches) x0 = e.touches[0].clientX; }, {passive:true});
  raiz.addEventListener("touchend", e => {
    if(celular.matches || x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; if(Math.abs(dx) > 50) ir(atual + (dx < 0 ? 1 : -1)); x0 = null;
  }, {passive:true});
  // ao trocar entre celular e desktop, alinha a rolagem ao destaque ativo
  const alinhar = () => { if(celular.matches) trilho.scrollLeft = atual * trilho.clientWidth; else trilho.scrollLeft = 0; };
  (celular.addEventListener ? celular.addEventListener("change", alinhar) : celular.addListener(alinhar));
  addEventListener("resize", () => { if(celular.matches) trilho.scrollLeft = atual * trilho.clientWidth; });

  // celular: um leve "empurrão" para mostrar que dá para deslizar
  if(celular.matches && !reduzido){
    setTimeout(() => {
      if(tocou || atual !== 0) return;
      // o encaixe (scroll-snap) é desligado só durante o empurrão, senão ele puxa de volta na hora
      porCodigo = true; trilho.style.scrollSnapType = "none";
      trilho.scrollTo({left: 72, behavior: "smooth"});
      setTimeout(() => { trilho.scrollTo({left: 0, behavior: "smooth"}); setTimeout(() => { trilho.style.scrollSnapType = ""; porCodigo = false; }, 650); }, 560);
    }, 1800);
  }
  ir(0);
})();
