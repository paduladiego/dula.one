# Plano de Implementação e Refatoração Arquitetural — `https://dula.one` (`/`, `/comecar/`, `/visual/`, `/projetos/` e `404`)

## 1. Objetivo Estratégico
Evoluir o ecossistema web estático da **Dula.One** — abrangendo a **Home imersiva (`https://dula.one/`)**, a **Página Funil Single-CTA (`/comecar/`)**, a **Vitrine Visual (`/visual/`)**, a página de **Serviços Ofertados + Portfólio (`/projetos/`)** e a **Página `404` interativa** — para uma arquitetura unificada em **Engenharia Front-End Orientada a Objetos (OOP/SOLID/CQS)**, **Zero Inline CSS**, **Internacionalização Multi-Idioma (`/`, `/en/`, `/es/`, `/comecar/*`, `/visual/*` e `/projetos/*`)**, **Interações e Animações Imersivas em GPU inspiradas em `reactbits.dev`** e **Conformidade Integral em Performance Google (Core Web Vitals), SEO/GEO, Acessibilidade (WCAG 2.2 AA) e LGPD (GA4 `G-LZFS6811MH` + Clarity `xnmi1497iy`)**.

> **Status Atual: Concluído e Publicado em Produção (2026-12-06)** — Ecossistema no ar em `https://dula.one/` na Hostinger com **`40/40` testes aprovados** e **PageSpeed Insights Desktop `100/100/100/100` (`2/2` Navegação Agêntica) / Mobile `99/100/100/100` (`2/2` Navegação Agêntica)**.
> - **Regra `PT-BR First` + Fallback Automático:** Para evoluções futuras, todo ajuste é construído e validado primeiro em **`PT-BR`** (`pt-BR.json`) com fallback automático para `en.json` e `es.json` até a sincronização final.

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
6. **Fechamento Multi-Idioma `EN`/`ES` (Milestone 11 — Concluída), Expansão do Portfólio (Milestone 12 — Concluída), Páginas Funil & 404 (Milestone 13 — 3/4 Entregas Técnicas Prontas) e Homologação em Produção (`00_Dist/`) (Milestone 14 — Concluída):**
   - Tradução integral de 100% do site em `en.json` e `es.json` com trava de paridade total e zero resquícios PT (Milestone 11); expansão do catálogo público para 34 projetos (`NE.ON(E) PONG ARCADE`, `WhatsLink.me`, `Kizuna 2026` + `NewDreams` Studio™, `Fracta` e `Duszt iinocKids Manager`) em `PT`/`EN`/`ES` (Milestone 12); página funil `/comecar/` e página `404.html` interativa (Milestone 13, restando apenas o guia interno opcional `00_DevInfo/B2B-OUTREACH-FUNNEL.md`); e suíte `40/40` + `00_Dist/` enxuto (`283` arquivos estáticos + `13` rotas) homologado e publicado na Hostinger (Milestone 14).
7. **Vitrine Visual (`/visual/`), Lente Dupla (`Engenharia | Visual`) e ADR-003 (Milestone 15 — Concluída):**
   - Construção de `src/visual.html` + `src/styles/visual.css` + `VisualShowcaseRepository.js` + `VisualShowcaseView.js` + `VisualLightboxController.js` com 11 peças reais, fachada YouTube sob clique (`WXmMPx1fg5U` em `Kizuna 2026`), seletor `.lens-switcher`, faixa visual na Home e manifesto dinâmico automático em `scripts/lib/visualManifestBuilder.mjs` (ADR-003).

---

## 3. Árvore de Diretórios Alvo da Refatoração

> **Nota de Governança:** A estrutura abaixo reflete a arquitetura consolidada em produção (2026-12-06); apenas `00_DevInfo/B2B-OUTREACH-FUNNEL.md` permanece opcional para pós-lançamento.

