# Plano de Implementação e Refatoração Arquitetural — `https://dula.one` e `https://dula.one/projetos`

## 1. Objetivo Estratégico
Evoluir o ecossistema web estático da **Dula.One** — abrangendo a página de **Serviços Ofertados + Portfólio (`https://dula.one/projetos/`)** e a **nova Home imersiva (`https://dula.one/`)** — para uma arquitetura unificada em **Engenharia Front-End Orientada a Objetos (OOP/SOLID/CQS)**, **Zero Inline CSS**, **Internacionalização Multi-Idioma (`/`, `/en/`, `/es/` e `/projetos/`, `/projetos/en/`, `/projetos/es/`)**, **Interações e Animações Imersivas em GPU inspiradas em `reactbits.dev`** e **Conformidade Integral em Performance Google (Core Web Vitals), SEO/GEO, Acessibilidade (WCAG 2.2 AA) e LGPD (GA4 `G-LZFS6811MH` + Clarity `xnmi1497iy`)**.

> **Regras de Governança Ativas:**
> 1. O pacote de produção `00_Dist/` permanece desativado durante a evolução e só será gerado mediante comando explícito do usuário (Milestone 14).
> 2. **Regra `PT-BR First` + Fallback Automático:** Toda evolução (incluindo a nova Home) é construída, polida e concluída **100% em `PT-BR`** primeiro (`pt-BR.json`). Na ausência de chaves traduzidas em `en.json` ou `es.json`, o sistema herda automaticamente o original `pt-BR.json`; o fechamento completo das traduções `EN`/`ES` ocorre apenas na Milestone 11 após o site inteiro estar finalizado.

---

## 2. Pilares da Refatoração Planejada (Ordem Livre de Retrabalho)

1. **Base Visual, Ergonomia Tipográfica, Zero Inline CSS & Estrutura de Serviços Rápidos (Milestone 5 — Concluída):**
   - Expansão lateral do container principal até `1680px` (`90vw` / `88vw`) e revisão da escala tipográfica para leitura humana (`16px–18px` em textos e `14px` em badges).
   - Zero `style="..."` no HTML, grafia bicolor oficial `NewDreams` (`#00d4ff` + `#ff245c`) e estrutura completa de `#servicos-rapidos` + `#lgpd-consent-bar`.
2. **NDA Zero-Leak, Novos Projetos & Arquitetura `src/js/` OOP já `i18n-ready` (Milestone 6 — Concluída):**
   - Remoção integral de marcas sob NDA (`Alpha Color`, `Nals`, `Syphra`, `JJJ Air Software`, `ACESYS`) e ocultação nominal de empregadores prévios mantendo cases e indicadores como trajetória da liderança, com adição de `Somos Oranges`, `iinoc’ia`, `Aya Collection (Pedido Fácil)` e `Rosimere Pereira`.
   - Núcleo `core/`, repositórios neutros `data/`, dicionário-mestre `pt-BR.json`, camadas OOP `portfolio/` e `navigation/`, funil `?foco=...` + diagnóstico de 3 cliques (`QuickWinFunnelController`) e Composition Root `src/js/app.js`.
3. **Infraestrutura Multi-Idioma, Pré-Renderização, SEO/GEO & Fallback `PT-BR` + LGPD/Telemetria (Milestones 7 e 8 — Concluídas):**
   - Motor compartilhado `scripts/lib/i18nPrerender.mjs` plugado no `devServer.mjs` e `build.mjs`, com `I18nService` herdando automaticamente `pt-BR.json` quando chaves ou idiomas estiverem ausentes, além de `hreflang`, `canonical`, Open Graph e JSON-LD `@graph`.
   - `ConsentManager` + Consent Mode v2 (`denied` por padrão) + GA4 (`G-LZFS6811MH`) e Clarity (`xnmi1497iy`) carregados pós-LCP via `EventBus`.
4. **Replicação da Home (`https://dula.one/`) 100% em `PT-BR` (Milestone 9 — Concluída):**
   - Mapeamento fiel da Home em produção livre de WordPress/Elementor (`src/home.html` + `src/styles/home.css`) compartilhando tokens, `.glass`, `app.js`, LGPD, telemetria e registro inicial 100% em `pt-BR.json` (com rotas `/en/` e `/es/` da Home herdando `pt-BR` por fallback até a Milestone 11).
5. **Toque Final Unificado — Animações GPU `reactbits.dev`, Performance Google e WCAG 2.2 AA (Milestone 10 — Concluída):**
   - Aplicação conjunta em **Home + `/projetos/`** das micro-interações GPU (`SpotlightCard`, `ShinyText`, `GlareHover` + trilha pontilhada animada esquerda-direita, *CosmicBackdropCanvas* pós-LCP e *Magnetic Buttons*), otimização unificada de fontes/Core Web Vitals (`LCP`, `CLS`, `INP`) e auditoria WCAG 2.2 AA.
6. **Fechamento Final Multi-Idioma `EN`/`ES` (Milestone 11 — Concluída), Expansão do Portfólio (Milestone 12 — Concluída), Páginas Funil & Prospecção B2B (Milestone 13) e Homologação (`00_Dist/`) (Milestone 14):**
   - Tradução única e final de 100% do site congelado (`Home + /projetos/`) em `en.json` e `es.json` com trava de paridade total (Milestone 11); expansão do catálogo público com os novos projetos autorizados (`NE.ON(E) PONG ARCADE`, `WhatsLink.me`, `Kizuna 2026` + `NewDreams` Studio™ e `Fracta`) em `PT`/`EN`/`ES` (Milestone 12); páginas funil dedicadas para divulgação comercial + guia interno B2B `00_DevInfo/B2B-OUTREACH-FUNNEL.md` (Milestone 13); e suíte final + homologação em 5 resoluções + `00_Dist/` somente sob comando explícito (Milestone 14).

