# Infraestrutura e Arquitetura — Dula.One (`/` e `/projetos`)

## 1. Visão Geral e Escopo Arquitetural
Ecossistema web estático unificado de alta performance da **Dula.One**, composto pela Home institucional (`https://dula.one/`, rotas `/`, `/en/`, `/es/` via `src/home.html`) e pela página oficial de **Serviços Ofertados e Portfólio de Projetos Realizados** (`https://dula.one/projetos/`, rotas `/projetos/`, `/projetos/en/`, `/projetos/es/` via `src/index.html`).

A arquitetura substitui o overhead de plugins WordPress/Elementor por HTML5 semântico, CSS moderno e ES Modules OOP puros, preservando 100% da identidade visual em produção com carregamento instantâneo e governança única de código.

---

## 2. Stack Tecnológica e Runtime Baseline
- **Front-End Runtime (Zero External Dependencies):**
  - **HTML5 Semântico:** Landmarks nativos (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) e modal nativo Top-Layer (`<dialog>`) para inspeção detalhada de estudos de caso.
  - **Modern CSS (Web Platform Baseline Widely Available + Progressive Enhancement):** CSS Custom Properties (Design Tokens sincronizados com o WordPress em produção), CSS Grid, Flexbox, `:has()`, `aspect-ratio`, `clamp()`, `100svh` e `@supports` para `backdrop-filter` e View Transitions API (`document.startViewTransition`).
  - **JavaScript Cliente:** ES Modules nativos (`type="module"`), estritamente desacoplados por responsabilidade (dados estruturados, filtragem pura sem mutação global descontrolada, controle de `<dialog>`, contadores orientados a `IntersectionObserver` e acessibilidade de teclado).
- **Build & Tooling Local:**
  - **Node.js LTS (>= 22.0.0):** Pipeline nativo em ES Module utilizando exclusivamente APIs padrão (`node:fs/promises`, `node:path`, `node:url`), sem bundlers pesados ou dependências de terceiros desnecessárias.

---

## 3. Camadas e Fronteiras de Responsabilidade (Clean Frontend Architecture OOP)
Cada diretório dentro de `src/js/` possui um único dono arquitetural (*One Responsibility = One Clear Owner*), composto por injeção explícita de dependências em `src/js/app.js`:
1. **Núcleo (`core/`):** `EventBus` (comunicação desacoplada entre UI, funil e futura telemetria) e `DomSanitizer` (construção segura de nós DOM via `textContent`, marca bicolor `NewDreams` e validação estrita de URLs `https://` e `wa.me`).
2. **Dados Estruturais (`data/`):** Repositórios imutáveis e neutros de idioma (`BrandRepository`, `QuickWinsRepository`, `ServicesRepository`, `PortfolioRepository`) contendo exclusivamente IDs, slugs estáveis (`?foco=...`), ícones, métricas numéricas e URLs — sem strings traduzíveis embutidas no código.
3. **Internacionalização `PT-BR First` e Pré-Renderização (`i18n/` + `scripts/lib/i18nPrerender.mjs`):** Toda evolução nasce e é homologada integralmente em **`PT-BR`** primeiro (`translations/pt-BR.json`). `I18nService` e o motor compartilhado de pré-renderização (`devServer.mjs` e `build.mjs`) atendem `/projetos/`, `/projetos/en/` e `/projetos/es/` com **fallback automático para `pt-BR`** sempre que uma chave ou arquivo de idioma secundário estiver ausente, fechando o pacote completo `EN`/`ES` apenas após a conclusão do site em Português.
4. **Domínio & Apresentação de Portfólio (`portfolio/`):** `PortfolioQueryService` (consultas CQS puras de filtragem/busca sem tocar o DOM), `PortfolioCatalogView` (renderização de cards, chips e destaque de foco) e `CaseDialogController` (modal `<dialog>` Top-Layer).
5. **Navegação, Funil, Efeitos e Telemetria LGPD (`navigation/`, `funnel/`, `effects/`, `telemetry/`):** `HeaderController` (menu mobile acessível e seletor `PT | EN | ES`), `QuickWinFunnelController` (campanha `?foco=...` + diagnóstico de 3 cliques), `CounterAnimator` (`IntersectionObserver`), `ConsentManager` (Consent Mode v2 `denied` por padrão e barra revogável) e `TelemetryService` (GA4 `G-LZFS6811MH` e Microsoft Clarity `xnmi1497iy` carregados pós-LCP assinando o `EventBus`).
7. **Camada de Estilo (`styles/`):** Separação modular entre tokens da marca (`tokens.css`), base/reset mobile-native (`base.css`), layout/grids (`layout.css`), superfícies/componentes `.glass` (`components.css`) e grades dedicadas da Home (`home.css`).

