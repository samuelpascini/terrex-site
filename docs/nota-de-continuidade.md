> **Estrutura atual (dez/2026):** o site foi dividido em páginas HTML separadas, com CSS, JS, fontes, imagens e vídeo em `assets/` (veja o README). As referências abaixo a "arquivo único", "bloco do HTML" ou links `#escritorios` e `#solucao-<id>` são da fase anterior. Hoje, esses links são `escritorios.html` e `solucao-<id>.html`, e o conteúdo das páginas de solução está escrito direto em cada arquivo.

> **Mudanças de dez/2026:**
> - a seção "O modelo" saiu da página principal, junto com o fluxo e as três formas de contratar;
> - o bloco "até 75%" virou o 4º destaque do carrossel;
> - no celular, o carrossel desliza para o lado, com setas e abas embaixo;
> - a seção "Papéis bem definidos" saiu da página de escritórios;
> - o bloco problema → saída das páginas de solução ganhou animação;
> - foi criada a página `parceiros.html`.

# Site TERREX: nota de continuidade (v3, 30/11/2026)

Use esta nota junto com o arquivo `terrex-site.html` ao continuar o trabalho em outra conta. Se possível, suba também os arquivos do projeto (contexto geral, atualização de 09/11 e insights das reuniões).

## Como pedir para continuar

Suba o HTML e esta nota e escreva algo como: "Este é o site da TERREX. Leia a nota de continuidade e mantenha o padrão do arquivo. Quero [a mudança]."

## Decisões tomadas

- **Paleta (v3):** as quatro opções do arquivo de escolha enviado ao Michel, todas no bloco "1. TOKENS":
  - 01 Verde Patrimonial Aberto, a padrão;
  - 02 Verde Pinho;
  - 03 Sálvia & Linho;
  - 04 Dois Verdes, em que botões, chat e ícones usam o verde aberto `#537466`.
  
  A Verde Musgo saiu. A paleta ativa vem de `data-paleta` no `<html>`, e os outros tons são derivados das cores-base com `color-mix`, então a troca alcança o site inteiro, inclusive as ilustrações. Há um seletor de paleta no canto inferior esquerdo, que serve só para revisão. Depois que o Michel escolher, fixe `data-paleta` e remova o bloco "SELETOR DE PALETA" (CSS, HTML e script).
- **Regras de combinação da reunião de 09/11:** usar branco ou linho sobre verde, e branco ou champanhe sobre grafite. Nunca usar champanhe sobre verde.
- **Tipografia (v3):** opção 03 do arquivo de escolha, com Cormorant Garamond nos títulos e Manrope no texto (Google Fonts, licença OFL). O circunflexo alto e pontudo da Cormorant ("você", "três") é desenho da própria fonte e também aparece no arquivo de escolha. O número do bloco do 75% usa a Manrope, porque os algarismos "antigos" da Cormorant (que sobem e descem na linha) ficavam desalinhados em tamanho grande. As duas fontes usam a licença SIL Open Font License, que permite uso comercial e incorporação no site sem custo.
- **Nome:** "TERREX" ainda é provisório. Para trocar, basta localizar e substituir no arquivo.
- **Ilustrações:** todas são isométricas em SVG, geradas pelo script `terrex-ilustracoes-iso.py`. São elas:
  - o loteamento do hero;
  - as três camadas de "Como funciona";
  - um ícone para cada solução;
  - as três etapas do modelo;
  - as colunas do 75%;
  - as três formas de contratar;
  - o tribunal com o escritório;
  - o loteamento dos parceiros.
  
  Para mudar uma ilustração, ajuste o script e cole o SVG novo no lugar do antigo.
- **Animações:**
  - Na abertura da página, o título sobe linha a linha, o loteamento se desenha, os prédios surgem e alguns lotes acendem em ciclo.
  - Na rolagem, cada ilustração se desenha quando aparece, e "Como funciona" fica parada na tela enquanto as três camadas se montam.
  - Em ciclo contínuo, as setas do modelo têm um fluxo animado e o funil mostra pontos descendo enquanto as etapas acendem em sequência.
  - Também se animam o contador do 75% e a linha do tempo da página de escritórios.
  - Com a opção de movimento reduzido ativada, tudo aparece pronto.
- **Fotos:** só uma, na faixa "O terreno é um ativo que permanece" (CC0). As outras deram lugar às ilustrações.

## Estrutura (duas páginas no mesmo arquivo)

**Página principal:**
1. Carrossel no topo, com três destaques que trocam a cada 7 s:
   - Garantias imobiliárias, com o loteamento animado;
   - O terreno é um ativo que permanece, que era a faixa de foto e saiu do meio da página;
   - Para escritórios de advocacia.
   
   A troca para quando o mouse ou o foco do teclado estão sobre ele e quando ele sai da tela. Não há botão de pausa. No celular dá para deslizar entre os destaques. O carrossel ocupa a altura da tela, com o conteúdo sempre acima da faixa dos botões flutuantes (testado em 1920×1080, 1440×900, 1366×768 e 1280×720). Há setas nas laterais e o vídeo começa logo abaixo, sem sobrepor o topo.
2. Vídeo em destaque.
3. Soluções. O título fica centralizado, com o texto de apoio logo abaixo, e as sete situações vêm em duas colunas ("Para crescer" e "Para resolver"). Cada situação é um link para a sua página de solução.
4. Como funciona.
5. O modelo: de onde vêm os imóveis, o que a TERREX faz e o que a empresa consegue; as três formas de contratar em cards, cada um com ilustração, barra de duração do uso do imóvel e "como você paga" em destaque; e o bloco do 75%.
7. Atendimento: linha do tempo horizontal de "Primeiro contato" a "Operação viabilizada", com quatro etapas: concierge 24 horas, conversa com especialista, avaliação e diligência, e formalização. No celular, ela fica vertical.
8. Chamada para escritórios.
9. Parceiros.
10. Lugar reservado para os cases.
11. Dúvidas.
12. Contato.