```text
DulaOne/
├── 00_DevInfo/
│   ├── Assets/
│   ├── INFRASTRUCTURE.md
│   ├── INFRASTRUCTURE-LANDING.md
│   ├── FileMap.md
│   ├── TASKS.md
│   ├── PLAN.md
│   ├── B2B-OUTREACH-FUNNEL.md                    *(opcional — guia interno de prospeccao e links ?foco=...)*
│   └── dossi_institucional_servi_os_e_portf_lio_dula_one.md
├── 00_Dist/                                      # Pacote publicado em producao (283 ativos podados + 13 rotas + SEO + .htaccess)
│   ├── index.html                                # Home PT + en/index.html + es/index.html + 404.html + robots.txt + sitemap.xml + .htaccess
│   ├── comecar/                                  # Pagina Funil PT + en/index.html + es/index.html + .htaccess
│   ├── visual/                                   # Vitrine Visual PT + en/index.html + es/index.html + .htaccess
│   └── projetos/                                 # Projetos PT + en/index.html + es/index.html + .htaccess
├── scripts/
│   ├── lib/
│   │   ├── i18nPrerender.mjs                     # Motor compartilhado de pre-renderizacao PT/EN/ES (Home, Funil, Visual, Projetos e 404)
│   │   ├── seoFilesGenerator.mjs                 # Gerador compartilhado de robots.txt e sitemap.xml multi-idioma (12 rotas canonicas)
│   │   └── visualManifestBuilder.mjs             # Fonte Unica (ADR-003): gera manifesto /visual/ e sincroniza capas
│   ├── devServer.mjs                             # Servidor HTTP local servindo /, /en/, /es/, /comecar/*, /visual/*, /projetos/* e 404
│   ├── syncAssets.mjs                            # Sincronizacao deterministica de ativos fixos + aditiva de /visual/
│   └── build.mjs                                 # Limpeza, poda seletiva de ativos, pre-renderizacao PT/EN/ES, SEO e .htaccess
├── src/
│   ├── 404.html                                  # Pagina 404 interativa em Canvas 2D (PT/EN/ES)
│   ├── home.html                                 # Nova Home oficial compartilhando tokens e js
│   ├── funnel.html                               # Pagina Funil Single-CTA para divulgacao comercial (/comecar/)
│   ├── visual.html                               # Vitrine Visual 90% Visual-First (/visual/)
│   ├── index.html                                # Vitrine /projetos/ com zero inline CSS, Servicos Rapidos e data-i18n
│   ├── assets/
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── home.css                              # Grid 5/4 colunas, trilha circular, subgrid e hero da Home
│   │   ├── projects.css                          # Camada editorial dedicada de /projetos/
│   │   ├── funnel.css                            # Layout de conversao direta da Pagina Funil (/comecar/)
│   │   ├── visual.css                            # Vitrine Visual /visual/ e Lightbox <dialog>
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
│       │   ├── PortfolioRepository.js            # Metadados sanitizados dos 34 projetos, metodo e stack
│       │   ├── visualGalleryManifest.json        # Manifesto automatico de midias e dimensoes de /visual/ (ADR-003)
│       │   └── VisualShowcaseRepository.js       # Metadados neutros das 11 pecas de /visual/
│       ├── i18n/
│       │   ├── I18nService.js                    # Resolucao de rota, traducao DOM/WA e fallback PT-BR
│       │   └── translations/
│       │       ├── pt-BR.json                    # Dicionario-mestre completo (Home + Funil + Visual + Projetos + 404)
│       │       ├── en.json                       # Traducao completa em Ingles (paridade 100%)
│       │       └── es.json                       # Traducao completa em Espanhol (paridade 100%)
│       ├── portfolio/
│       │   ├── PortfolioQueryService.js          # Consultas puras CQS de filtro, busca e contagens
│       │   ├── PortfolioCatalogView.js           # Cards em DocumentFragment, chips, busca INP-safe e ?foco=
│       │   └── CaseDialogController.js           # Controlador OOP do modal nativo <dialog>
│       ├── navigation/
│       │   └── HeaderController.js               # Menu mobile acessivel e seletor PT/EN/ES
│       ├── funnel/
│       │   ├── FunnelPageView.js                 # Visao OOP da Pagina Funil (/comecar/) e provas por ?foco=...
│       │   └── QuickWinFunnelController.js       # Servicos Rapidos, diagnostico em 3 cliques e ?foco=...
│       ├── visual/
│       │   ├── VisualLightboxController.js       # Controlador OOP do Lightbox <dialog> (galeria, scroll integral e YouTube)
│       │   └── VisualShowcaseView.js             # Filtros (?formato= / ?item=), capas dinamicas e abertura do Lightbox
│       ├── effects/
│       │   ├── MotionEffectsController.js        # SpotlightCard delegado, CTAs magneticos e ScrollReveal
│       │   ├── CosmicBackdropCanvas.js           # Canvas cosmico pos-LCP na Hero da Home com auto-pausa
│       │   ├── NotFoundSceneController.js        # Campo gravitacional 2D e recuperacao de rotas na pagina 404
│       │   └── CounterAnimator.js                # Animacao de indicadores via IntersectionObserver
│       ├── telemetry/
│       │   ├── ConsentManager.js                 # Gestao LGPD (GA4/Clarity explicitos), Consent Mode v2 e persistencia
│       │   └── TelemetryService.js               # GA4 G-LZFS6811MH + Clarity xnmi1497iy nao-bloqueantes
│       └── app.js                                # Composition Root com carregamento dinamico sob demanda (import())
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
