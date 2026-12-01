/* TERREX · seletor de paleta (ferramenta de revisão: remover antes de publicar) */
(function(){
  "use strict";
  const PALETAS = [
    { id:"patrimonial", num:"01", nome:"Verde Patrimonial Aberto", tag:"Segurança e confiança, com mais presença", cores:["#33584C","#30383A","#B9A17B","#D5DFDA"] },
    { id:"pinho",       num:"02", nome:"Verde Pinho",              tag:"Autoridade e estabilidade",                cores:["#25514A","#273030","#B9A17B","#D4E1DF"] },
    { id:"salvia",      num:"03", nome:"Sálvia & Linho",           tag:"Mais clara e “de tecnologia”",            cores:["#4E6A57","#2C302E","#B59C74","#DCE2D9"] },
    { id:"dois-verdes", num:"04", nome:"Dois Verdes",              tag:"Profundidade e respiro",                   cores:["#2A4A40","#537466","#262D2D","#B9A17B"] }
  ];
  const raiz = document.documentElement, painel = document.getElementById("paleta-painel"), botao = document.getElementById("paleta-botao");
  const amostras = cores => '<span class="amostras" aria-hidden="true">' + cores.map(c => '<i style="background:' + c + '"></i>').join("") + "</span>";
  PALETAS.forEach(p => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "paleta-opcao"; b.setAttribute("role", "radio"); b.dataset.paleta = p.id;
    b.innerHTML = amostras(p.cores) + "<strong>" + p.num + " · " + p.nome + "</strong><span>" + p.tag + "</span>";
    b.addEventListener("click", () => { aplicar(p.id); fechar(); });
    painel.appendChild(b);
  });
  function aplicar(id){
    const p = PALETAS.find(x => x.id === id) || PALETAS[0];
    raiz.dataset.paleta = p.id;
    document.getElementById("paleta-nome").textContent = p.num + " " + p.nome;
    botao.querySelector(".amostras").innerHTML = p.cores.map(c => '<i style="background:' + c + '"></i>').join("");
    painel.querySelectorAll(".paleta-opcao").forEach(o => o.setAttribute("aria-checked", o.dataset.paleta === p.id));
    try{ localStorage.setItem("terrex-paleta", p.id); }catch(_){}
  }
  function fechar(){ painel.hidden = true; botao.setAttribute("aria-expanded", "false"); }
  botao.addEventListener("click", () => { const abrir = painel.hidden; painel.hidden = !abrir; botao.setAttribute("aria-expanded", abrir); });
  document.addEventListener("click", e => { if(!e.target.closest("#paleta-seletor")) fechar(); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") fechar(); });
  let salva = null; try{ salva = localStorage.getItem("terrex-paleta"); }catch(_){}
  aplicar(salva || raiz.dataset.paleta);
})();
