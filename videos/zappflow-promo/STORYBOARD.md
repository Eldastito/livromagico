---
format: 1920x1080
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

Abre frio, tipografia sobre navy profundo. A motion É a troca das palavras. Fecha na pergunta que todo dono faz — a promessa a pagar depois.

**Shot sequence** (Layout: centered, single stacked headline; teal→blue flow accent hairline)
- Scene 1 (0.0–2.2s): três palavras BATEM uma a uma no centro por hard cut — "Painéis." → "Menus." → "Relatórios." (kinetic-beat-slam, cada uma com entrada distinta: scale-slam, side-snap, rise). Ground navy, um leve dot-grid teal atrás.
- Scene 2 (2.2–3.6s): as três palavras encolhem/desbotam para uma linha cinza no topo; o centro abre.
- Scene 3 (3.6–5.0s): a pergunta constrói em Space Grotesk near-white — "E onde você está perdendo dinheiro?" — com um gradient-text-sweep teal→azul cruzando a linha uma vez e assentando. Hold curto.

## Frame 2 — O problema

- scene: Superfícies e ícones se acumulam e cercam o centro, depois são empurrados para as bordas revelando a questão
- duration: 5s
- transition_in: crossfade
- status: animated
- blueprint: overwhelm-surround
- rules: depth-scatter-assemble, center-outward-expansion, ambient-glow-bloom
- src: compositions/frames/02-problema.html

O sentido: você está soterrado de ferramentas. Acúmulo → aperto → a pergunta abre no vão. Variante clutter-shove-to-question (camera-driven, sem avatar), reconstruída abstratamente com blocos/ícones CSS (sem screenshots).

**Shot sequence** (Layout: full-bleed field of abstract tiles closing toward center, then cleared center band)
- Scene 1 (0.0–2.0s): ~10 tiles glassy (cards navy-azul com hairline teal) e ícones-marcadores espalham em profundidade (depth-scatter-assemble) e se acumulam, densidade subindo sob um leve zoom-out.
- Scene 2 (2.0–3.3s): um push empurra a bagunça para as bordas (center-outward-expansion em reverso — do centro para fora), abrindo uma faixa limpa no meio; ambient-glow-bloom teal acende atrás do vão.
- Scene 3 (3.3–5.0s): no vão, uma linha serifada/near-white constrói em duas partes — "Dado demais." / "Decisão de menos." Hold.

## Frame 3 — Revelação da marca

- scene: As linhas de fluxo teal→azul→laranja se montam no símbolo Z do ZappFlow e travam no lockup
- duration: 5s
- transition_in: crossfade
- status: animated
- blueprint: logo-assemble-lockup
- rules: svg-path-draw, ambient-glow-bloom
- src: compositions/frames/03-revelacao.html

Sting de marca sem palavras no início — o "Z" ganha existência a partir das partes de fluxo, depois resolve no wordmark. Ponte do problema para a solução.

**Shot sequence** (Layout: centered mark → centered lockup + tagline)
- Scene 1 (0.0–2.0s): três traços de fluxo (teal, azul, laranja) DESENHAM (svg-path-draw, stroke-dashoffset) e se dobram formando o "Z" estilizado no centro sobre navy; glow radial teal atrás (ambient-glow-bloom).
- Scene 2 (2.0–3.4s): fragmentos remanescentes assentam e o "Z" trava sólido; sweep de brilho passa uma vez.
- Scene 3 (3.4–5.0s): o wordmark "ZappFlow OS" faz fade-up ao lado/abaixo do mark, com a linha teal near-muted "Sistema Operacional Empresarial Inteligente". Hold.

## Frame 4 — O mecanismo

- scene: Três cartões se montam em cascata — Diretor Executivo IA · Orquestrador · Agentes especialistas
- duration: 6s
- transition_in: crossfade
- status: animated
- blueprint: grid-card-assemble
- rules: depth-scatter-assemble, svg-icon-enrichment, ambient-glow-bloom
- src: compositions/frames/04-mecanismo.html

Enumera a arquitetura de uma vez. Três cartões glassy, cada um com um ícone vivo. É a "equipe" invisível por trás da conversa.

