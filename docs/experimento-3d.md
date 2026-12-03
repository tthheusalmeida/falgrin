# Experimento: falcão 3D e coreografia do site

Branch `experiment/3d-gsap`. Nada disso está na versão publicada. O painel **Laboratório** (canto inferior esquerdo) troca o falcão na hora; também vale pelo endereço: `/?falcao=original`. A escolha fica salva no navegador.

## Falcões (o modelo)

| id | O que é |
|---|---|
| `original` | A marca em SVG (sem 3D); também é o reserva quando não há WebGL. |
| `peregrino` | O falcão em 3D, com as cores reais: grafite, marfim barrado e ouro. É o que ficou. |

Os outros falcões (linhas, ouro, obsidiana, obsidiana branca, marfim e facetado) foram apagados. O peregrino usa a anatomia de `src/scripts/falcon/model/`: asas com terciárias, secundárias, dez primárias e três fileiras de coberteiras; cauda com doze retrizes; cabeça com capuz, faixa malar, olho com anel e bico em gancho; patas com garras que se estendem no pouso.

## A cena (cinema)

Só ficou a cena **cinema** (as outras, `planeio`, `estol`, `circulos` e `corte`, foram apagadas). Sem penas caindo ao fundo e sem as linhas paralelas do topo; a transição de navegação é em penas. A regra da coreografia (`falcon/scenes.ts`, `falcon/choreography.ts`): **fora da Metodologia o falcão só voa onde não há texto.**

| Onde | O que ele faz |
|---|---|
| Abertura | O falcão entra pela esquerda, em início de mergulho (F14), e passa para o mergulho em alta velocidade (F15) **rasgando a tela preta na horizontal**, pela linha do meio (rasgo irregular, com uma fresta dourada). O cruzamento é rápido (cerca de 1 s) e ele passa por inteiro, até sumir na direita. A tela se abre (as duas metades vão para cima e para baixo) e o texto aparece a partir do rasgo, do meio para fora. Depois de uma pausa, o falcão surge do fundo, pequeno e transparente, e vem na direção da tela por mais de 3 s, crescendo e ganhando opacidade, até o lugar dele: vem **de bico para a tela** (de frente), em preparação de ataque (F13), e vira de lado, **olhando para a direita**, no final. Terminada a entrada, fica **batendo as asas** (F05, a batida firme e constante) enquanto sobrevoa. Os tempos estão em `lib/entry.ts`. |
| Rolagem inicial | Sai voando pela direita, preso à página (o título não passa por baixo dele). |
| Faixas vazias | Em cada divisor entre seções (o fio com o losango) há uma faixa sem texto, medida na página (`lib/bands.ts`). Cada uma tem o seu voo, de um lado ao outro, com comportamentos diferentes: sobrevoo com a cabeça varrendo, planeio com curva, busca → alvo → mergulho curto → recuperação, voo batido, planeio com curva à esquerda, busca de longe, sustentação. Entre uma faixa e outra ele sai da tela. |
| 04 Metodologia | Seção fixa; ele percorre a curva de cima. Da etapa 2 para a 3 é um mergulho de verdade: se prepara, **encolhe**, despenca de asas fechadas e alongado e abre as asas para recuperar. |
| Contato | Pousa no **canto superior esquerdo do formulário** (`.contact__form`, medido sem o deslocamento da animação de entrada dele), de lado, com as asas abertas até o fim; só ao pousar elas se recolhem. Depois fica firme e sobe junto com o formulário na rolagem. No celular, onde o formulário fica abaixo do texto, pousa em cima do título. |

O bico sempre aponta para onde ele vai (a tangente do trecho): descendo a página ele voa rumo ao fim do site; subindo, refaz o caminho de volta, também de frente, rumo ao início.

## Comportamentos do falcão (F01 a F23)

O falcão tem controles independentes (`lib/rig-state.ts`): asa esquerda e direita (abertura e elevação), mão varrida e pulso dobrado, leque das primárias, curvatura, batida assimétrica (descida forte, subida com a asa flexionada, ponta atrasada), cauda (leque, elevação, giro), cabeça independente do tronco (o pescoço deforma suavemente), tronco alongado no mergulho, respiração, pernas, garras que abrem e fecham.

Um comportamento é um conjunto de valores desses controles (`lib/behaviors.ts`) e as transições são amortecidas, nunca uma troca de pose. A cabeça varre o ambiente sozinha (`falcon/animator.ts`).

