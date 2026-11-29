# Plano de Implementação e Refatoração Arquitetural — `https://dula.one` e `https://dula.one/projetos`

## 1. Objetivo Estratégico
Evoluir o ecossistema web estático da **Dula.One** — abrangendo a página de **Serviços Ofertados + Portfólio (`https://dula.one/projetos/`)** e a **nova Home imersiva (`https://dula.one/`)** — para uma arquitetura unificada em **Engenharia Front-End Orientada a Objetos (OOP/SOLID/CQS)**, **Zero Inline CSS**, **Internacionalização Multi-Idioma (`/`, `/en/`, `/es/` e `/projetos/`, `/projetos/en/`, `/projetos/es/`)**, **Interações e Animações Imersivas em GPU inspiradas em `reactbits.dev`** e **Conformidade Integral em Performance Google (Core Web Vitals), SEO/GEO, Acessibilidade (WCAG 2.2 AA) e LGPD (GA4 `G-LZFS6811MH` + Clarity `xnmi1497iy`)**.

> **Regras de Governança Ativas:**
> 1. O pacote de produção `00_Dist/` permanece desativado durante a evolução e só será gerado mediante comando explícito do usuário (Milestone 13).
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
4. **Replicação da Home (`https://dula.one/`) 100% em `PT-BR` (Milestone 9 — Próxima):**
   - Mapeamento fiel da Home em produção livre de WordPress/Elementor (`src/home.html` + `src/styles/home.css`) compartilhando tokens, `.glass`, `app.js`, LGPD, telemetria e registro inicial 100% em `pt-BR.json` (com rotas `/en/` e `/es/` da Home herdando `pt-BR` por fallback até a Milestone 11).
5. **Toque Final Unificado — Animações GPU `reactbits.dev`, Performance Google e WCAG 2.2 AA (Milestone 10):**
   - Aplicação conjunta em **Home + `/projetos/`** das micro-interações GPU (`SpotlightCard`, `ShinyText`, `GlareHover` + na Home *Aurora / Particles / Beams*, *BlurText / SplitText* sem atrasar LCP e *Magnetic Buttons*), seguida da otimização única de fontes/Core Web Vitals (`LCP`, `CLS = 0`, `INP`) e auditoria WCAG 2.2 AA.
6. **Fechamento Final Multi-Idioma `EN`/`ES`, Prospecção B2B e Homologação (`00_Dist/`) (Milestones 11, 12 e 13):**
   - Tradução única e final de 100% do site congelado (`Home + /projetos/`) em `en.json` e `es.json` com trava de paridade total (Milestone 11), guia interno B2B `00_DevInfo/B2B-OUTREACH-FUNNEL.md` (Milestone 12) e suíte final + homologação em 5 resoluções + `00_Dist/` somente sob comando explícito (Milestone 13).

---

## 3. Árvore de Diretórios Alvo da Refatoração