---

## 4. Topologia de Hospedagem e Distribuição Unificada (Hostinger)
- **Destino de Deploy:** Diretório raiz `public_html/` contendo a Home (`/`, `/en/`, `/es/`, além de `assets/`, `styles/`, `js/` e `.htaccess`) e a subpasta `public_html/projetos/` (`/projetos/`, `/projetos/en/`, `/projetos/es/` com pacote autônomo espelhado).
- **Roteamento Servidor (Apache / LiteSpeed):** Diretórios e arquivos estáticos físicos servidos diretamente pelo servidor web sem execução PHP nem sobrecarga de banco.
- **Caminhos de Assets:** Todos os caminhos internos (`./assets/...`, `./styles/...`, `./js/...`) e links cruzados (`data-projects-link` e `data-home-link`) ajustam-se automaticamente por rota na pré-renderização e no runtime.

---

## 5. Segurança, Privacidade (LGPD) e Confiabilidade
Alinhado ao padrão **Dula.One Security v2.0**:
- **Superfície de Ataque Zero em Back-End Próprio:** A página não expõe banco de dados, endpoints de escrita nem processamento PHP na subpasta `/projetos/`.
- **Bloqueio de Execução na Subpasta (`.htaccess`):** O build gera automaticamente regras negando listagem de diretórios (`Options -Indexes -ExecCGI`) e bloqueando execução de qualquer script interpretado (`.php`, `.phtml`, `.phar`, `.py`, `.sh`, `.env`, `.sql`).
- **Headers HTTP de Segurança:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` restritiva.
- **Links Externos e Canais Comerciais:** Todos os links externos (`wa.me`, LinkedIn, GitHub, Behance, sites de clientes) utilizam esquema validado `https://` com `rel="noopener noreferrer"`.
- **Privacidade, LGPD e Conformidade Estrita de NDA (Sigilo Contratual):**
  - Nenhum dado pessoal sensível, chave privada ou endereço residencial detalhado com número de porta é exposto.
  - **Bloqueio Absoluto de Marcas sob NDA Ativo:** É estritamente proibido mencionar **Alpha Color**, **Nals**, **Syphra**, **JJJ Air Software** ou **ACESYS** em qualquer arquivo público de `src/` ou `00_Dist/` — incluindo textos visíveis, traduções (`PT`/`EN`/`ES`), slugs/IDs internos de código, metadados JSON-LD e mensagens de WhatsApp. Esses cases devem ser apresentados exclusivamente por descritores executivos anônimos de segmento (*ex.: Indústria Metalúrgica de Alumínio — Projeto sob NDA*).
  - **Ocultação Nominal de Empregadores Prévios (`Dexco` e `Puket / IMB Têxtil`):** Projetos industriais e indicadores conduzidos anteriormente pelo fundador permanecem publicados como **experiência acumulada da liderança em projetos**, porém sem expor nominalmente **Dexco** (nem marcas do grupo: Duratex, Deca, Hydra Corona, Ceusa, Cecrisa, Portinari) ou **Puket (IMB Têxtil)** em `src/` ou `00_Dist/`.
  - **Marcas e Projetos Públicos Autorizados da `Dula.One`:** **NewDreams Studio™ (`newdreams.studio`)**, **Somos Oranges (`somosoranges.com.br`)**, **iinoc’ia (`iinoc.com`)**, **Aya Collection (`Pedido Fácil`)**, **Rosimere Pereira** (em desenvolvimento), **Focuus (`focuus.com.br`)**, **Blossom Consulting (`blossom.consulting`)**, **Studio Alta Vista (`studioaltavista.com.br`)**, **MVP IT (`mvpit.com.br`)**, **DESIRE Studios® (`desire.earth`)**, **AeroPost**, entre outros liberados pelo titular.
  - **Regra de Atribuição Tecnológica (`Dula.One`):** Todo projeto, produto digital, software ou texto relacionado à tecnologia/SaaS deve ser atribuído exclusivamente à **`Dula.One`** — nunca citar **DESIRE**, **KRAN** ou **KRÒS** em contexto tecnológico (reservando **DESIRE Studios®** apenas para obras editoriais, literárias e universo transmídia).
  - **LGPD & Telemetria sob Consentimento Explícito (`ConsentManager` + `TelemetryService`):** O carregamento de **Google Analytics 4 (`G-LZFS6811MH`)** e **Microsoft Clarity (`xnmi1497iy`)** permanece bloqueado em `denied` por padrão (Google Consent Mode v2 e Clarity Consent API), sendo injetado apenas pós-LCP mediante aceite explícito em `#lgpd-consent-bar` e podendo ser revogado a qualquer momento pelo botão permanente no rodapé.
  - **Regra Permanente `PT-BR First` com Fallback Automático:** Novas seções e páginas (como a Home) são construídas, refinadas e testadas 100% em **Português (`pt-BR.json`)** antes da rodada final de traduções para `EN` e `ES`. Na ausência de idioma ou chave traduzida, `I18nService` e `i18nPrerender.mjs` puxam automaticamente o texto original de `pt-BR.json`.
  - **Grafia Oficial Obrigatória da Marca (`Dula.One`):** Toda referência textual à marca deve ser escrita estritamente como **`Dula.One`** (com ponto e `O` maiúsculo) em interface, metadados, links de WhatsApp, traduções (`PT`/`EN`/`ES`), comentários e documentação — nunca grafar `Dula One` com espaço.