| Grupo | Comportamentos |
|---|---|
| Voo | F05 batimento, F06 deslocamento lento, F07 planado, F08 sustentação, F09 e F10 curvas |
| Caça | F11 busca, F12 alvo fixado, F13 preparação, F14 início do mergulho, F15 mergulho em alta velocidade, F16 mergulho com correção, F17 recuperação |
| Ataque | F18 garras estendidas, F19 golpe (sem presa) |
| Solo | F01 repouso, F02 observação, F03 espreguiçar, F04 decolagem, F20 aproximação, F21 pouso, F22 poleiro |
| Reserva | F23 pose com as asas armadas para cima e para trás, como a marca (hoje sem uso na página) |

**Ritmo das asas:** uma cadência única e constante (cerca de 0,8 batida por segundo, nunca como beija-flor), com a descida um pouco mais forte e a subida com a asa flexionada. A fase da batida é somada quadro a quadro, então trocar de comportamento nunca dá um salto (era isso que parecia um tremor de asas). Sem rajadas: entre os comportamentos muda só a amplitude. Nem a rolagem nem a pose da página aceleram a batida.

**Ângulos:** o rumo do bico vem do trajeto; só a abertura, a Metodologia (de cima) e o poleiro têm orientação escrita. Na abertura ele aparece virado para a esquerda (para o texto), de três quartos para o rosto ficar à vista, com as asas armadas, como na marca. O poleiro fica firme (o trajeto é uma curva contínua que assenta no fim, `sampleFlow` em `lib/pose.ts`, e o falcão segue a rolagem real, rente ao formulário).

No painel, o seletor **Comportamento** mostra um deles isolado (o falcão fica na posição de abertura), e **Caçada completa** toca a sequência: busca, alvo, preparação, mergulho, golpe e recuperação.

Fora do catálogo: o voo estacionário (item 7 do texto de referência) não entrou, porque o peregrino quase não o faz.

## O resto do site (CSS, sem biblioteca de animação)

- **Abertura:** tela preta com a marca e uma barra dourada que enche enquanto fontes e 3D carregam; a marca some e o falcão rasga a tela na horizontal (veja acima) antes de o título subir.
- **Cenário de fundo** (`falcon/backdrop.ts`, `lib/moods.ts`): um canvas atrás do conteúdo com névoa e facho de luz (sem pontos fixos); a luz, a cor e a névoa mudam a cada seção (um "clima" por seção) e andam com a rolagem. Só nas versões 3D.
- **Texto** (`text.ts` + `styles/motion.css`): o JavaScript só prepara o HTML uma vez; as transições são de CSS. Títulos sobem palavra por palavra; parágrafos e rótulos usam a revelação comum (`data-reveal`, `reveal.ts`); a frase de "Sobre" acende palavra por palavra com a rolagem e o texto da abertura se afasta (`animation-timeline`, onde o navegador suporta; nos demais fica visível).
- **Seções**: entram com `data-reveal` (CSS). Nada fica fixo, exceto a **Metodologia** no desktop com o falcão 3D (`position: sticky`, trecho `METHOD_PIN`).
- **Navegação pelo menu**: rolagem suave nativa (`scroll-behavior`).
- **Removidos por custo** (liam o layout a cada quadro ou mantinham seções fixas): esteira do voo nas letras, botões magnéticos, inclinação dos mockups, contagem de números e a transição de penas.
- **Qualidade adaptável** (`lib/quality.ts`): o nível inicial vem de núcleos, memória e tela; se a média dos quadros passar de 25 ms, desce (resolução do falcão, teto de 45 e depois 30 quadros por segundo, fundo menor e mais lento). Nunca sobe de volta.

## Como o site se comporta

- Sem WebGL, com economia de dados ou na versão `original`, a página é a de sempre (falcão em SVG, voo da Metodologia como antes).
- Com "reduzir movimento": falcão 3D parado, sem coreografia, sem efeitos.
- O Three.js (~145 KB gzip) só carrega quando há uma versão 3D; a abertura e a coreografia (`experience.ts`, ~6 KB gzip) carregam depois da página, sem GSAP. Texto e seções funcionam também sem 3D (versão `original`).

## Para ficar com uma versão

1. Escolha o falcão.
2. Remova do código as versões descartadas (`STYLES` em `model/styles.ts` e `VARIANTS` em `lib/falcon-variants.ts`) e o `LabPanel`.
3. Atualize o `CLAUDE.md`: a regra "evitar gradientes, neon e efeitos pesados" e "sem scripts de terceiros" precisam citar o 3D (Three.js empacotado pelo npm, sem CDN).

## Testar

`npm run build && npm run preview`. Para validar o 3D no navegador de testes: `WEBGL=1 npm run validate` (WebGL por software).
