---
format: 1080x1920
duration: 44s
message: "5 erros derrubam a maioria das empresas — e cada um tem solução na tela."
arc: Hook → 5 erros (dor → sinal → solução na tela) → Provocação → CTA
audience: donos de empresa e gestores
mode: autonomous
music: none
language: pt
---

## Frame 1 — Hook

- scene: "5 erros derrubam a maioria das empresas. E os sinais aparecem meses antes."
- duration: 5s
- transition_in: cut
- status: animated
- src: compositions/frames/01-hook.html

Abre em tom de alerta (coral), anuncia os 5 erros e promete a virada: cada um tem solução visível na tela.

## Frame 2 — Erro 01 · Sem planejamento

- scene: "Administrar sem planejamento" → Dashboard com insight da IA e ação recomendada
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/02-e1.html

Dor: trabalha muito, não sabe onde quer chegar. Solução: a IA lê os dados e aponta a direção (anel no painel de insight).

## Frame 3 — Erro 02 · Misturar PF com PJ

- scene: "Misturar o dinheiro da empresa com o pessoal" → Caixa (caixa / a receber / a pagar)
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/03-e2.html

Dor: 60% dos MEIs misturam finanças (Sebrae); vende e nunca forma capital de giro. Solução: caixa separado — fiado não é caixa até cair na mão.

## Frame 4 — Erro 03 · Faturamento ≠ lucro

- scene: "Confundir faturamento com lucro" → Precificação (custo real da nota → margem)
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/04-e3.html

Dor: quanto mais vende, mais precisa de dinheiro. Solução: margem real e preço sugerido, produto a produto.

## Frame 5 — Erro 04 · Esperar o cliente aparecer

- scene: "Esperar o cliente aparecer" → Atendimento (funil com etapas, SLA, IA atendendo)
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/05-e4.html

Dor: vendas caem devagar e a culpa vai para o mercado. Solução: processo comercial com etapas, SLA e IA respondendo em segundos.

## Frame 6 — Erro 05 · Ver só quando o caixa acaba

- scene: "Só perceber quando o caixa acaba" → Revenue Intelligence (receita em risco + Diretor IA)
- duration: 5.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/06-e5.html

Dor: todos ocupados, ninguém prova o que melhora o resultado. Solução: receita em risco, alerta e responsável — meses antes do extrato.

## Frame 7 — Provocação

- scene: "Até quando você vai chamar de persistência o que é falta de controle?"
- duration: 6s
- transition_in: cut
- status: animated
- src: compositions/frames/07-provocacao.html

A reflexão que fecha o cerco, virando em "Os sinais estão na tela. Basta olhar."

## Frame 8 — CTA

- scene: "5 erros. 1 sistema que resolve todos." + lockup + Comece agora + URL
- duration: 5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/08-cta.html

Fecho com o lockup ZappFlow e o pill com zapflowia.tesseractauto.com.br (completa, sem truncar).

## Video direction

- **Formato:** 9:16 (1080×1920). Nada truncado — textos quebram em linhas. As telas aparecem INTEIRAS na moldura de navegador; a legibilidade vem do push-in + anel teal + chip grande.
- **Arco emocional por frame:** a dor entra em coral (#f56c78) sobre um fundo levemente arroxeado; na virada ("→ A solução no ZappFlow") um wash teal floresce por baixo e a prova aparece na tela. Dor → alívio, cinco vezes.
- **Cor:** coral marca o erro e o sinal; teal (#13D8C7) marca a solução e os anéis; azul (#2563F3) é anel secundário; laranja (#FFB133) aparece só na provocação.
- **Tipografia:** Space Grotesk (títulos/chrome) + Inter (corpo/sinais).
- **Motion:** timelines pausadas, seek-safe (fromTo), sem repeat:-1, sem transição CSS em animados; push-in ~scale 1→1.09 com origin no ponto-chave.
- **Dados:** a estatística dos 60% é atribuída ao Sebrae na própria tela. Valores nas telas vêm dos screenshots. Nada inventado.
- **Silencioso:** sem narração/trilha.