---

## 6. Pipeline de Distribuição (`00_Dist/`)
- O comando de build limpa integralmente `00_Dist/`, copia seletivamente ativos/estilos/módulos a partir de `src/` para a raiz (`00_Dist/`) e `/projetos/` (`00_Dist/projetos/`), pré-renderiza Home (`/`, `/en/`, `/es/`) e Projetos (`/projetos/`, `/projetos/en/`, `/projetos/es/`) com fallback automático para `pt-BR`, minifica HTML/CSS/JS/JSON/SVG, preserva `.webp` e injeta o `.htaccess` de produção.
- Documentação interna (`00_DevInfo/`), scripts de build, templates HTML brutos (`home.html`), arquivos Markdown e testes são bloqueados por filtro explícito na geração de `00_Dist/`.

---

## 7. Registros de Decisão Arquitetural (ADRs)

### ADR-001: Pacote Estático Independente em `/projetos` vs. Página no Elementor
- **Contexto:** O site principal `https://dula.one` utiliza WordPress + Elementor 4.4.1, mas a página de Serviços + Portfólio exige filtragem instantânea de +20 projetos, modais de ficha técnica e máxima nota de Core Web Vitals.
- **Decisão:** Construir `/projetos` como pacote estático modular puro e publicar diretamente em `public_html/projetos/` mantendo paridade visual absoluta com os tokens CSS do Elementor.
- **Consequências:** Carregamento instantâneo (zero jQuery/Elementor overhead), controle total de código em Git e fácil manutenção dos projetos via catálogo estruturado; exige manter os links do cabeçalho/rodapé sincronizados com `https://dula.one`.

### ADR-002: Native-First (Zero Frameworks e Zero GSAP Obrigatório)
- **Contexto:** Havia anteriormente dependência ociosa de `gsap` sem uso real, enquanto as interações necessárias são filtros de estado, hover `.glass`, contadores e modal de detalhes.
- **Decisão:** Utilizar CSS Transitions em compositor GPU (`transform`, `opacity`), View Transitions API com fallback gracioso, `IntersectionObserver` nativo e `<dialog>` HTML5.
- **Consequências:** Pacote JS mínimo, zero vulnerabilidades de cadeia de suprimentos npm (`0` dependências em produção) e manutenção simplificada.
