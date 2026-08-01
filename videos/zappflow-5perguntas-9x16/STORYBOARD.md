---
format: 1080x1920
duration: 40s
message: "5 perguntas revelam a saúde do negócio — e o ZappFlow responde todas."
arc: Hook → 5 perguntas (cada uma com a tela que responde) → Provocação → CTA
audience: donos de empresa e gestores
mode: autonomous
music: none
language: pt
---

## Frame 1 — Hook

- scene: "Você sabe o seu faturamento. Mas sabe responder isto?" → 5 perguntas
- duration: 4.5s
- transition_in: cut
- status: animated
- src: compositions/frames/01-hook.html

Abre com a distinção que dói: faturamento todo mundo sabe; saúde do negócio, quase ninguém. Anuncia as 5 perguntas.

## Frame 2 — Pergunta 01 · Quanto sobra

- scene: "Quanto realmente sobra depois de tudo?" + tela real do Caixa (caixa atual)
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/02-p1.html

Anel teal no card CAIXA ATUAL. Chip: "Faturamento não é lucro. Saldo no banco não é caixa livre."

## Frame 3 — Pergunta 02 · Fôlego

- scene: "Se as vendas caírem hoje, você sobrevive quanto tempo?" + projeção de caixa 13 semanas
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/03-p2.html

Anel teal na Projeção de caixa · 13 semanas. Chip: "13 semanas projetadas — fôlego de caixa, não achismo."

## Frame 4 — Pergunta 03 · O que dá lucro

- scene: "Quais produtos e clientes dão lucro?" + tela real de Precificação (custo real → margem)
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/04-p3.html

Anel teal nas colunas Margem/Sugerido. Chip: "Margem real, produto a produto."

## Frame 5 — Pergunta 04 · A perda invisível

- scene: "Quanto você perde sem enxergar?" + Revenue Intelligence · Fontes da perda
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/05-p4.html

Anel teal no painel FONTES DA PERDA. Chip: "Conversas abandonadas: R$ 101 — a perda não aparece no extrato."

## Frame 6 — Pergunta 05 · As 3 ações

- scene: "Quais 3 ações agora — quem e quando?" + Top 5 ações prioritárias com Delegar
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/06-p5.html

Anel teal em TOP 5 AÇÕES PRIORITÁRIAS (botões Delegar/Recuperar). Chip: "Prioridade, responsável e prazo."

## Frame 7 — Provocação

- scene: "Até quando você vai brincar de administrar?" — a pergunta que fecha o cerco
- duration: 5.5s
- transition_in: cut
- status: animated
- src: compositions/frames/07-provocacao.html

Tipografia grande, sem tela. "Comemorando faturamento sem saber onde o dinheiro escapa." → "Entre de verdade no jogo."

## Frame 8 — CTA

- scene: "5 perguntas. 1 lugar com as respostas." + lockup ZappFlow + Comece agora + URL
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/08-cta.html

Fecho: o ZappFlow como o lugar onde as 5 respostas existem + pill com zapflowia.tesseractauto.com.br (completa, sem truncar).

## Video direction

- **Formato:** 9:16 (1080×1920). Nada truncado — textos quebram em linhas. As telas reais aparecem INTEIRAS na moldura de navegador; a legibilidade vem do push-in + anel teal + chip grande.
- **Ritmo:** cada pergunta é um beat idêntico em estrutura (número → pergunta → tela → insight), criando repetição hipnótica que segura a retenção.
- **Tom:** confronto respeitoso — a pergunta cutuca, a tela resolve. Ground navy profundo (#081320 → #0D1A2B), nunca claro.
- **Cor:** teal (#13D8C7) carrega o acento e os anéis; azul (#2563F3) parceiro; laranja (#FFB133) marca o número da pergunta e a provocação. Headlines near-white.
- **Tipografia:** Space Grotesk (perguntas/chrome) + Inter (corpo/chips).
- **Motion:** timelines pausadas, seek-safe (fromTo), sem repeat:-1, sem transição CSS em animados; push-in ~scale 1→1.10 com origin no ponto-chave.
- **Números:** todo valor exibido vem da própria tela (13 semanas, R$ 101). Nada inventado.
- **Silencioso:** sem narração/trilha.
