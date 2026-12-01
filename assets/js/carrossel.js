/* TERREX · carrossel do topo (só na página inicial) */
(function(){
  "use strict";
  const raiz = document.getElementById("topo"); if(!raiz) return;
  const slides = Array.from(raiz.querySelectorAll(".slide"));
  const abas = Array.from(raiz.querySelectorAll(".carrossel-aba"));
  const pausa = raiz.querySelector(".carrossel-pausa");
  const TEMPO = 7000;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let atual = 0, relogio = null, pausadoUsuario = reduzido, sobre = false, visivel = true;
  raiz.style.setProperty("--tempo", TEMPO + "ms");

  function redesenhar(el){ el.querySelectorAll(".anima").forEach(svg => { svg.classList.remove("visivel"); void svg.getBoundingClientRect(); requestAnimationFrame(() => svg.classList.add("visivel")); }); }
  function ir(i, manual){
    i = (i + slides.length) % slides.length;
    if(i !== atual){
      slides[atual].classList.remove("ativo"); slides[atual].inert = true;
      slides[i].classList.add("ativo"); slides[i].inert = false;
      redesenhar(slides[i]);
      atual = i;
    }
    abas.forEach((a, k) => { a.setAttribute("aria-selected", k === i); a.tabIndex = k === i ? 0 : -1; });
    // reinicia a barra de progresso da aba ativa
    const barra = abas[i].querySelector(".progresso"); barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = "";
    agendar();
  }
  function rodando(){ return !pausadoUsuario && !sobre && visivel && !document.hidden; }
  function agendar(){
    clearTimeout(relogio);
    raiz.classList.toggle("rodando", !pausadoUsuario);
    raiz.classList.toggle("parado", !rodando());
    if(rodando()) relogio = setTimeout(() => ir(atual + 1), restante());
  }
  // tempo restante, para retomar a barra de onde parou
  let inicio = performance.now(), gasto = 0;
  function restante(){ return Math.max(300, TEMPO - gasto); }
  const marcar = () => { inicio = performance.now(); };
  const acumular = () => { gasto += performance.now() - inicio; };
  const _ir = ir; ir = function(i, m){ gasto = 0; marcar(); _ir(i, m); };

  abas.forEach((a, k) => a.addEventListener("click", () => ir(k, true)));
  abas.forEach((a, k) => a.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if(d){ e.preventDefault(); ir(k + d, true); abas[atual].focus(); }
  }));
  raiz.querySelectorAll(".carrossel-seta").forEach(b => b.addEventListener("click", () => ir(atual + Number(b.dataset.dir), true)));
  if(pausa) pausa.addEventListener("click", () => {
    pausadoUsuario = !pausadoUsuario;
    pausa.setAttribute("aria-pressed", pausadoUsuario);
    pausa.setAttribute("aria-label", pausadoUsuario ? "Retomar a troca automática" : "Pausar a troca automática");
    if(!pausadoUsuario){ gasto = 0; marcar(); const barra = abas[atual].querySelector(".progresso"); barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = ""; }
    agendar();
  });
  const pausar = () => { if(rodando()){ acumular(); } sobre = true; agendar(); };
  const retomar = () => { sobre = false; marcar(); agendar(); };
  raiz.addEventListener("mouseenter", pausar); raiz.addEventListener("mouseleave", retomar);
  raiz.addEventListener("focusin", pausar); raiz.addEventListener("focusout", e => { if(!raiz.contains(e.relatedTarget)) retomar(); });
  document.addEventListener("visibilitychange", () => { if(document.hidden) acumular(); else marcar(); agendar(); });
  new IntersectionObserver(en => { const v = en[0].isIntersecting; if(!v && visivel) acumular(); if(v && !visivel) marcar(); visivel = v; agendar(); }, {threshold:.3}).observe(raiz);
  // deslizar no celular
  let x0 = null;
  raiz.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, {passive:true});
  raiz.addEventListener("touchend", e => { if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if(Math.abs(dx) > 50) ir(atual + (dx < 0 ? 1 : -1), true); x0 = null; }, {passive:true});
  if(reduzido && pausa){ pausa.setAttribute("aria-pressed", "true"); pausa.setAttribute("aria-label", "Retomar a troca automática"); }
  ir(0);
})();