**Shot sequence** (Layout: eyebrow + h2 top-left; row of 3 glassy cards across)
- Scene 1 (0.0–1.6s): eyebrow teal "COMO FUNCIONA" + h2 near-white "Uma conversa. Uma equipe inteira." assentam no topo.
- Scene 2 (1.6–4.0s): três cartões se auto-montam em cascata escalonada (depth-scatter-assemble, stagger ≤0.5s): (1) "Diretor Executivo IA — a interface"; (2) "Orquestrador — o cérebro"; (3) "Agentes especialistas — a equipe". Cada ícone SVG ganha micro-movimento vivo (svg-icon-enrichment: pulso/rotação sutil).
- Scene 3 (4.0–6.0s): uma linha de fluxo teal conecta os três cartões da esquerda para a direita (glow-bloom acompanha), sublinhando que o valor está na coordenação. Hold.

## Frame 5 — A prova / posicionamento

- scene: Payoff percussivo — "Uma conversa. Não um painel." — e o princípio de ouro
- duration: 5s
- transition_in: cut
- status: animated
- blueprint: kinetic-type-beats
- rules: kinetic-beat-slam, gradient-text-sweep
- src: compositions/frames/05-prova.html

O núcleo do manifesto, punchy. A frase que define o produto, mais o princípio que elimina alucinação.

**Shot sequence** (Layout: centered stacked payoff)
- Scene 1 (0.0–2.2s): "Uma conversa." slam-in (kinetic-beat-slam) near-white; então "Não um painel." bate abaixo com uma entrada distinta (side-snap + micro-shake que assenta limpo) — a negação com voltagem.
- Scene 2 (2.2–3.6s): a dupla encolhe para o topo; abre o centro.
- Scene 3 (3.6–5.0s): linha menor com gradient-text-sweep teal — "A IA interpreta. Nunca inventa." — assenta sólida. Hold.

## Frame 6 — Fecho / CTA

- scene: Lockup calmo do ZappFlow com a assinatura "Converse com o seu negócio."
- duration: 4s
- transition_in: crossfade
- status: animated
- blueprint: titlecard-reveal
- rules: ambient-glow-bloom, gradient-text-sweep
- src: compositions/frames/06-cta.html

Beat de respiro. Um movimento contido, depois still hold. A marca segurada com a chamada.

**Shot sequence** (Layout: centered mark + wordmark + tagline + pill CTA)
- Scene 1 (0.0–1.6s): o "Z" mark + wordmark "ZappFlow OS" fazem slide-up crossfade ao centro sobre navy, com anéis concêntricos teal muito suaves e glow-bloom atrás.
- Scene 2 (1.6–2.8s): a tagline "Converse com o seu negócio." assenta abaixo, com um gradient-text-sweep teal→azul cruzando uma vez.
- Scene 3 (2.8–4.0s): um pill CTA sólido teal "zappflow.ai" (placeholder) faz spring-pop discreto; still hold até o fim.

## Video direction

- **Tom geral:** AI-OS keynote — calmo, confiante, tech-premium. O movimento performa a mensagem (nunca "respira" à toa). Cada seam herda o vetor do anterior: o fluxo teal→azul é o "fio" que atravessa o filme.
- **Ground:** navy profundo (#081320) em todos os frames, com glow radial sutil para #0D1A2B. Nunca fundo claro.
- **Cor:** teal (#13D8C7) carrega o acento; azul (#2563F3) é o parceiro de fluxo; laranja (#FFB133) é faísca rara (no máximo um destaque pequeno por frame — reservado para o mark e um toque no CTA). Headlines near-white; corpo cinza-frio.
- **Tipografia:** Space Grotesk (display/numerais/chrome, eyebrows uppercase 0.14em) + Inter (corpo). Sem itálico, sem headline teal.
- **Motion doctrine:** stagger de grupo ≤ 0.5s (uma batida); timelines pausadas e seek-safe; sem `repeat:-1`; sem transições CSS em elementos animados. O motivo de fluxo (linhas teal→azul→laranja) só aparece em momentos de marca (frames 1, 3, 6 e a conexão do 4).
- **Seams:** cortes secos nos beats tipográficos (1→2 crossfade suave; 2→3 crossfade; 3→4 crossfade; 4→5 corte; 5→6 crossfade). Fundo do #root opaco (navy) para não haver flash branco nos crossfades.
- **Silencioso:** sem narração e sem trilha neste teste — a tipografia cinética carrega o ritmo. Pace as revelações ao longo de toda a duração de cada frame (não front-load).
