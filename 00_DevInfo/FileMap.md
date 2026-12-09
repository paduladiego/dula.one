# Mapa de Arquivos — Dula.One (`/`, `/comecar/`, `/visual/`, `/projetos/` e `404`)

> **Regra de Fidelidade:** Este arquivo lista estritamente os diretórios e arquivos reais presentes no repositório (excluindo artefatos gerados dentro de `00_Dist/` e detalhes internos de skills/pacotes).

```text
DulaOne/
├── .agents/                                              # Skills locais de engenharia de UI, animacao e modern web guidance
├── 00_DevInfo/                                           # Governanca arquitetural, dossie de negocio e acervo de referencia
│   ├── Assets/                                           # Acervo oficial bruto extraido do WordPress e identidade visual
│   │   ├── assets/                                       # Exportacao do Elementor Kit (design-system-export.zip), fontes e WebPs
│   │   ├── Imagens/                                      # Imagens e icones originais de apoio e fontes editaveis
│   │   ├── Logos/                                        # Logotipos oficiais Dula.One em SVG e PNG + DocPalette.xml
│   │   ├── Videos/                                       # Loops de video espaciais (.webm / .mp4) da identidade visual
│   │   └── Visual/                                       # Capturas reais (.jpg) e artes vetoriais (.svg) da vitrine /visual/
│   ├── INFRASTRUCTURE.md                                 # Arquitetura estavel, camadas, seguranca, distribuicao Hostinger e ADRs
│   ├── INFRASTRUCTURE-LANDING.md                         # Tokens visuais oficiais de dula.one, .glass, a11y e Core Web Vitals
│   ├── FileMap.md                                        # Mapa navegavel dos arquivos reais presentes no repositorio
│   ├── TASKS.md                                          # Checklist humano de milestones e criterios de pronto (PT-BR)
│   ├── PLAN.md                                           # Blueprint estrategico e arquitetura de secoes de /projetos
│   └── dossi_institucional_servi_os_e_portf_lio_dula_one.md # Dossie oficial de servicos, metricas, credenciais e portfolio completo
├── scripts/                                              # Automacoes nativas Node.js (>= 22) sem dependencias externas
│   ├── lib/
│   │   ├── i18nPrerender.mjs                             # Motor compartilhado de pre-renderizacao PT/EN/ES + JSON-LD SEO/GEO (Home, Funil, Visual, Projetos e 404 — 13 rotas)
│   │   ├── seoFilesGenerator.mjs                         # Gerador compartilhado de robots.txt e sitemap.xml multi-idioma (12 rotas canonicas)
│   │   └── visualManifestBuilder.mjs                     # Fonte Unica (ADR-003): gera manifesto /visual/ e sincroniza capas em visual.html/home.html
│   ├── devServer.mjs                                     # Servidor HTTP local com /, /en/, /es/, /projetos/*, /visual/* e /comecar/* ao vivo
│   ├── syncAssets.mjs                                    # Copia deterministica de ativos fixos + sincronizacao aditiva de /visual/ para src/assets/
│   └── build.mjs                                         # Limpeza, poda seletiva de ativos (283 arquivos), pre-renderizacao (13 rotas), minificacao, SEO e .htaccess em 00_Dist/
├── src/                                                  # Codigo-fonte modular do ecossistema estatico Dula.One (/ e /projetos/)
│   ├── assets/                                           # Ativos de producao sincronizados
│   │   ├── backgrounds/                                  # Fundos espaciais (bg-hero-d.webp, bg-loop.webp) e fundos grafite engenharia (bg-engineering-minimal.webp, bg-engineering-minimal-mobile.webp)
│   │   ├── brand/                                        # Logos vetoriais e card social Open Graph (logo-dula-one.svg, logo-dula-one-mono.svg, favicon-dula.svg, og-dula-one.jpg)
│   │   ├── icons/                                        # 22 icones 3D neon/glass (.webp) de pilares, metodo, cases e canais
│   │   └── visual/                                       # Acervo dinamico (.webp/.jpg/.png/.svg) e subpastas dos 11 projetos da vitrine /visual/
│   ├── js/                                               # Arquitetura modular OOP/SOLID/CQS em ES Modules (i18n-ready)
│   │   ├── core/                                         # Nucleo compartilhado e seguranca DOM
│   │   │   ├── EventBus.js                               # Barramento desacoplado de eventos de dominio e UI
│   │   │   ├── DomSanitizer.js                           # Formatacao segura de DOM (NewDreams bicolor) e validacao HTTPS/WhatsApp
│   │   │   └── VisualModePreload.js                      # Pre-carregamento sincrono anti-FOUC do modo visual no <head> (zero script inline)
│   │   ├── data/                                         # Repositorios estruturais neutros de idioma
│   │   │   ├── BrandRepository.js                        # Canais oficiais, redes sociais, CNPJ e metricas numericas da Dula.One
│   │   │   ├── QuickWinsRepository.js                    # Ofertas rapidas, slugs de campanha ?foco=... e urgencias do diagnostico
│   │   │   ├── ServicesRepository.js                     # Metadados estruturais dos 6 pilares de servico
│   │   │   ├── PortfolioRepository.js                    # Metadados dos 34 projetos sanitizados (NDA Zero-Leak), metodo e stack
│   │   │   ├── visualGalleryManifest.json                # Manifesto automatico de fotos, dimensoes reais e isTallPage em /visual/ (sem duplicidades)
│   │   │   └── VisualShowcaseRepository.js               # Metadados neutros das 11 pecas da vitrine /visual/ (zero caminhos hardcoded de imagem — ADR-003)
│   │   ├── i18n/                                         # Internacionalizacao estruturada
│   │   │   ├── I18nService.js                            # Motor de roteamento PT/EN/ES, carregamento JSON, metadados e data-i18n
│   │   │   └── translations/
│   │   │       ├── pt-BR.json                            # Dicionario-mestre completo em Portugues (BR)
│   │   │       ├── en.json                               # Traducao completa em Ingles (paridade 100%)
│   │   │       └── es.json                               # Traducao completa em Espanhol (paridade 100%)
│   │   ├── portfolio/                                    # Dominio e apresentacao do catalogo filtravel
│   │   │   ├── PortfolioQueryService.js                  # Consultas puras (CQS) de filtragem, busca sem acentos e contagens
│   │   │   ├── PortfolioCatalogView.js                   # Renderizacao segura de cards, chips e destaque de foco ?foco=
│   │   │   └── CaseDialogController.js                   # Controlador OOP do modal nativo <dialog> Top-Layer
│   │   ├── navigation/
│   │   │   └── HeaderController.js                       # Menu movel acessivel e controle de teclado Escape
│   │   ├── ui/
│   │   │   └── VisualModeManager.js                      # Gestor OOP do Modo Duplo (Futurista padrao | Minimalista / Engenharia) e card inicial
│   │   ├── funnel/
│   │   │   ├── FunnelPageView.js                         # Visao OOP da Pagina Funil Single-CTA (/comecar/) e provas reais por foco
│   │   │   └── QuickWinFunnelController.js               # Orquestrador de ?foco=..., destaques e diagnostico em 3 cliques
│   │   ├── visual/
│   │   │   ├── VisualLightboxController.js               # Controlador OOP do Lightbox Top-Layer (<dialog>) com galeria multi-imagem, scroll-frame integral e fachada YouTube
│   │   │   └── VisualShowcaseView.js                     # Orquestrador de filtros de formato (?formato= / ?item=), capas dinamicas e abertura do Lightbox em /visual/
│   │   ├── effects/
│   │   │   ├── CounterAnimator.js                        # Animacao progressiva de indicadores respeitando reduced-motion
│   │   │   ├── MotionEffectsController.js                # Micro-interacoes GPU (SpotlightCard, CTAs magneticos e scroll-reveal)
│   │   │   ├── CosmicBackdropCanvas.js                   # Fundo cosmico pos-LCP em Canvas 2D na Hero da Home com auto-pausa
│   │   │   └── NotFoundSceneController.js                # Campo gravitacional 2D e recuperacao de rotas na pagina 404
│   │   ├── telemetry/                                    # Privacidade LGPD e medicao pos-LCP
│   │   │   ├── ConsentManager.js                         # Gestao LGPD revogavel, Google Consent Mode v2 e Clarity Consent API
│   │   │   └── TelemetryService.js                       # GA4 (G-LZFS6811MH) e Clarity (xnmi1497iy) nao-bloqueantes via EventBus
│   │   └── app.js                                        # Composition Root com carregamento dinamico sob demanda (import()) por pagina
│   ├── styles/                                           # Arquitetura modular CSS
│   │   ├── tokens.css                                    # Variaveis CSS oficiais extraidas do Elementor Kit em producao
│   │   ├── base.css                                      # Reset moderno, mobile-native, foco acessivel, scrollbar neon e reduced-motion
│   │   ├── layout.css                                    # Containers, header fixo, Hero 100svh, grids responsivos e rodape
│   │   ├── components.css                                # Superficie .glass, botoes, cards, chips de filtro e <dialog> modal
│   │   ├── home.css                                      # Estilos dedicados dos grids de 5/4 colunas, alianca e cards da Home
│   │   ├── projects.css                                  # Camada editorial dedicada da pagina Servicos & Portfolio (/projetos/)
│   │   ├── funnel.css                                    # Estilos dedicados da Pagina Funil Single-CTA (/comecar/) e FAQ nativo
│   │   ├── visual.css                                    # Camada editorial 90% Visual-First exclusiva de /visual/ e Lightbox <dialog>
│   │   ├── notfound.css                                  # Palco interativo da pagina 404 (Canvas gravitacional + cartao de atalhos)
│   │   ├── effects.css                                   # Micro-interacoes GPU reactbits-style, feixe pontilhado e reduced-motion
│   │   └── minimal-mode.css                              # Tema sobrio Minimalista / Engenharia em grafite fosco (#1A2023, Petroleo + Ambar, zero #FFFFFF)
│   ├── 404.html                                          # Pagina 404 interativa (Canvas 2D) com suporte PT/EN/ES via ErrorDocument
│   ├── home.html                                         # Template semantico da Home oficial (PT-BR First) pre-renderizada para /, /en/ e /es/
│   ├── funnel.html                                       # Template semantico da Pagina Funil Single-CTA pre-renderizada para /comecar/*
│   ├── visual.html                                       # Template semantico da Vitrine Visual (/visual/*) pre-renderizada para PT/EN/ES
│   └── index.html                                        # Template semantico de Projetos & Servicos Rapidos (/projetos/) + JSON-LD SEO/GEO
├── tests/                                                # Suite automatizada nativa (node:test)
│   ├── portfolioQuery.test.mjs                           # Testes unitarios de filtragem, busca sem acentos e integridade de dados
│   ├── buildIntegrity.test.mjs                           # Testes de ativos, poda visual, minificacao inline-space, ADR-003 e seguranca de 00_Dist/ (5 paginas / 13 rotas)
│   ├── htmlStandards.test.mjs                            # Travas de zero CSS inline, piso de fonte, NewDreams bicolor, Home, Funil e LGPD
│   ├── ndaCompliance.test.mjs                            # Varredura NDA Zero-Leak, ocultacao de empregadores previos e projetos autorizados
│   ├── i18nParity.test.mjs                               # Paridade 100% integral, pre-renderizacao estatica (12 rotas + 404) e SEO/GEO sem resquicios PT em EN/ES
│   ├── telemetryConsent.test.mjs                         # Conformidade LGPD, Consent Mode v2, revogacao e disparo GA4/Clarity pos-LCP
│   ├── motionEffects.test.mjs                            # Micro-interacoes GPU, pontilhado animado, prefers-reduced-motion e zero transition: all
│   ├── cwvPerformance.test.mjs                           # Guardrails de Core Web Vitals (LCP, CLS e INP) nas 5 paginas (Home, Funil, Visual, Projetos e 404)
│   ├── a11yAndBudget.test.mjs                            # Orcamento JS/CSS, fluidez movel e auditoria WCAG 2.2 AA
│   ├── baselineBehavior.test.mjs                         # Suite baseline de contrato do modo Futurista padrao (Issue 16.0)
│   └── visualMode.test.mjs                               # Validacao OOP, paleta, anti-FOUC e i18n do Modo Duplo Visual (Issue 16.4)
├── .gitignore                                            # Regras de exclusao Git (node_modules, 00_Dist, caches e segredos)
├── package.json                                          # Manifesto ESM (zero dependencias externas) com sync-assets, clean, build e test
├── README.md                                             # Ponto de entrada do repositorio com atalho direto para 00_DevInfo/TASKS.md
└── skills-lock.json                                      # Lockfile das skills de agente instaladas no workspace
```