**Páginas de solução** (uma para cada situação, pelo link `#solucao-<id>`): credito, expansao, aquisicoes, passivos, judicial, dividas e substituicao. Todas usam o mesmo modelo, preenchido com os dados de `TERREX_SOLUCOES` (bloco "SOLUÇÕES", antes do script principal). Para editar um texto, mude esses dados. Cada página traz:
1. Hero com a ilustração e os botões "Conversar sobre este caso", que abre o concierge já no assunto, e "Ver o case".
2. **Case:** um exemplo completo (cenário, desafio, o que a TERREX estruturou e como ficou a operação), com o quadro "antes e depois". O case é **hipotético** e está marcado como tal, sem números apresentados como resultado.
3. O problema e a saída com a TERREX.
4. Dúvidas sobre o caso.
5. Chamada para contato.

(O passo a passo, as formas de contratar e "outras soluções" foram retirados das páginas de solução a pedido.)

**Página para escritórios de advocacia** (abre pelo link `#escritorios`):
1. Hero.
2. Seis áreas de aplicação.
3. Quem faz o quê: escritório e TERREX.
4. Passo a passo da parceria.
5. Formulário próprio do caso, que vai para o WhatsApp.
6. Dúvidas de escritórios.

## Regras de texto que devem ser mantidas

- **"Até 75%":** sempre com o "até" e com a ressalva de que se refere a aquisições feitas pela própria TERREX. Não é desconto ao cliente, retorno nem redução garantida de dívida.
- **Natureza da empresa:** a TERREX não é banco, instituição financeira nem seguradora, e não concede crédito. Isso aparece nas dúvidas e no rodapé.
- **Aceitação da garantia:** toda solução leva a nota de que a aceitação depende da contraparte, ou do juízo, e da análise jurídica de cada caso.
- **Concorrência:** o site não deve se parecer com o da ProLand.
- **A validar com o Michel:**
  - a frase "A TERREX não presta serviços jurídicos";
  - a divisão de papéis com os escritórios;
  - o texto de "como você paga" em cada modalidade (sem valores ou percentuais definidos).

## Vídeo

O card do vídeo usa como capa um quadro do próprio comercial (os prédios conectados), escurecido à esquerda para o título "Entenda a TERREX em 1 minuto" ficar legível. Ao clicar no play, o vídeo roda dentro do card.

- **Arquivo:** `terrex-video.mp4`, com 1 min 16 s e 7 MB. É o comercial narrado v2, na paleta Dois Verdes, otimizado para começar a tocar antes de baixar inteiro. Ele precisa ficar **na mesma pasta** do HTML.
- **Para usar YouTube (não listado) ou Vimeo:** troque `videoSrc` no `CONFIG` pelo link do vídeo. O código converte o link para o player sem cookies, sem sugestões de outros canais.
- **Pré-visualização do Claude:** o vídeo não roda ali, porque o visualizador não enxerga arquivos ao lado do HTML. Nesse caso, o card mostra um aviso.

## O que falta preencher

No script, no bloco `CONFIG`, no fim do arquivo:

- **`whatsapp`:** número com DDI e DDD, só dígitos (por exemplo, `5511912345678`).
- **`email`:** e-mail de contato.

Sem esses dados, os botões de WhatsApp levam à seção de contato e o vídeo mostra o aviso "em finalização".

## Concierge

O concierge atual é um protótipo com respostas roteirizadas. Depois do botão do WhatsApp, a conversa continua: ele pergunta se ficou alguma dúvida e oferece as perguntas mais comuns, um novo caso ou o encerramento. Perguntas digitadas são respondidas por palavra-chave (custo, empréstimo, aceitação, prazo, localização, dados, 75%, advogados); o que não se encaixa vai para o especialista. Ele segue o fluxo do projeto: interesse, finalidade, prazo, valor e modalidade, e depois leva um resumo para o WhatsApp. Quando o CRM for escolhido (Kommo, RD Station ou Zoho), o widget real substitui o bloco "CONCIERGE" do CSS e do script. O agente real precisa ter limites explícitos para não expor dados de outros clientes, que foi uma preocupação do Michel.

## Como adicionar os cases depois

1. Criar uma `<section class="secao" id="cases">` no comentário "CASES: LUGAR RESERVADO", entre Parceiros e Dúvidas.
2. Reaproveitar um padrão existente: o `.modalidade`, em linhas com título, descrição e resultado, ou o `.painel` da seção de soluções.
3. Descomentar os links de "Cases" no menu e no rodapé (há comentários marcando os dois pontos).
4. Por decisão do projeto, os cases mostram exemplos de como o negócio funciona. Sem números apresentados como se fossem resultado real.

## Crédito da foto (CC0, via Openverse)

- **Faixa:** campos com estrada vistos de cima, Rafel Jesús, WordPress Photo Directory.

## Testes feitos nesta versão

As duas páginas foram testadas em desktop (1440 px), notebook (1180 px) e celular (390 px), sem erros no navegador e sem rolagem lateral no celular. Funcionaram:

- a troca entre as páginas, inclusive pelo botão "voltar" do navegador;
- as abas, com a ilustração se redesenhando a cada troca;
- o concierge;
- os dois formulários;
- todas as animações.
