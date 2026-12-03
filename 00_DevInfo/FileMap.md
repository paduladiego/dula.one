# Mapa de Arquivos — Dula.One (`/` e `/projetos`)

> **Regra de Fidelidade:** Este arquivo lista estritamente os diretórios e arquivos reais presentes no repositório (excluindo artefatos gerados dentro de `00_Dist/` e detalhes internos de skills/pacotes).

```text
DulaOne/
├── .agents/                                              # Skills locais de engenharia de UI, animacao e modern web guidance
├── 00_DevInfo/                                           # Governanca arquitetural, dossie de negocio e acervo de referencia
│   ├── Assets/                                           # Acervo oficial bruto extraido do WordPress e identidade visual
│   │   ├── assets/                                       # Exportacao do Elementor Kit (design-system-export.zip), fontes e WebPs
│   │   ├── Imagens/                                      # Imagens e icones originais de apoio e fontes editaveis
│   │   ├── Logos/                                        # Logotipos oficiais Dula.One em SVG e PNG + DocPalette.xml
│   │   └── Videos/                                       # Loops de video espaciais (.webm / .mp4) da identidade visual
│   ├── INFRASTRUCTURE.md                                 # Arquitetura estavel, camadas, seguranca, coexistencia WP e ADRs
│   ├── INFRASTRUCTURE-LANDING.md                         # Tokens visuais oficiais de dula.one, .glass, a11y e Core Web Vitals
│   ├── FileMap.md                                        # Mapa navegavel dos arquivos reais presentes no repositorio
│   ├── TASKS.md                                          # Checklist humano de milestones e criterios de pronto (PT-BR)
│   ├── PLAN.md                                           # Blueprint estrategico e arquitetura de secoes de /projetos
│   └── dossi_institucional_servi_os_e_portf_lio_dula_one.md # Dossie oficial de servicos, metricas, credenciais e portfolio completo
├── scripts/                                              # Automacoes nativas Node.js (>= 22) sem dependencias externas
│   ├── lib/
│   │   ├── i18nPrerender.mjs                             # Motor compartilhado de pre-renderizacao PT/EN/ES + JSON-LD SEO/GEO (Home e Projetos)
│   │   └── seoFilesGenerator.mjs                         # Gerador compartilhado de robots.txt e sitemap.xml multi-idioma (9 rotas canonicas)
│   ├── devServer.mjs                                     # Servidor HTTP local com /, /en/, /es/, /projetos/, /projetos/en/ e /projetos/es/ ao vivo
│   ├── syncAssets.mjs                                    # Copia deterministica apenas dos 28 ativos curados (SVGs, WebPs e og-dula-one.jpg) para src/assets/
│   └── build.mjs                                         # Limpeza, pre-renderizacao PT/EN/ES, minificacao e .htaccess em 00_Dist/
├── src/                                                  # Codigo-fonte modular do ecossistema estatico Dula.One (/ e /projetos/)
│   ├── assets/                                           # Ativos de producao sincronizados (~935 KB totais)
│   │   ├── backgrounds/                                  # Fundos espaciais (bg-hero-d.webp, bg-loop.webp)
│   │   ├── brand/                                        # Logos vetoriais e card social Open Graph (logo-dula-one.svg, logo-dula-one-mono.svg, favicon-dula.svg, og-dula-one.jpg)
│   │   └── icons/                                        # 22 icones 3D neon/glass (.webp) de pilares, metodo, cases e canais
│   ├── js/                                               # Arquitetura modular OOP/SOLID/CQS em ES Modules (i18n-ready)
│   │   ├── core/                                         # Nucleo compartilhado e seguranca DOM
│   │   │   ├── EventBus.js                               # Barramento desacoplado de eventos de dominio e UI
│   │   │   └── DomSanitizer.js                           # Formatacao segura de DOM (NewDreams bicolor) e validacao HTTPS/WhatsApp
│   │   ├── data/                                         # Repositorios estruturais neutros de idioma
│   │   │   ├── BrandRepository.js                        # Canais oficiais, redes sociais, CNPJ e metricas numericas da Dula.One
│   │   │   ├── QuickWinsRepository.js                    # Ofertas rapidas, slugs de campanha ?foco=... e urgencias do diagnostico
│   │   │   ├── ServicesRepository.js                     # Metadados estruturais dos 6 pilares de servico
│   │   │   └── PortfolioRepository.js                    # Metadados dos 33 projetos sanitizados (NDA Zero-Leak), metodo e stack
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
│   │   ├── funnel/
│   │   │   ├── FunnelPageView.js                         # Visao OOP da Pagina Funil Single-CTA (/comecar/) e provas reais por foco
│   │   │   └── QuickWinFunnelController.js               # Orquestrador de ?foco=..., destaques e diagnostico em 3 cliques
│   │   ├── effects/
│   │   │   ├── CounterAnimator.js                        # Animacao progressiva de indicadores respeitando reduced-motion
│   │   │   ├── MotionEffectsController.js                # Micro-interacoes GPU (SpotlightCard, CTAs magneticos e scroll-reveal)
│   │   │   ├── CosmicBackdropCanvas.js                   # Fundo cosmico pos-LCP em Canvas 2D na Hero da Home com auto-pausa
│   │   │   └── NotFoundSceneController.js                # Campo gravitacional 2D e recuperacao de rotas na pagina 404
│   │   ├── telemetry/                                    # Privacidade LGPD e medicao pos-LCP
│   │   │   ├── ConsentManager.js                         # Gestao LGPD revogavel, Google Consent Mode v2 e Clarity Consent API
│   │   │   └── TelemetryService.js                       # GA4 (G-LZFS6811MH) e Clarity (xnmi1497iy) nao-bloqueantes via EventBus
│   │   └── app.js                                        # Composition Root conectando todas as camadas por injecao de dependencia
│   ├── styles/                                           # Arquitetura modular CSS
│   │   ├── tokens.css                                    # Variaveis CSS oficiais extraidas do Elementor Kit em producao
│   │   ├── base.css                                      # Reset moderno, mobile-native, foco acessivel, scrollbar neon e reduced-motion
│   │   ├── layout.css                                    # Containers, header fixo, Hero 100svh, grids responsivos e rodape
│   │   ├── components.css                                # Superficie .glass, botoes, cards, chips de filtro e <dialog> modal
│   │   ├── home.css                                      # Estilos dedicados dos grids de 5/4 colunas, alianca e cards da Home
│   │   ├── projects.css                                  # Camada editorial dedicada da pagina Servicos & Portfolio (/projetos/)
│   │   ├── funnel.css                                    # Estilos dedicados da Pagina Funil Single-CTA (/comecar/) e FAQ nativo
│   │   ├── notfound.css                                  # Palco interativo da pagina 404 (Canvas gravitacional + cartao de atalhos)
│   │   └── effects.css                                   # Micro-interacoes GPU reactbits-style, feixe pontilhado e reduced-motion
│   ├── 404.html                                          # Pagina 404 interativa (Canvas 2D) com suporte PT/EN/ES via ErrorDocument
│   ├── home.html                                         # Template semantico da Home oficial (PT-BR First) pre-renderizada para /, /en/ e /es/
│   ├── funnel.html                                       # Template semantico da Pagina Funil Single-CTA pre-renderizada para /comecar/*
│   └── index.html                                        # Template semantico de Projetos & Servicos Rapidos (/projetos/) + JSON-LD SEO/GEO
├── tests/                                                # Suite automatizada nativa (node:test)
│   ├── portfolioQuery.test.mjs                           # Testes unitarios de filtragem, busca sem acentos e integridade de dados
│   ├── buildIntegrity.test.mjs                           # Testes de existencia de ativos (Home + Funil + Projetos), minificacao e seguranca de 00_Dist/
│   ├── htmlStandards.test.mjs                            # Travas de zero CSS inline, piso de fonte, NewDreams bicolor, Home, Funil e LGPD
│   ├── ndaCompliance.test.mjs                            # Varredura NDA Zero-Leak, ocultacao de empregadores previos e projetos autorizados
│   ├── i18nParity.test.mjs                               # Paridade 100% integral (Home + Funil + /projetos/), pre-renderizacao estatica e SEO/GEO nas 9 rotas + fallback PT-BR
│   ├── telemetryConsent.test.mjs                         # Conformidade LGPD, Consent Mode v2, revogacao e disparo GA4/Clarity pos-LCP
│   ├── motionEffects.test.mjs                            # Micro-interacoes GPU, pontilhado animado, prefers-reduced-motion e zero transition: all
│   ├── cwvPerformance.test.mjs                           # Guardrails de Core Web Vitals (LCP, CLS e INP) em Home, Funil e /projetos/
│   └── a11yAndBudget.test.mjs                            # Orcamento JS/CSS, fluidez movel e auditoria WCAG 2.2 AA nas tres paginas
├── .gitignore                                            # Regras de exclusao Git (node_modules, 00_Dist, caches e segredos)
├── package.json                                          # Manifesto ESM (zero dependencias externas) com sync-assets, clean, build e test
├── README.md                                             # Ponto de entrada do repositorio com atalho direto para 00_DevInfo/TASKS.md
└── skills-lock.json                                      # Lockfile das skills de agente instaladas no workspace
```