---

## 3. Árvore de Diretórios Alvo da Refatoração

> **Nota de Governança:** Caminhos marcados com `*(planejado)*` serão implementados progressivamente nos Milestones 5 a 13 de `00_DevInfo/TASKS.md`, sem gerar `00_Dist/` até autorização explícita.

```text
DulaOne/
├── 00_DevInfo/
│   ├── Assets/
│   ├── INFRASTRUCTURE.md
│   ├── INFRASTRUCTURE-LANDING.md
│   ├── FileMap.md
│   ├── TASKS.md
│   ├── PLAN.md
│   ├── B2B-OUTREACH-FUNNEL.md                    *(planejado — guia interno de prospeccao e links ?foco=...)*
│   └── dossi_institucional_servi_os_e_portf_lio_dula_one.md
├── 00_Dist/                                      *(planejado — gerado somente quando autorizado pelo usuario)*
│   ├── index.html                                *(planejado — Home PT + en/index.html + es/index.html)*
│   ├── comecar/                                  *(planejado — Pagina Funil PT + en/index.html + es/index.html + .htaccess)*
│   └── projetos/                                 *(planejado — Projetos PT + en/index.html + es/index.html + .htaccess)*
├── scripts/
│   ├── lib/
│   │   └── i18nPrerender.mjs                     # Motor compartilhado de pre-renderizacao PT/EN/ES (Home, Funil e /projetos/)
│   ├── devServer.mjs                             # Servidor HTTP local servindo /, /en/, /es/, /comecar/* e /projetos/*
│   ├── syncAssets.mjs
│   └── build.mjs                                 # Limpeza, pre-renderizacao estatica PT/EN/ES e .htaccess
├── src/
│   ├── 404.html                                  # Pagina 404 interativa em Canvas 2D (PT/EN/ES)
│   ├── home.html                                 # Nova Home oficial (PT-BR First) compartilhando tokens e js
│   ├── funnel.html                               # Pagina Funil Single-CTA para divulgacao comercial (/comecar/)
│   ├── index.html                                # Vitrine /projetos/ com zero inline CSS, Servicos Rapidos e data-i18n
│   ├── assets/
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── home.css                              # Grid 5/4 colunas, trilha circular, subgrid e hero da Home
│   │   ├── funnel.css                            # Layout de conversao direta da Pagina Funil (/comecar/)
│   │   ├── notfound.css                          # Palco Canvas 2D e cartao .glass da pagina 404
│   │   └── effects.css                           # SpotlightCard, ShinyText, GlareHover, feixe pontilhado, reveal e reduced-motion
│   └── js/
│       ├── core/
│       │   ├── EventBus.js                       # Barramento desacoplado entre UI, funil, i18n e telemetria
│       │   └── DomSanitizer.js                   # Criacao segura de DOM, NewDreams bicolor e validacao de URLs
│       ├── data/
│       │   ├── BrandRepository.js                # Canais, redes e configuracoes institucionais
│       │   ├── QuickWinsRepository.js            # Ofertas rapidas, slugs ?foco=... e casos relacionados
│       │   ├── ServicesRepository.js             # Metadados estruturais dos 6 pilares de servicos
│       │   └── PortfolioRepository.js            # Metadados sanitizados dos 33 projetos, metodo e stack
│       ├── i18n/
│       │   ├── I18nService.js                    # Resolucao de rota, traducao DOM/WA e fallback PT-BR
│       │   └── translations/
│       │       ├── pt-BR.json                    # Dicionario-mestre completo (Home + /projetos/)
│       │       ├── en.json                       # Traducao completa em Ingles (Home + /projetos/, paridade 100%)
│       │       └── es.json                       # Traducao completa em Espanhol (Home + /projetos/, paridade 100%)
│       ├── portfolio/
│       │   ├── PortfolioQueryService.js          # Consultas puras CQS de filtro, busca e contagens
│       │   ├── PortfolioCatalogView.js           # Cards em DocumentFragment, chips, busca INP-safe e ?foco=
│       │   └── CaseDialogController.js           # Controlador OOP do modal nativo <dialog>
│       ├── navigation/
│       │   └── HeaderController.js               # Menu mobile acessivel e seletor PT/EN/ES
│       ├── funnel/
│       │   ├── FunnelPageView.js                 # Visao OOP da Pagina Funil (/comecar/) e provas por ?foco=...
│       │   └── QuickWinFunnelController.js       # Servicos Rapidos, diagnostico em 3 cliques e ?foco=...
│       ├── effects/
│       │   ├── MotionEffectsController.js        # SpotlightCard delegado, CTAs magneticos e ScrollReveal
│       │   ├── CosmicBackdropCanvas.js           # Canvas cosmico pos-LCP na Hero da Home com auto-pausa
│       │   └── CounterAnimator.js                # Animacao de indicadores via IntersectionObserver
│       ├── telemetry/
│       │   ├── ConsentManager.js                 # Gestao LGPD, Consent Mode v2 e persistencia
│       │   └── TelemetryService.js               # GA4 G-LZFS6811MH + Clarity xnmi1497iy nao-bloqueantes
│       └── app.js                                # Composition Root compartilhado entre Home e /projetos/
└── tests/
    ├── portfolioQuery.test.mjs
    ├── buildIntegrity.test.mjs
    ├── ndaCompliance.test.mjs
    ├── i18nParity.test.mjs
    ├── htmlStandards.test.mjs
    ├── telemetryConsent.test.mjs
    ├── motionEffects.test.mjs
    ├── cwvPerformance.test.mjs
    └── a11yAndBudget.test.mjs
```
