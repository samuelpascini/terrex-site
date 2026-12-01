# Site TERREX

Site institucional da TERREX, boutique de soluções em garantias imobiliárias. Projeto Piloto, IBMEX.

Site estático: HTML, CSS e JavaScript puros, sem dependências nem etapa de build.

## Páginas

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página principal: carrossel (4 destaques, incluindo o "até 75%"), vídeo, soluções, como funciona, atendimento, chamadas para escritórios e parceiros, dúvidas e contato |
| `escritorios.html` | Página para escritórios de advocacia |
| `parceiros.html` | Página para parceiros: loteadores, proprietários, consultorias e estruturadores |
| `solucao-credito.html` | Crédito empresarial |
| `solucao-expansao.html` | Expansão e investimentos |
| `solucao-aquisicoes.html` | Aquisições e M&A |
| `solucao-passivos.html` | Passivos tributários e trabalhistas |
| `solucao-judicial.html` | Garantias em processos judiciais |
| `solucao-dividas.html` | Reestruturação de dívidas |
| `solucao-substituicao.html` | Substituição de garantias |

## Estrutura

```
assets/
  css/terrex.css        estilos de todas as páginas (paletas no bloco "1. TOKENS")
  js/terrex.js          script comum: contato, menu, animações, vídeo, formulários e concierge
  js/carrossel.js       carrossel do topo (só na index.html)
  js/paleta.js          seletor de paleta (ferramenta de revisão)
  fonts/                Cormorant Garamond e Manrope (Google Fonts, licença SIL OFL)
  img/                  foto da faixa (CC0) e capa do vídeo
  video/                vídeo explicativo (1 min 16 s)
docs/
  nota-de-continuidade.md   decisões do projeto e regras de texto
```

## Antes de publicar

1. **Contato:** preencher o `CONFIG`, no início de `assets/js/terrex.js`, com:
   - o número de WhatsApp, com DDI e DDD, só dígitos;
   - o e-mail.
   
   Para usar o vídeo no YouTube (não listado) ou no Vimeo, troque também `videoSrc` pelo link.
2. **Paleta:** escolher a paleta definitiva entre as quatro opções:
   - definir `data-paleta` no `<html>` de cada página, com um destes valores: `patrimonial`, `pinho`, `salvia` ou `dois-verdes`;
   - remover o seletor de paleta: o bloco "SELETOR DE PALETA" em cada HTML e a linha `<script src="assets/js/paleta.js">`.
3. **Concierge:** ele é uma demonstração com respostas roteirizadas. O agente real, do CRM escolhido, substitui o bloco CONCIERGE.

## Publicar no GitHub Pages

Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`. O site fica em `https://samuelpascini.github.io/terrex-site/`.

## Ver no computador

Abra o `index.html` no navegador. Para testar exatamente como no ar, rode um servidor local na pasta:

```
python -m http.server 8000
```

Depois, abra `http://localhost:8000`.
