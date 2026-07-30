---
format: 1080x1920
duration: 30s
message: "Você não abre um painel — você conversa com o diretor."
arc: Hook → Problema → Revelação → Mecanismo → Prova → CTA
audience: donos de empresa e gestores (supermercado, clínica, varejo)
mode: autonomous
music: none
language: pt
---

## Frame 1 — Hook

- scene: Palavras batem no ritmo — "Painéis. Menus. Relatórios." — e a pergunta cresce
- duration: 5s
- transition_in: cut
- status: animated
- blueprint: kinetic-type-beats
- rules: kinetic-beat-slam, gradient-text-sweep
- src: compositions/frames/01-hook.html

Abre frio, tipografia sobre navy profundo. A motion É a troca das palavras. Fecha na pergunta que todo dono faz. RETRATO: pilha vertical centralizada, tipografia grande ocupando a largura de 1080.

**Shot sequence** (Layout PORTRAIT 1080×1920: headline empilhada, centralizada verticalmente no terço central-superior; hairline de fluxo abaixo)
- Scene 1 (0.0–2.2s): três palavras BATEM uma a uma, empilhadas no centro por hard cut — "Painéis." / "Menus." / "Relatórios." (kinetic-beat-slam, entradas distintas: scale-slam, side-snap, rise). Ground navy, dot-grid teal sutil atrás.
- Scene 2 (2.2–3.6s): as três palavras encolhem/desbotam para uma linha cinza no topo; o centro abre.
- Scene 3 (3.6–5.0s): a pergunta constrói em Space Grotesk near-white, quebrada em 2–3 linhas para caber na largura sem truncar — "E onde você está perdendo dinheiro?" — com um gradient-text-sweep teal→azul cruzando uma vez e assentando.

## Frame 2 — O problema

- scene: Superfícies e ícones se acumulam e cercam o centro, depois são empurrados para as bordas revelando a questão
- duration: 5s
- transition_in: crossfade
- status: animated
- blueprint: overwhelm-surround
- rules: depth-scatter-assemble, center-outward-expansion, ambient-glow-bloom
- src: compositions/frames/02-problema.html

Você está soterrado de ferramentas. Acúmulo → aperto → a pergunta abre no vão. Reconstruído abstratamente com blocos/ícones CSS (sem screenshots). RETRATO: o campo de tiles preenche a moldura alta; a faixa limpa abre no centro vertical.

**Shot sequence** (Layout PORTRAIT: campo full-bleed de tiles fechando para o centro, depois faixa central limpa)
- Scene 1 (0.0–2.0s): ~10 tiles glassy (cards navy-azul, hairline teal) e ícones-marcadores espalham em profundidade (depth-scatter-assemble) preenchendo a moldura alta, densidade subindo sob leve zoom-out.
- Scene 2 (2.0–3.3s): um push empurra a bagunça para as bordas (center-outward-expansion do centro para fora), abrindo uma faixa central; ambient-glow-bloom teal acende atrás do vão.
- Scene 3 (3.3–5.0s): no vão, uma linha near-white constrói em duas partes empilhadas — "Dado demais." / "Decisão de menos." Hold.

## Frame 3 — Revelação da marca

- scene: As linhas de fluxo teal→azul→laranja se montam no símbolo Z do ZappFlow e travam no lockup
- duration: 5s
- transition_in: crossfade
- status: animated
- blueprint: logo-assemble-lockup
- rules: svg-path-draw, ambient-glow-bloom
- src: compositions/frames/03-revelacao.html

Sting de marca — o "Z" ganha existência a partir das partes de fluxo, depois resolve no wordmark. RETRATO: mark grande no centro vertical, wordmark e sub-linha empilhados abaixo.

**Shot sequence** (Layout PORTRAIT: mark centralizado → lockup empilhado abaixo)
- Scene 1 (0.0–2.0s): três traços de fluxo (teal, azul, laranja) DESENHAM (svg-path-draw, stroke-dashoffset) e formam o "Z" estilizado no centro sobre navy; glow radial teal atrás (ambient-glow-bloom).
- Scene 2 (2.0–3.4s): fragmentos remanescentes assentam e o "Z" trava sólido; sweep de brilho passa uma vez.
- Scene 3 (3.4–5.0s): abaixo do mark, o wordmark "ZappFlow OS" faz fade-up e a linha teal near-muted "Sistema Operacional Empresarial Inteligente" (pode quebrar em 2 linhas para não truncar). Hold.

## Frame 4 — O mecanismo

- scene: Três cartões — Diretor Executivo IA · Orquestrador · Agentes especialistas
- duration: 6s
- transition_in: crossfade
- status: animated
- blueprint: grid-card-assemble
- rules: depth-scatter-assemble, svg-icon-enrichment, ambient-glow-bloom
- src: compositions/frames/04-mecanismo.html

Enumera a arquitetura. RETRATO: eyebrow + título no topo; três cartões EMPILHADOS verticalmente (não lado a lado), cada um com ícone vivo. A linha de fluxo conecta os cartões de cima para baixo.