> **Nota de Governança:** Caminhos marcados com `*(planejado)*` serão implementados progressivamente nos Milestones 5 a 12 de `00_DevInfo/TASKS.md`, sem gerar `00_Dist/` até autorização explícita.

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
│   └── projetos/                                 *(planejado — Projetos PT + en/index.html + es/index.html + .htaccess)*
├── scripts/
│   ├── lib/
│   │   └── i18nPrerender.mjs                     *(planejado — motor compartilhado de pre-renderizacao PT/EN/ES)*
│   ├── devServer.mjs                             *(em atualizacao planejada para rotas Home e /projetos/ em PT/EN/ES)*
│   ├── syncAssets.mjs
│   └── build.mjs                                 *(em atualizacao planejada para pre-renderizacao estatica PT/EN/ES)*
├── src/
│   ├── home.html                                 *(planejado — Milestone 10: nova Home imersiva compartilhando tokens e js)*
│   ├── index.html                                *(refatoracao planejada: /projetos/ com zero inline CSS + #quick-wins + data-i18n)*
│   ├── assets/
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── home.css                              *(planejado — Milestone 10: layout e camadas imersivas exclusivas da Home)*
│   │   └── effects.css                           *(planejado — SpotlightCard, ShinyText, GlareHover, BlurText, Magnetic, Lang e LGPD)*
│   └── js/                                       *(planejado — substitui src/scripts/ com separacao OOP por assunto)*
│       ├── core/                                 *(planejado)*
│       │   ├── EventBus.js                       *(planejado — comunicacao desacoplada entre dominios)*
│       │   └── DomSanitizer.js                   *(planejado — criacao segura de nos DOM, NewDreams bicolor e validacao de URLs)*
│       ├── data/                                 *(planejado)*
│       │   ├── BrandRepository.js                *(planejado — canais, redes e configuracoes institucionais)*
│       │   ├── QuickWinsRepository.js            *(planejado — ofertas rapidas, valores estaveis de foco e casos relacionados)*
│       │   ├── ServicesRepository.js             *(planejado — metadados estruturais dos 6 pilares de servicos)*
│       │   └── PortfolioRepository.js            *(planejado — metadados estruturais sanitizados dos 25 projetos, metodo e stack)*
│       ├── i18n/                                 *(planejado)*
│       │   ├── I18nService.js                    *(planejado — motor de resolucao de rota, traducao DOM e metadados)*
│       │   └── translations/                     *(planejado)*
│       │       ├── pt-BR.json                    *(planejado — dicionario-mestre criado na Milestone 6 e expandido na M10)*
│       │       ├── en.json                       *(planejado — paridade 100% na Milestone 7 e expandido na M10)*
│       │       └── es.json                       *(planejado — paridade 100% na Milestone 7 e expandido na M10)*
│       ├── portfolio/                            *(planejado)*
│       │   ├── PortfolioQueryService.js          *(planejado — consultas puras CQS de filtro, busca e contagens)*
│       │   ├── PortfolioCatalogView.js           *(planejado — componentes reutilizaveis de cards e filtros)*
│       │   └── CaseDialogController.js           *(planejado — controlador OOP do modal nativo <dialog>)*
│       ├── navigation/                           *(planejado)*
│       │   └── HeaderController.js               *(planejado — menu mobile acessivel e seletor PT/EN/ES preservando ?foco=)*
│       ├── funnel/                               *(planejado)*
│       │   └── QuickWinFunnelController.js       *(planejado — Sprints Quick Wins, seletor 3 cliques e modo funil ?foco=...)*
│       ├── effects/                              *(planejado)*
│       │   ├── SpotlightCardEffect.js            *(planejado — efeito SpotlightCard estilo reactbits.dev em GPU)*
│       │   ├── CosmicCanvasEffect.js             *(planejado — Milestone 10: Aurora/Particles/Beams nativo leve para a Home)*
│       │   ├── KineticTextEffect.js              *(planejado — Milestone 10: BlurText/SplitText GPU respeitando LCP e reduced-motion)*
│       │   ├── MagneticButtonEffect.js           *(planejado — Milestone 10: micro-atracao sutil em CTAs desktop)*
│       │   └── CounterAnimator.js                *(planejado — animacao de indicadores via IntersectionObserver)*
│       ├── telemetry/                            *(planejado)*
│       │   ├── ConsentManager.js                 *(planejado — gestao LGPD, Consent Mode v2 e persistencia)*
│       │   └── TelemetryService.js               *(planejado — GA4 G-LZFS6811MH + Clarity xnmi1497iy nao-bloqueantes)*
│       └── app.js                                *(planejado — Composition Root compartilhado entre Home e /projetos/)*
└── tests/
    ├── portfolioQuery.test.mjs
    ├── buildIntegrity.test.mjs
    ├── ndaCompliance.test.mjs                    *(planejado — varredura recursiva proibindo nomes sob NDA em src/ e 00_Dist/)*
    ├── i18nParity.test.mjs                       *(planejado — paridade total de traducoes PT/EN/ES na Home e em /projetos/)*
    └── htmlStandards.test.mjs                    *(planejado — garantia automatizada de zero style inline, piso de fonte e a11y)*
```
