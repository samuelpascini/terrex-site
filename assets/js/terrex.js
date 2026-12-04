/* TERREX · script principal (todas as páginas): contato, menu, animações, vídeo, formulários e concierge */
/* ==========================================================================
   CONFIG · os três dados que faltam para o site ir ao ar
   ========================================================================== */
const CONFIG = {
  whatsapp: "",   // DDI + DDD + número, só dígitos. Ex.: "5511912345678"
  email: "",      // Ex.: "contato@dominio-da-marca.com.br"
  // Vídeo: arquivo em assets/video/. Para usar o YouTube (não listado) ou o Vimeo,
  // basta colar aqui o link do vídeo.
  videoSrc: "assets/video/terrex-video.mp4"
};

(function(){
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const menosMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limitar = v => Math.max(0, Math.min(1, v));

  /* ---------- Contato ---------- */
  const linkWhatsApp = t => CONFIG.whatsapp ? "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(t) : null;
  $$("[data-whatsapp]").forEach(a => { const u = linkWhatsApp(a.dataset.whatsapp); if(u){ a.href = u; a.target = "_blank"; a.rel = "noopener"; } });
  $$("[data-email]").forEach(a => { if(CONFIG.email) a.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(a.dataset.email); });
  $$('[data-mostra="email"]').forEach(el => el.textContent = CONFIG.email || "E-mail a definir");

  /* ---------- Menu e rolagem suave dentro da página ---------- */
  const menu = $("#menu"), menuBotao = $(".menu-botao");
  function fecharMenu(){ menu.classList.remove("aberto"); menuBotao.setAttribute("aria-expanded", "false"); menuBotao.setAttribute("aria-label", "Abrir menu"); }
  menuBotao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    menuBotao.setAttribute("aria-expanded", aberto); menuBotao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
  // Rolagem própria, com aceleração e desaceleração suaves. A rolagem nativa do navegador
  // tem duração quase fixa, então em distâncias longas ela "voa" até a seção.
  // A duração cresce com a distância (de 0,7 s a 1,6 s) e qualquer gesto do usuário interrompe.
  let quadroRolagem = 0;
  const suavizar = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  function destinoDe(alvo){
    const folga = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const maximo = document.documentElement.scrollHeight - innerHeight;
    return Math.max(0, Math.min(maximo, alvo.getBoundingClientRect().top + scrollY - folga));
  }
  function pararRolagem(){
    cancelAnimationFrame(quadroRolagem); quadroRolagem = 0;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(ev => removeEventListener(ev, pararRolagem));
  }
  function rolarAte(alvo){
    pararRolagem();
    if(menosMovimento){ scrollTo(0, destinoDe(alvo)); return; }
    const inicio = scrollY, distancia = Math.abs(destinoDe(alvo) - inicio);
    if(distancia < 2) return;
    const duracao = Math.min(1600, Math.max(700, 450 + Math.sqrt(distancia) * 17));
    const t0 = performance.now();
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(ev => addEventListener(ev, pararRolagem, {passive:true}));
    const passo = agora => {
      const t = Math.min(1, (agora - t0) / duracao);
      // o destino é recalculado a cada quadro: se algo acima mudar de altura, a rolagem acompanha
      scrollTo(0, inicio + (destinoDe(alvo) - inicio) * suavizar(t));
      if(t < 1) quadroRolagem = requestAnimationFrame(passo); else pararRolagem();
    };
    quadroRolagem = requestAnimationFrame(passo);
  }

  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if(!a) return;
    fecharMenu();
    const alvo = document.getElementById(a.getAttribute("href").slice(1));
    if(!alvo) return;
    e.preventDefault();
    rolarAte(alvo);
    try{ history.replaceState(null, "", a.getAttribute("href")); }catch(_){}
  });
  document.addEventListener("click", e => { if(e.target.closest("#menu a")) fecharMenu(); });

  /* ---------- Transição entre páginas ---------- */
  // Ao clicar num link para outra página do site, o conteúdo sai com um fade curto e a
  // página nova entra subindo (CSS). Se o link aponta para uma seção (index.html#solucoes),
  // a página nova abre no topo e rola suavemente até a seção, em vez de pular direto.
  const CHAVE_SECAO = "terrex-ir-para";
  document.addEventListener("click", e => {
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if(!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const href = a.getAttribute("href");
    if(!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return;
    let url;
    try{ url = new URL(a.href, location.href); }catch(_){ return; }
    if(url.protocol !== location.protocol || url.host !== location.host) return;
    if(!/(\.html?|\/)$/i.test(url.pathname)) return;
    e.preventDefault(); fecharMenu();
    // link para a própria página: só rola, sem recarregar
    if(url.pathname === location.pathname){
      const alvo = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if(alvo){ rolarAte(alvo); try{ history.replaceState(null, "", url.hash); }catch(_){} }
      else rolarAte(document.body);
      return;
    }
    if(url.hash){
      try{ sessionStorage.setItem(CHAVE_SECAO, decodeURIComponent(url.hash.slice(1))); url.hash = ""; }catch(_){}
    }
    if(menosMovimento){ location.href = url.href; return; }
    document.body.classList.add("saindo");
    setTimeout(() => { location.href = url.href; }, 300);
  });
  // Voltar pelo navegador pode restaurar a página como estava, ainda com o fade de saída
  addEventListener("pageshow", e => { if(e.persisted) document.body.classList.remove("saindo"); });

  /* ---------- Entrada da página ---------- */
  // Com a abertura em motion (só no index), o topo só começa a animar quando a cortina sobe
  const html = document.documentElement, intro = $("#intro");
  const marcarCarregado = () => requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("carregado")));
  if(intro && html.classList.contains("play-intro")){
    let tempoTopo = setTimeout(marcarCarregado, 2650);
    const pular = () => {
      if(html.classList.contains("intro-pulada") || html.classList.contains("intro-fim")) return;
      html.classList.add("intro-pulada");
      clearTimeout(tempoTopo); tempoTopo = setTimeout(marcarCarregado, 200);
    };
    ["click", "keydown", "wheel", "touchstart"].forEach(ev => addEventListener(ev, pular, {once:true, passive:true}));
    intro.addEventListener("animationend", e => {
      if(e.target !== intro || e.animationName !== "intro-sai") return;
      html.classList.add("intro-fim"); intro.remove();
      ["click", "keydown", "wheel", "touchstart"].forEach(ev => removeEventListener(ev, pular));
    });
  } else {
    if(intro) intro.remove();
    marcarCarregado();
  }
  let secaoPendente = null;
  try{ secaoPendente = sessionStorage.getItem(CHAVE_SECAO); sessionStorage.removeItem(CHAVE_SECAO); }catch(_){}
  if(secaoPendente){
    const alvo = document.getElementById(secaoPendente);
    if(alvo) setTimeout(() => {
      rolarAte(alvo);
      try{ history.replaceState(null, "", "#" + secaoPendente); }catch(_){}
    }, menosMovimento ? 0 : 500);
  }

  /* ---------- Revelação ao rolar (títulos e ilustrações) ---------- */
  const revela = new IntersectionObserver(entradas => entradas.forEach(en => {
    if(en.isIntersecting){ en.target.classList.add("visivel"); revela.unobserve(en.target); }
  }), {threshold:.2, rootMargin:"0px 0px -6% 0px"});
  $$("[data-revela], .anima:not(.iso-icone), .iso-colunas, .linha-tempo, .jornada, .sol-ps").forEach(el => revela.observe(el));
  // Ícones das soluções e das áreas: o do painel aberto se desenha quando aparece
  $$(".area .anima, .sol-figura .anima").forEach(el => revela.observe(el));

  /* ---------- Vídeo: a capa some e o player começa a rodar dentro do card ---------- */
  const caixa = $("#video-caixa");
  if(caixa){
  const capaSrc = $(".video-capa", caixa).src;
  function avisoVideo(texto){
    $$(".video-aviso", caixa).forEach(el => el.remove());
    const p = document.createElement("p"); p.className = "video-aviso"; p.setAttribute("role", "status"); p.textContent = texto; caixa.appendChild(p);
  }
  function linkIncorporado(src){
    const yt = src.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    if(yt) return "https://www.youtube-nocookie.com/embed/" + yt[1] + "?autoplay=1&rel=0&playsinline=1&modestbranding=1";
    const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if(vm) return "https://player.vimeo.com/video/" + vm[1] + "?autoplay=1&dnt=1";
    return src + (src.includes("?") ? "&" : "?") + "autoplay=1";
  }
  $(".video-cartaz").addEventListener("click", () => {
    const src = CONFIG.videoSrc;
    if(!src){ avisoVideo("O vídeo explicativo está em finalização e entra neste espaço."); return; }
    let player;
    if(/\.(mp4|webm|mov)(\?|$)/i.test(src)){
      player = document.createElement("video");
      player.src = src; player.poster = capaSrc; player.controls = true; player.autoplay = true; player.playsInline = true; player.preload = "auto";
      player.setAttribute("aria-label", "Vídeo explicativo da TERREX");
      player.addEventListener("error", () => avisoVideo("Não foi possível carregar o vídeo aqui. Confira se o arquivo " + src + " está no site."));
    } else {
      player = document.createElement("iframe");
      player.src = linkIncorporado(src); player.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media"; player.allowFullscreen = true; player.title = "Vídeo explicativo da TERREX";
    }
    caixa.replaceChildren(player);
    if(player.play) player.play().catch(() => {});
  });
  }

  /* ---------- Redesenho de ilustrações ---------- */
  function redesenhar(svg){ if(!svg) return; svg.classList.remove("visivel"); void svg.getBoundingClientRect(); requestAnimationFrame(() => svg.classList.add("visivel")); }

  /* ---------- Como funciona: a ilustração se monta com a rolagem ---------- */
  const figura = $("#figura"), trilho = $("#trilho"), palco = $("#palco");
  if(figura){
  const camadas = [1,2,3].map(n => $('.iso-layer[data-layer="' + n + '"]', figura));
  const conectores = [1,2].map(n => $('.iso-conn[data-conn="' + n + '"]', figura));
  const passos = $$(".passo");
  const suavizar = t => 1 - Math.pow(1 - t, 3);
  function desenhar(p){
    const partes = [limitar(p / .3), limitar((p - .32) / .3), limitar((p - .66) / .3)].map(suavizar);
    camadas.forEach((c, i) => c.style.setProperty("--p", partes[i].toFixed(3)));
    conectores.forEach((c, i) => c.style.setProperty("--p", partes[i + 1].toFixed(3)));
    const ativo = p >= .66 ? 3 : p >= .32 ? 2 : 1;
    passos.forEach(li => li.classList.toggle("ativo", Number(li.dataset.passo) <= ativo));
  }
  const palcoFixo = matchMedia("(min-width: 901px) and (min-height: 620px)");
  if(menosMovimento){ desenhar(1); }
  else {
    let agendado = false, tocou = false;
    const atualizar = () => {
      agendado = false;
      if(palcoFixo.matches){
        const r = trilho.getBoundingClientRect(), percurso = r.height - palco.offsetHeight, antes = innerHeight * .3;
        desenhar(limitar((antes - r.top) / (antes + percurso - 160)));
      } else if(!tocou){
        const r = figura.getBoundingClientRect();
        if(r.top < innerHeight * .7 && r.bottom > 0){
          tocou = true; const t0 = performance.now();
          const quadro = t => { const k = limitar((t - t0) / 2600); desenhar(k); if(k < 1) requestAnimationFrame(quadro); };
          requestAnimationFrame(quadro);
        } else desenhar(0);
      }
    };
    const pedir = () => { if(!agendado){ agendado = true; requestAnimationFrame(atualizar); } };
    addEventListener("scroll", pedir, {passive:true}); addEventListener("resize", pedir); atualizar();
  }
  }

  /* ---------- 75%: contador ---------- */
  const numero = $("[data-conta]");
  if(numero && !menosMovimento){
    const alvo = Number(numero.dataset.conta); numero.textContent = "0";
    new IntersectionObserver((en, obs) => {
      if(!en[0].isIntersecting) return; obs.disconnect();
      const t0 = performance.now();
      const passo = t => { const k = limitar((t - t0) / 1600); numero.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }, {threshold:.6}).observe(numero);
  }

  /* ---------- Formulários: montam a mensagem e abrem o WhatsApp ---------- */
  $$("[data-form-whatsapp]").forEach(form => {
    const erro = $(".erro", form);
    // Envio tratado no clique e no Enter (e não pelo "submit" do navegador),
    // porque visualizadores de arquivo bloqueiam o envio de formulários.
    form.addEventListener("submit", e => e.preventDefault());
    form.addEventListener("keydown", e => { if(e.key === "Enter" && e.target.matches("input")){ e.preventDefault(); enviar(); } });
    $("[data-enviar]", form).addEventListener("click", () => enviar());
    function enviar(){
      const nome = form.querySelector("[required]");
      if(!nome.value.trim()){ erro.textContent = "Informe o seu nome para continuar."; nome.focus(); return; }
      const linhas = [form.dataset.prefixo || "Olá, vim pelo site da TERREX."];
      new FormData(form).forEach((v, k) => { if(String(v).trim()) linhas.push(k + ": " + String(v).trim()); });
      const url = linkWhatsApp(linhas.join("\n"));
      if(!url){ erro.textContent = "O número de WhatsApp ainda não foi configurado neste protótipo."; return; }
      erro.textContent = ""; window.open(url, "_blank", "noopener");
    }
  });

  /* ==========================================================================
     CONCIERGE · roteiro de demonstração
     Fluxo do projeto: interesse, finalidade, prazo, valor e modalidade, e então
     o resumo segue para o WhatsApp. O agente real substitui este bloco.
     ========================================================================== */
  const ROTEIRO = {
    inicio: { falas: ["Olá. Sou o concierge da TERREX e atendo a qualquer hora.", "Em poucos minutos eu entendo o seu caso e mostro se um imóvel pode ajudar a destravar a operação. O que traz você aqui?"],
      opcoes: [["Preciso de crédito","credito"],["Tenho um passivo ou processo","passivo"],["Quero expandir ou adquirir","expansao"],["Sou advogado(a)","advogado"],["Tenho imóveis","parceiro"]], guarda: "Interesse" },
    credito: { falas: ["Esse é um dos casos mais comuns: o projeto é bom, mas falta uma garantia que o credor aceite. Um imóvel estruturado como garantia pode reforçar o que a empresa apresenta.", "Para quando você precisa?"],
      opcoes: [["Nos próximos 30 dias","valor"],["Em 1 a 3 meses","valor"],["Ainda sem prazo","valor"]], guarda: "Prazo" },
    passivo: { falas: ["Entendi. Em negociações de passivos e em processos, um imóvel pode ser apresentado como garantia. Existe um caminho para avaliar.", "Qual é a urgência?"],
      opcoes: [["Há prazo correndo","valor"],["Em 1 a 3 meses","valor"],["Estou me antecipando","valor"]], guarda: "Prazo" },
    expansao: { falas: ["Faz sentido. Para crescer ou adquirir, a garantia imobiliária ajuda a sustentar a operação que financia o plano.", "Para quando é o projeto?"],
      opcoes: [["Nos próximos 30 dias","valor"],["Em 1 a 3 meses","valor"],["Ainda sem prazo","valor"]], guarda: "Prazo" },
    valor: { falas: ["E qual é o valor aproximado da operação?"],
      opcoes: [["Até R$ 1 milhão","modalidade"],["De R$ 1 a 10 milhões","modalidade"],["Acima de R$ 10 milhões","modalidade"],["Prefiro não dizer agora","modalidade"]], guarda: "Valor aproximado" },
    modalidade: { falas: ["Última pergunta: você prefere comprar um imóvel ou usar uma garantia por um período?"],
      opcoes: [["Comprar","fim"],["Usar por um período","fim"],["Ainda não sei","fim"]], guarda: "Modalidade" },
    advogado: { falas: ["Ótimo. Trabalhamos ao lado de escritórios: você conduz a parte jurídica e nós estruturamos o ativo.", "O caso do seu cliente envolve o quê?"],
      opcoes: [["Garantia em processo judicial","advPrazo"],["Passivo tributário ou trabalhista","advPrazo"],["Reestruturação de dívidas","advPrazo"],["Outro tema","advPrazo"]], guarda: "Tema do caso" },
    advPrazo: { falas: ["Há algum prazo processual ou de negociação que devemos considerar?"],
      opcoes: [["Sim, é urgente","fimAdv"],["Sim, nas próximas semanas","fimAdv"],["Não há prazo definido","fimAdv"]], guarda: "Prazo" },
    parceiro: { falas: ["Que bom. A TERREX também trabalha com ativos de terceiros.", "Que tipo de imóvel você tem?"],
      opcoes: [["Terrenos ou lotes","parceiroLocal"],["Unidades em estoque","parceiroLocal"],["Outro tipo de imóvel","parceiroLocal"]], guarda: "Tipo de imóvel" },
    parceiroLocal: { falas: ["E onde eles ficam?"], opcoes: [["São Paulo","fimParc"],["Rio de Janeiro","fimParc"],["Outro estado","fimParc"]], guarda: "Localização" },
    fimParc: { falas: ["Obrigado. Levo este resumo para o WhatsApp, e um especialista conversa com você sobre as condições.", "Se preferir, a área para parceiros explica como funciona."], whatsapp: true, linkParc: true, seguir: "posFim" },
    fim: { falas: ["Obrigado. Pelo que você contou, vale a conversa com um especialista.", "Levo este resumo para o WhatsApp, e você continua de onde parou."], whatsapp: true, seguir: "posFim" },
    fimAdv: { falas: ["Obrigado. Levo este resumo para o WhatsApp, e um especialista continua com você.", "Se preferir, a área para escritórios explica como funciona a parceria."], whatsapp: true, linkEsc: true, seguir: "posFim" },

    /* Depois do WhatsApp a conversa continua: dúvidas, novo caso ou encerrar */
    posFim: { falas: ["Enquanto isso, ficou mais alguma dúvida?"],
      opcoes: [["Sim, tenho uma dúvida","duvidas"],["Quero falar de outro caso","reinicio"],["Não, obrigado","encerra"]] },
    duvidas: { falas: ["Claro. Sobre o que você quer saber?"],
      opcoes: [["Quanto custa?","r_custo"],["A TERREX empresta dinheiro?","r_empresta"],["Preciso ter um imóvel?","r_imovel"],["O credor é obrigado a aceitar?","r_aceita"],["Quanto tempo leva?","r_prazo"],["Onde a TERREX atua?","r_onde"],["Meus dados ficam protegidos?","r_dados"],["Outra pergunta","escreva"]] },
    r_custo: { falas: ["Depende da modalidade. Na compra, você paga o preço do imóvel, uma única vez.", "Na garantia por período, paga uma remuneração periódica calculada sobre o valor do ativo e o prazo. Nas operações sob medida, as condições são definidas caso a caso."], seguir: "maisAlgo" },
    r_empresta: { falas: ["Não. A TERREX não é banco, instituição financeira nem seguradora, e não concede crédito.", "Trabalhamos com o imóvel que serve de garantia para a operação que você negocia com o seu credor ou contraparte."], seguir: "maisAlgo" },
    r_imovel: { falas: ["Não precisa. Os imóveis podem ser da própria TERREX, adquiridos para a sua operação ou de parceiros.", "Se você já tem um imóvel, também avaliamos como estruturá-lo."], seguir: "maisAlgo" },
    r_aceita: { falas: ["Depende de cada caso. A aceitação do imóvel e do seu valor cabe à contraparte, ou ao juízo, conforme as condições jurídicas da operação.", "É por isso que a TERREX faz a avaliação e a diligência antes de qualquer compromisso: para o imóvel chegar a essa etapa bem avaliado e com a documentação em ordem."], seguir: "maisAlgo" },
    r_prazo: { falas: ["Depende do caso: da avaliação do imóvel, da diligência e da contraparte.", "No diagnóstico, um especialista já indica uma estimativa para a sua operação."], seguir: "maisAlgo" },
    r_onde: { falas: ["O foco inicial é São Paulo. Os imóveis usados nas operações podem estar em outras regiões do país."], seguir: "maisAlgo" },
    r_dados: { falas: ["Sim. O que você conta é usado apenas para analisar o seu caso e não é compartilhado com outros clientes.", "Só não envie documentos por aqui: isso fica para o atendimento com o especialista."], seguir: "maisAlgo" },
    r_modal: { falas: ["São três formas. Na compra, você adquire o imóvel e passa a ter um ativo próprio para a negociação.", "Na garantia por período, você usa a capacidade patrimonial de um imóvel durante o prazo da operação, com uma remuneração periódica, sem precisar comprá-lo. E, quando o caso é maior ou mais complexo, montamos uma operação sob medida."], seguir: "maisAlgo" },
    r_75: { falas: ["A TERREX identifica oportunidades de aquisição de imóveis com descontos de até 75% sobre o valor de avaliação.", "O percentual se refere às compras feitas pela própria TERREX. Não é um desconto garantido ao cliente e não vale para todos os imóveis."], seguir: "maisAlgo" },
    r_adv: { falas: ["Trabalhamos ao lado de escritórios: o advogado conduz o caso e a TERREX cuida do imóvel e da garantia.", "A área para escritórios explica a parceria passo a passo."], linkEsc: true, seguir: "maisAlgo" },
    escreva: { falas: ["Pode escrever a sua pergunta no campo abaixo."], foco: true },
    maisAlgo: { falas: ["Posso ajudar com mais alguma coisa?"],
      opcoes: [["Outra dúvida","duvidas"],["Falar com um especialista","especialista"],["Começar um novo caso","reinicio"],["Não, obrigado","encerra"]] },
    especialista: { falas: ["Perfeito. É só continuar pelo WhatsApp, com o resumo do que conversamos."], whatsapp: true,
      opcoes: [["Tenho outra dúvida","duvidas"],["Encerrar","encerra"]] },
    reinicio: { reset: true, falas: ["Vamos lá. O que traz você aqui agora?"],
      opcoes: [["Preciso de crédito","credito"],["Tenho um passivo ou processo","passivo"],["Quero expandir ou adquirir","expansao"],["Sou advogado(a)","advogado"],["Tenho imóveis","parceiro"]], guarda: "Interesse" },
    limite: { falas: ["Por aqui eu só consigo ajudar com assuntos ligados às soluções da TERREX: garantias imobiliárias, crédito, passivos e parcerias."],
      opcoes: [["Ver dúvidas comuns","duvidas"],["Começar um atendimento","reinicio"]] },
    foraTema: { falas: ["Essa foge do que eu consigo responder por aqui. Eu cuido das dúvidas sobre garantias imobiliárias e as soluções da TERREX.", "Quer ver as dúvidas mais comuns ou começar um atendimento?"],
      opcoes: [["Ver dúvidas comuns","duvidas"],["Começar um atendimento","reinicio"]] },
    saudacao: { falas: ["Olá! Como posso ajudar?"],
      opcoes: [["Preciso de crédito","credito"],["Tenho um passivo ou processo","passivo"],["Quero expandir ou adquirir","expansao"],["Sou advogado(a)","advogado"],["Tenho imóveis","parceiro"],["Tenho uma dúvida","duvidas"]], guarda: "Interesse" },
    agradece: { falas: ["Por nada. Se precisar, é só chamar."],
      opcoes: [["Tenho outra dúvida","duvidas"],["Começar um novo caso","reinicio"]] },
    r_quem: { falas: ["Sou o concierge digital da TERREX, um assistente automático que tira as dúvidas iniciais a qualquer hora.", "Para falar com uma pessoa da equipe, é só seguir pelo WhatsApp."], whatsapp: true, seguir: "maisAlgo" },
    encerra: { falas: ["Obrigado pela conversa. Se surgir alguma coisa, é só me chamar aqui, a qualquer hora."],
      opcoes: [["Começar de novo","reinicio"]] }
  };

  /* Filtros do texto digitado, aplicados nesta ordem:
     1. conteúdo impróprio → resposta neutra, sem WhatsApp
     2. conversa social (oi, obrigado, você é um robô?)
     3. palavras-chave → resposta pronta (lista PALAVRAS)
     4. fora do tema (nenhuma palavra do universo da TERREX) → convite para as dúvidas comuns
     5. dentro do tema: pergunta → especialista responde por escrito; relato de caso → especialista */
  const IMPROPRIO = /\b(pinto|pau|piroca|pica|buceta|boceta|xoxota|xereca|cu|cuz[aã]o|porra|caralho|krl|puta|puto|putaria|merda|foda|foder|fodase|fdp|vsf|vtnc|tnc|pqp|sexo|nude|nudes|pelad[oa]|transar|gostos[oa]|tes[aã]o|punheta|siririca|bunda|safad[oa]|vagabund[oa]|arrombad[oa]|viad[oa]|corno|ot[aá]ri[oa]|idiota|imbecil|retardad[oa]|desgra[cç]ad[oa])\b/i;
  const SAUDACAO = /^(oi+|ol[aá]|bom dia|boa tarde|boa noite|e a[ií]|opa|hello|hi)[\s!.,?]*$/i;
  const AGRADECE = /^(muito )?(obrigad[oa]|valeu|vlw|brigad[oa]|obg|agrade[cç]o)\b/i;
  const QUEM = /rob[oô]|\bbot\b|\bhumano\b|pessoa de verdade|pessoa real|intelig[eê]ncia artificial|\bia\b|chatgpt|\batendente\b/i;
  const TEMA = /im[oó]v|garant|terren|lote|cr[eé]dit|d[ií]vid|d[eé]bit|passiv|process|execu[cç]|penhor|ju[ií]z|tribut|fisc|trabalh|empres|neg[oó]ci|opera[cç]|valor|r\$|reais|milh|\bmil\b|pag|compr|vend|alug|loca[cç]|juros|taxa|prazo|contrat|advog|escrit[oó]rio|parcer|credor|banco|financ|investi|aquisi|patrim|avalia|dilig|terrex|whats|especialista|atendimento|proposta|document|cart[oó]rio|escritura|matr[ií]cula|hipotec|aliena|fian[cç]a|seguro|s[oó]ci|cnpj|cpf|rural|urbano|fazenda|ch[aá]cara|galp[aã]o|apartamento|\bcasa\b|desconto|acordo|recupera/i;

  /* Perguntas digitadas: palavras-chave levam à resposta certa; o resto vai para o especialista */
  const PALAVRAS = [
    [/advog|escrit[oó]rio/i, "r_adv"],
    [/75|desconto/i, "r_75"],
    [/garantia por per[ií]odo|loca[cç][aã]o (da|de) garantia|alugar (um )?im[oó]vel|modalidade|formas de contratar|como funciona (a |o )?(compra|garantia|contrata|servi[cç]o|terrex)|como (a terrex|voc[eê]s|vcs) funciona/i, "r_modal"],
    [/empresta|empr[eé]stimo|banco|financia/i, "r_empresta"],
    [/cust|pre[çc]o|pagar|pagamento|taxa|cobra/i, "r_custo"],
    [/(credor|ju[ií]z|contraparte)[^.?!]*(aceit|obrigad)|(aceit|obrigad)[^.?!]*(credor|ju[ií]z|contraparte)/i, "r_aceita"],
    [/preciso ter|tenho (um )?im[oó]vel|meu im[oó]vel|n[aã]o tenho im[oó]vel/i, "r_imovel"],
    [/quanto tempo|prazo|demora|r[aá]pido/i, "r_prazo"],
    [/\bonde\b|cidade|regi[aã]o|outros estados|outro estado|fora de s[aã]o paulo|s[aã]o paulo|rio de janeiro|\batua(m)?\b|atendem|\bpa[ií]s\b/i, "r_onde"],
    [/sigilo|dados|seguran|privacidade|lgpd|confidencial/i, "r_dados"]
  ];
  const raiz = document.documentElement, conversa = $("#chat-conversa"), botaoChat = $("#chat-botao"), convite = $("#chat-convite");
  let resumo = {}, etapa = null, iniciado = false, fila = Promise.resolve();
  const esperar = ms => new Promise(r => setTimeout(r, menosMovimento ? 0 : ms));
  const rolarFim = () => conversa.scrollTop = conversa.scrollHeight;
  function bolha(t, quem){ const p = document.createElement("p"); p.className = "msg msg--" + quem; p.textContent = t; conversa.appendChild(p); rolarFim(); }
  async function falar(t){
    const d = document.createElement("p"); d.className = "msg msg--bot msg--digitando"; d.innerHTML = "<i></i><i></i><i></i>";
    conversa.appendChild(d); rolarFim(); await esperar(Math.min(1300, 420 + t.length * 9)); d.remove(); bolha(t, "bot");
  }
  const limparOpcoes = () => $$(".opcoes", conversa).forEach(el => el.remove());
  function botaoWhatsApp(){
    const url = linkWhatsApp(["Olá, vim pelo site da TERREX (concierge)."].concat(Object.entries(resumo).map(([k, v]) => k + ": " + v)).join("\n"));
    const a = document.createElement("a"); a.className = "botao botao--verde"; a.textContent = "Continuar no WhatsApp";
    if(url){ a.href = url; a.target = "_blank"; a.rel = "noopener"; } else { a.href = document.getElementById("contato") ? "#contato" : "index.html#contato"; a.addEventListener("click", fechar); }
    conversa.appendChild(a); rolarFim();
  }
  function ir(chave){
    etapa = ROTEIRO[chave];
    const atual = etapa;
    if(atual.reset) resumo = {};
    fila = fila.then(async () => {
      for(const f of atual.falas) await falar(f);
      if(atual.whatsapp) botaoWhatsApp();
      if(atual.linkParc){ const a = document.createElement("a"); a.className = "botao botao--contorno"; a.href = "parceiros.html"; a.textContent = "Ver a área para parceiros"; a.addEventListener("click", fechar); conversa.appendChild(a); rolarFim(); }
      if(atual.linkEsc){ const a = document.createElement("a"); a.className = "botao botao--contorno"; a.href = "escritorios.html"; a.textContent = "Ver a área para escritórios"; a.addEventListener("click", fechar); conversa.appendChild(a); rolarFim(); }
      if(atual.opcoes){
        const g = document.createElement("div"); g.className = "opcoes";
        atual.opcoes.forEach(([rotulo, destino]) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "opcao"; b.textContent = rotulo;
          b.addEventListener("click", () => { limparOpcoes(); bolha(rotulo, "eu"); if(atual.guarda && !(atual.guarda in resumo)) resumo[atual.guarda] = rotulo; ir(destino); });
          g.appendChild(b);
        });
        conversa.appendChild(g); rolarFim();
      }
      if(atual.foco) $("#chat-campo").focus({preventScroll:true});
      if(atual.seguir){ await esperar(500); ir(atual.seguir); }
    });
  }
  function abrir(fluxo, assunto){
    raiz.classList.add("chat-aberto"); convite.classList.remove("visivel");
    if(!iniciado){
      iniciado = true;
      if(fluxo && ROTEIRO[fluxo]){ resumo.Interesse = assunto; fila = fila.then(() => falar("Olá. Sou o concierge da TERREX e atendo a qualquer hora. Você quer falar sobre “" + assunto + "”.")); ir(fluxo); }
      else ir("inicio");
    } else if(fluxo && assunto && resumo.Interesse !== assunto){
      limparOpcoes(); resumo = {Interesse: assunto}; bolha("Quero falar sobre “" + assunto + "”.", "eu"); ir(fluxo);
    }
    setTimeout(() => $("#chat-campo").focus({preventScroll:true}), 60);
  }
  function fechar(){ raiz.classList.remove("chat-aberto"); botaoChat.focus({preventScroll:true}); }
  botaoChat.addEventListener("click", () => abrir());
  $(".chat-fechar").addEventListener("click", fechar);
  document.addEventListener("keydown", e => { if(e.key === "Escape" && raiz.classList.contains("chat-aberto")) fechar(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-abrir-chat]"); if(!b) return;
    if(b.dataset.fluxo) abrir(b.dataset.fluxo, b.dataset.assunto); else abrir();
  });
  // Envio pela seta e pelo Enter, tratados direto (o "submit" do navegador é bloqueado em visualizadores)
  $("#chat-entrada").addEventListener("submit", e => e.preventDefault());
  $("#chat-enviar").addEventListener("click", () => enviarMensagem());
  $("#chat-campo").addEventListener("keydown", e => { if(e.key === "Enter" && !e.isComposing){ e.preventDefault(); enviarMensagem(); } });
  function enviarMensagem(){
    const campo = $("#chat-campo"), t = campo.value.trim(); if(!t){ campo.focus(); return; }
    campo.value = ""; limparOpcoes(); bolha(t, "eu");
    if(!iniciado) iniciado = true;
    if(IMPROPRIO.test(t)){ ir("limite"); return; }
    if(SAUDACAO.test(t)){ ir("saudacao"); return; }
    if(AGRADECE.test(t) && t.length < 60){ ir("agradece"); return; }
    if(QUEM.test(t)){ ir("r_quem"); return; }
    const achou = PALAVRAS.find(([re]) => re.test(t));
    if(achou){ ir(achou[1]); return; }
    if(!TEMA.test(t)){ ir("foraTema"); return; }
    // Sem resposta pronta: perguntas e relatos de caso recebem respostas diferentes.
    // O tom explica POR QUE a resposta vem do especialista (depende dos detalhes),
    // garante que ela será dada, por escrito, e leva a pergunta junto.
    // Pergunta é reconhecida pelo "?", pelo começo da frase ou por expressões no meio dela,
    // para funcionar também quando a pessoa esquece o ponto de interrogação.
    const ehPergunta = /\?/.test(t)
      || /^(como|quanto|quantos|quantas|qual|quais|quando|onde|por ?que|pq|o que|quem|posso|pode|podem|voc[eê]s|vcs|existe|tem|t[eê]m|[eé] poss[ií]vel|seria poss[ií]vel|d[aá] (pra|para)|consigo|aceitam|fazem|trabalham|atendem|operam|cobram|funciona|a terrex|terrex)\b/i.test(t)
      || /(gostaria de saber|queria saber|quero saber|preciso saber|gostaria de entender|queria entender|tenho uma d[uú]vida|d[uú]vida sobre|me (explica|explique|diz|diga|conta|conte)|tem como|d[aá] (pra|para)|[eé] poss[ií]vel|existe (a )?possibilidade|\bse (voc[eê]s|vcs|a terrex)\b)/i.test(t);
    resumo[ehPergunta ? "Pergunta" : "Mensagem"] = t;
    fila = fila.then(async () => {
      if(ehPergunta){
        await falar("Essa pergunta merece uma resposta precisa, e ela depende dos detalhes da sua operação. Prefiro não te dar uma informação incompleta.");
        await falar("Um especialista da TERREX responde por escrito no WhatsApp. Já levo a sua pergunta para lá, do jeito que você escreveu.");
      } else {
        await falar("Entendi. Para tratar do seu caso com o cuidado que ele pede, o melhor caminho é um especialista.");
        await falar("Levo a sua mensagem para o WhatsApp, e você continua de onde parou.");
      }
      botaoWhatsApp();
      await esperar(500); ir("posFim");
    });
    campo.focus({preventScroll:true});
  }
  convite.addEventListener("click", e => { if(e.target.closest("button")) convite.classList.remove("visivel"); else abrir(); });
  setTimeout(() => { if(iniciado) return; convite.classList.add("visivel"); setTimeout(() => convite.classList.remove("visivel"), 12000); }, 8000);
})();