**Shot sequence** (Layout PORTRAIT: eyebrow + h2 no topo; coluna de 3 cartões glassy empilhados)
- Scene 1 (0.0–1.6s): eyebrow teal "COMO FUNCIONA" + h2 near-white "Uma conversa. Uma equipe inteira." (pode quebrar em 2 linhas) assentam no topo.
- Scene 2 (1.6–4.0s): três cartões se auto-montam em cascata escalonada de cima para baixo (depth-scatter-assemble, stagger ≤0.5s): (1) "Diretor Executivo IA — a interface"; (2) "Orquestrador — o cérebro"; (3) "Agentes especialistas — a equipe". Cada ícone SVG com micro-movimento vivo (svg-icon-enrichment).
- Scene 3 (4.0–6.0s): uma linha de fluxo teal conecta os três cartões de cima para baixo (glow-bloom acompanha). Hold.

## Frame 5 — A prova / posicionamento

- scene: Payoff percussivo — "Uma conversa. Não um painel." — e o princípio de ouro
- duration: 5s
- transition_in: cut
- status: animated
- blueprint: kinetic-type-beats
- rules: kinetic-beat-slam, gradient-text-sweep
- src: compositions/frames/05-prova.html

O núcleo do manifesto, punchy. RETRATO: payoff empilhado grande no centro; princípio abaixo.

**Shot sequence** (Layout PORTRAIT: payoff empilhado, centralizado)
- Scene 1 (0.0–2.2s): "Uma conversa." slam-in (kinetic-beat-slam) near-white; então "Não um painel." bate abaixo com entrada distinta (side-snap + micro-shake que assenta limpo) — a negação com voltagem.
- Scene 2 (2.2–3.6s): a dupla encolhe para o topo; abre o centro.
- Scene 3 (3.6–5.0s): linha menor com gradient-text-sweep teal — "A IA interpreta. Nunca inventa." — assenta sólida. Hold.

## Frame 6 — Fecho / CTA + landing

- scene: Lockup do ZappFlow + chamada para ação + endereço da landing page
- duration: 5s
- transition_in: crossfade
- status: animated
- blueprint: titlecard-reveal
- rules: ambient-glow-bloom, gradient-text-sweep
- src: compositions/frames/06-cta.html

Beat de fecho com a CHAMADA PARA AÇÃO e a URL da landing. RETRATO: pilha vertical central — mark, wordmark, verbo de ação, e a URL em destaque num pill/linha. A URL NÃO pode truncar.

**Shot sequence** (Layout PORTRAIT: pilha central — mark + wordmark + CTA verb + URL pill)
- Scene 1 (0.0–1.6s): o "Z" mark + wordmark "ZappFlow OS" fazem slide-up crossfade ao centro sobre navy, com anéis concêntricos teal suaves e glow-bloom atrás.
- Scene 2 (1.6–2.8s): a tagline "Converse com o seu negócio." assenta abaixo, com gradient-text-sweep teal→azul cruzando uma vez.
- Scene 3 (2.8–5.0s): o verbo de ação "Comece agora" aparece, e logo abaixo um pill sólido teal com a URL COMPLETA "zapflowia.tesseractauto.com.br" faz spring-pop discreto (fonte dimensionada para caber inteira em 1080 de largura, sem cortar). Still hold até o fim.

## Video direction

- **Formato:** 9:16 (1080×1920) retrato. Todo o conteúdo dentro da moldura alta; nada truncado ou cortado. Onde uma linha não couber na largura, quebre em múltiplas linhas — nunca reduza abaixo do piso de legibilidade (~1.4cqw equivalente) nem estoure a borda.
- **Tom geral:** AI-OS keynote — calmo, confiante, tech-premium. O movimento performa a mensagem. O fluxo teal→azul é o "fio" que atravessa o filme.
- **Ground:** navy profundo (#081320) em todos os frames, com glow radial sutil para #0D1A2B. Nunca fundo claro.
- **Cor:** teal (#13D8C7) carrega o acento; azul (#2563F3) é o parceiro de fluxo; laranja (#FFB133) é faísca rara. Headlines near-white; corpo cinza-frio.
- **Tipografia:** Space Grotesk (display/chrome, eyebrows uppercase) + Inter (corpo). Sem itálico, sem headline teal.
- **Motion doctrine:** stagger de grupo ≤ 0.5s; timelines pausadas e seek-safe; sem `repeat:-1`; sem transições CSS em elementos animados.
- **Seams:** 1→2 crossfade; 2→3 crossfade; 3→4 crossfade; 4→5 corte; 5→6 crossfade. Fundo do #root opaco (navy) — sem flash branco.
- **Silencioso:** sem narração/trilha — a tipografia cinética carrega o ritmo. Reveals pacing ao longo de toda a duração de cada frame.
- **CTA (frame 6):** exibir a URL completa `zapflowia.tesseractauto.com.br` sem truncar, com um verbo de ação ("Comece agora").
