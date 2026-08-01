---
format: 1080x1920
duration: 31s
message: "Não é mais um sistema — é o único que pensa pelo seu negócio."
arc: Dor → Dores ampliadas → Virada → Tour (telas reais) → Só solução → CTA
audience: donos de empresa e gestores (varejo, clínica, serviços)
mode: autonomous
music: none
language: pt
---

## Frame 1 — Dor (hook)

- scene: Abre na dor — "Seu negócio está perdendo dinheiro. Agora."
- duration: 4s
- transition_in: cut
- status: animated
- src: compositions/frames/01-dor.html

Hook seco sobre navy. Tipografia grande empilhada; a palavra "dinheiro" recebe o acento teal→laranja.

## Frame 2 — Dores ampliadas

- scene: Três dores batendo — leads frios, caixa no escuro, decisão no achismo
- duration: 5s
- transition_in: cut
- status: animated
- src: compositions/frames/02-dores.html

kinetic-beat-slam: "Leads esfriando no WhatsApp." / "Caixa no escuro." / "Decisão no achismo." → fecha "Enquanto você administra telas."

## Frame 3 — A virada

- scene: "E se o seu negócio tivesse um Diretor de IA?" + o Z do ZappFlow desenha
- duration: 3.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/03-virada.html

A pergunta que vira a chave; o "Z" de fluxo teal→azul→laranja desenha e trava.

## Frame 4 — Por dentro: Atendimento

- scene: Tela real do Atendimento (Kanban + WhatsApp) com push-in e destaque na coluna "IA Atendendo"
- duration: 4.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/04-atendimento.html

Screenshot real em moldura de navegador (inteiro), push-in rumo à coluna "IA Atendendo", anel teal + chip "IA atende e qualifica · 24/7". Caption: "Cada lead respondido na hora."

## Frame 5 — Por dentro: Revenue Intelligence

- scene: Tela real do Revenue Intelligence — R$ em risco + Diretor Executivo IA
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/05-revenue.html

A estrela. Screenshot real inteiro, push-in no card "RECEITA EM RISCO R$ 117" e no painel "Diretor Executivo IA", anel teal + chip "R$ 117 em risco → recuperar". Caption: "O Diretor IA mostra onde você perde — e recupera."

## Frame 6 — Por dentro: Visão geral + verticais

- scene: Tela real do Dashboard (KPIs + BIG IDEA) + faixa de thumbnails das verticais
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/06-visao.html

Dashboard real inteiro, destaque em "Respostas da IA 81" + BIG IDEA (insight da IA), chip "81 respostas · próxima ação pronta". Abaixo, faixa de 3 thumbnails reais (Canais, Clínica, Balcão) com rótulos — "um núcleo, cada vertical". Caption: "Seus números e o próximo passo."

## Frame 7 — Só solução + CTA

- scene: Payoff "Não é mais um sistema" + lockup ZappFlow + Comece agora + URL
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/07-cta.html

Fecho: "Não é mais um sistema. É o único que pensa pelo seu negócio." → "Z" + "ZappFlow OS" + "Comece agora" + pill com zapflowia.tesseractauto.com.br (URL completa, sem truncar).

## Video direction

- **Formato:** 9:16 (1080×1920). Conteúdo dentro da moldura; textos nunca truncados (quebram em linhas). As telas reais aparecem INTEIRAS na moldura de navegador — a legibilidade do detalhe vem do push-in + anel + chip grande, não da leitura direta do texto miúdo da UI.
- **Tom:** AI-OS keynote, calmo e confiante; o fluxo teal→azul é o fio condutor. Ground navy profundo (#081320 → #0D1A2B), nunca claro.
- **Cor:** teal (#13D8C7) carrega o acento; azul (#2563F3) parceiro; laranja (#FFB133) faísca rara. Headlines near-white; corpo cinza-frio.
- **Tipografia:** Space Grotesk (display/chrome) + Inter (corpo/UI-chips).
- **Motion:** timelines pausadas, seek-safe (fromTo), sem repeat:-1, sem transição CSS em animados; stagger de grupo ≤0.5s; push-in ~scale 1→1.10 com transform-origin no ponto-chave.
- **Seams:** 1→2 corte; 2→3 crossfade; 3→4 crossfade; 4→5 crossfade; 5→6 crossfade; 6→7 crossfade. #root opaco navy (sem flash branco).
- **Silencioso:** sem narração/trilha.
