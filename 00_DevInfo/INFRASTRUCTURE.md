# Infraestrutura e Arquitetura — Dula.One (`/`, `/comecar/`, `/visual/`, `/projetos/` e `404`)

## 1. Visão Geral e Escopo Arquitetural

Ecossistema web estático unificado de alta performance da **Dula.One**, composto pela Home institucional (`https://dula.one/`, rotas `/`, `/en/`, `/es/` via `src/home.html`), pela **Página Funil de Entrada Rápida** (`https://dula.one/comecar/`, rotas `/comecar/*` via `src/funnel.html`), pela **Vitrine Visual 90% Visual-First** (`https://dula.one/visual/`, rotas `/visual/`, `/visual/en/`, `/visual/es/` via `src/visual.html`) e pela página oficial de **Serviços Ofertados e Portfólio de Engenharia** (`https://dula.one/projetos/`, rotas `/projetos/`, `/projetos/en/`, `/projetos/es/` via `src/index.html`), conectadas pelo seletor de lente **`Engenharia | Visual`**.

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

Cada diretório dentro de `src/js/` possui um único dono arquitetural (*One Responsibility = One Clear Owner*), composto por injeção explícita de dependências em `src/js/app.js` (que realiza carregamento dinâmico sob demanda via `import()` dos módulos específicos de cada página em paralelo ao `I18nService` e omite re-hidratação redundante do DOM em rotas pré-renderizadas cujo `<html lang>` já coincide com o idioma ativo):

1. **Núcleo (`core/`):** `EventBus` (comunicação desacoplada entre UI, funil e futura telemetria) e `DomSanitizer` (construção segura de nós DOM via `textContent`, marca bicolor `NewDreams` e validação estrita de URLs `https://` e `wa.me`).
2. **Dados Estruturais (`data/`):** Repositórios imutáveis e neutros de idioma (`BrandRepository`, `QuickWinsRepository`, `ServicesRepository`, `PortfolioRepository`, `VisualShowcaseRepository`) contendo exclusivamente IDs, slugs estáveis (`?foco=...`), categorias e URLs — sem strings traduzíveis embutidas e sem caminhos hardcoded de mídia visual em `/visual/` (regidos pela ADR-003).
3. **Internacionalização `PT-BR First` e Pré-Renderização (`i18n/` + `scripts/lib/i18nPrerender.mjs`):** Toda evolução nasce e é homologada integralmente em **`PT-BR`** primeiro (`translations/pt-BR.json`). Os dicionários `pt-BR.json`, `en.json` e `es.json` já possuem **100% de paridade integral** nas **12 rotas canônicas** (`/`, `/comecar/`, `/visual/` e `/projetos/` nos 3 idiomas) + `404.html` localizada (`13` rotas pré-renderizadas via `devServer.mjs` e `build.mjs`), mantendo fallback automático para `pt-BR` sempre que uma chave futura estiver ausente no cliente (`I18nService`) ou no build.
4. **Domínio & Apresentação de Portfólio (`portfolio/`):** `PortfolioQueryService` (consultas CQS puras de filtragem/busca sem tocar o DOM), `PortfolioCatalogView` (renderização de cards, chips e destaque de foco) e `CaseDialogController` (modal `<dialog>` Top-Layer).
5. **Navegação, Funil, UI, Efeitos e Telemetria LGPD (`navigation/`, `funnel/`, `ui/`, `effects/`, `telemetry/`):** `HeaderController` (menu mobile acessível e seletor `PT | EN | ES`), `QuickWinFunnelController` (campanha `?foco=...` + diagnóstico de 3 cliques), `FunnelPageView` (página funil Single-CTA `/comecar/`), `VisualModePreload.js` + `VisualModeManager` (Modo Duplo `Futurista` padrão | `Minimalista / Engenharia` com preferência funcional persistida em `localStorage`), `CounterAnimator` (`IntersectionObserver`), `MotionEffectsController`, `CosmicBackdropCanvas` e `NotFoundSceneController` (Canvas 2D na página `404`), `ConsentManager` (Consent Mode v2 `denied` por padrão e barra revogável) e `TelemetryService` (GA4 `G-LZFS6811MH` e Microsoft Clarity `xnmi1497iy` carregados pós-LCP assinando o `EventBus`).
6. **Vitrine Visual (`visual/`):** `VisualShowcaseView` (filtros por formato `?formato=` / `?item=`, 11 peças com `NE.ON(E) Pong` e `WhatsLink` separados e capas sincronizadas do manifesto) e `VisualLightboxController` (modal `<dialog>`, miniaturas com `loading="lazy"`, rolagem integral para capturas `height > width` e fachada YouTube sob clique em `Kizuna 2026`).
7. **Camada de Estilo (`styles/`):** Separação modular em 11 folhas: `tokens.css` (tokens da marca), `base.css` (reset mobile-native), `layout.css` (estrutura e grids), `components.css` (`.glass`, chips, alternador visual, card inicial e `<dialog>`), `home.css`, `projects.css`, `funnel.css`, `visual.css`, `notfound.css`, `effects.css` e `minimal-mode.css` (`html[data-visual-mode="minimal"]` em estética sóbria de engenharia).

---

## 4. Topologia de Hospedagem e Distribuição Unificada (Hostinger)

- **Destino de Deploy (Em Produção em `https://dula.one/`):** Diretório raiz `public_html/` na Hostinger contendo a Home (`/`, `/en/`, `/es/`), Funil (`/comecar/`, `/comecar/en/`, `/comecar/es/`), **Vitrine Visual (`/visual/`, `/visual/en/`, `/visual/es/`)**, **Projetos (`/projetos/`, `/projetos/en/`, `/projetos/es/`)** e **`404.html` localizada**, gerados em `00_Dist/` como um pacote enxuto (`303` arquivos estáticos + `13` rotas i18n pré-renderizadas + `robots.txt` + `sitemap.xml` + `.htaccess` endurecido).
- **Poda Automática de `assets/visual/` por Rota:** Na geração de `00_Dist/`, a Home (`/`) recebe apenas as 3 capas da faixa visual; `/visual/` recebe exclusivamente os arquivos ativos indexados em `visualGalleryManifest.json`; e `/comecar/` e `/projetos/` não recebem `assets/visual/`.
- **Roteamento Servidor (Apache / LiteSpeed):** Diretórios e arquivos estáticos físicos servidos diretamente pelo servidor web sem execução PHP nem sobrecarga de banco.
- **Caminhos de Assets:** Todos os caminhos internos (`./assets/...`, `./styles/...`, `./js/...`) e links cruzados (`data-projects-link`, `data-visual-link` e `data-home-link`) ajustam-se automaticamente por rota na pré-renderização e no runtime.

---

## 5. Segurança, Privacidade (LGPD) e Confiabilidade

Alinhado ao padrão **Dula.One Security v2.0**:

- **Superfície de Ataque Zero em Back-End Próprio:** A página não expõe banco de dados, endpoints de escrita nem processamento PHP na subpasta `/projetos/`.
- **Bloqueio de Execução e Otimização HTTP (`.htaccess`):** O build gera automaticamente regras negando listagem de diretórios (`Options -Indexes -ExecCGI`), bloqueando execução de qualquer script interpretado (`.php`, `.phtml`, `.phar`, `.py`, `.sh`, `.env`, `.sql`), redirecionando canonicamente `301` na raiz (`HTTP`/`www.dula.one` → `https://dula.one`) e servindo `ErrorDocument 404 /404.html`.
- **Headers HTTP, Compressão e Cache:** `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva, compressão `mod_deflate` e `mod_expires` cobrindo `text/javascript` (RFC 9239) e `application/json`, além de `Cache-Control` por tipo de arquivo (`immutable` por 1 ano para imagens/SVG, `7d + stale-while-revalidate` para CSS/JS e `no-cache` para HTML).
- **Links Externos e Canais Comerciais:** Todos os links externos (`wa.me`, LinkedIn, GitHub, Behance, sites de clientes) utilizam esquema validado `https://` com `rel="noopener noreferrer"`.
- **Privacidade, LGPD e Conformidade Estrita de NDA (Sigilo Contratual):**
  - Nenhum dado pessoal sensível, chave privada ou endereço residencial detalhado com número de porta é exposto.
  - **Bloqueio Absoluto de Marcas sob NDA Ativo:** É estritamente proibido mencionar **Alpha Color**, **Nals**, **Syphra**, **JJJ Air Software** ou **ACESYS** em qualquer arquivo público de `src/` ou `00_Dist/` — incluindo textos visíveis, traduções (`PT`/`EN`/`ES`), slugs/IDs internos de código, metadados JSON-LD e mensagens de WhatsApp. Esses cases devem ser apresentados exclusivamente por descritores executivos anônimos de segmento (*ex.: Indústria Metalúrgica de Alumínio — Projeto sob NDA*).
  - **Ocultação Nominal de Empregadores Prévios (`Dexco` e `Puket / IMB Têxtil`):** Projetos industriais e indicadores conduzidos anteriormente pelo fundador permanecem publicados como **experiência acumulada da liderança em projetos**, porém sem expor nominalmente **Dexco** (nem marcas do grupo: Duratex, Deca, Hydra Corona, Ceusa, Cecrisa, Portinari) ou **Puket (IMB Têxtil)** em `src/` ou `00_Dist/`.
  - **Marcas e Projetos Públicos Autorizados da `Dula.One`:** **NewDreams Studio™ (`newdreams.studio`)**, **Somos Oranges (`somosoranges.com.br`)**, **iinoc’ia (`iinoc.com`)**, **Aya Collection (`Pedido Fácil`)**, **Rosimere Pereira** (em desenvolvimento), **Focuus (`focuus.com.br`)**, **Blossom Consulting (`blossom.consulting`)**, **Studio Alta Vista (`studioaltavista.com.br`)**, **MVP IT (`mvpit.com.br`)**, **DESIRE Studios® (`desire.earth`)**, **AeroPost**, entre outros liberados pelo titular.
  - **Regra de Atribuição Tecnológica (`Dula.One`):** Todo projeto, produto digital, software ou texto relacionado à tecnologia/SaaS deve ser atribuído exclusivamente à **`Dula.One`** — nunca citar **DESIRE**, **KRAN** ou **KRÒS** em contexto tecnológico (reservando **DESIRE Studios®** apenas para obras editoriais, literárias e universo transmídia).
  - **LGPD & Telemetria sob Consentimento Explícito (`ConsentManager` + `TelemetryService`):** A barra `#lgpd-consent-bar` nomeia explicitamente **Google Analytics (GA4)** e **Microsoft Clarity** nos 3 idiomas; o carregamento de **`G-LZFS6811MH`** e **`xnmi1497iy`** permanece bloqueado em `denied` por padrão (Google Consent Mode v2 e Clarity Consent API), sendo injetado apenas pós-LCP mediante aceite explícito e podendo ser revogado a qualquer momento pelo botão permanente no rodapé.
  - **Regra Permanente `PT-BR First` com Fallback Automático:** Novas seções e páginas (como a Home) são construídas, refinadas e testadas 100% em **Português (`pt-BR.json`)** antes da rodada final de traduções para `EN` e `ES`. Na ausência de idioma ou chave traduzida, `I18nService` e `i18nPrerender.mjs` puxam automaticamente o texto original de `pt-BR.json`.
  - **Regra Obrigatória para Qualquer Novo Conteúdo (Idiomas `PT`/`EN`/`ES` + Dois Estados Visuais):** Todo novo conteúdo, página, seção, card, modal, CTA ou elemento de interface deve obrigatoriamente:
    1. **Seguir a regra multi-idioma:** nascer com atributos `data-i18n*` sem texto hardcoded em JS, com paridade integral 100% em `pt-BR.json`, `en.json` e `es.json` (mantendo fallback automático para `pt-BR`, grafia estrita `Dula.One`, `NewDreams` bicolor e NDA Zero-Leak).
    2. **Suportar os dois estados visuais (`Futurista` Padrão e `Minimalista / Engenharia`):** manter fidelidade espacial/neon `.glass` no estado padrão e possuir cobertura explícita em `src/styles/minimal-mode.css` (`html[data-visual-mode="minimal"]`) sobre a paleta grafite fosco (`#1A2023` / `#222A2E` / `#171D20`), petróleo/teal (`#044F58` / `#1C7C84` / `#2A9DA6` / `#38B2BC`), âmbar técnico (`#FC931F` / `#F67608`) e texto mineral `#E6ECEE` — **zero branco puro (`#FFFFFF`)**, zero vazamento de gradientes roxo/rosa/neon legados, comportamento mobile-first (controles no menu hambúrguer `<= 960px` e fundos 16:9 desktop / 9:16 mobile) e contraste WCAG AA/AAA validado por `npm test`.
  - **Grafia Oficial Obrigatória da Marca (`Dula.One`):** Toda referência textual à marca deve ser escrita estritamente como **`Dula.One`** (com ponto e `O` maiúsculo) em interface, metadados, links de WhatsApp, traduções (`PT`/`EN`/`ES`), comentários e documentação — nunca grafar `Dula One` com espaço.

---

## 6. Pipeline de Distribuição (`00_Dist/`)

- O comando de build limpa integralmente `00_Dist/`, realiza poda seletiva de ativos por rota (`303` arquivos estáticos) a partir de `src/` para a raiz (`00_Dist/`), `/comecar/` (`00_Dist/comecar/`), `/visual/` (`00_Dist/visual/`) e `/projetos/` (`00_Dist/projetos/`), pré-renderiza as `13` rotas (`12` canônicas em `PT`/`EN`/`ES` + `404.html`) com fallback automático para `pt-BR`, minifica HTML (preservando espaços entre tags inline adjacentes `> <`), CSS, JS, JSON e SVG, preserva `.webp`/`.jpg`/`.png`, gera `robots.txt` e `sitemap.xml` e injeta o `.htaccess` de produção.
- Documentação interna (`00_DevInfo/`), scripts de build, templates HTML brutos (`home.html`, `funnel.html`, `visual.html`), arquivos Markdown e testes são bloqueados por filtro explícito na geração de `00_Dist/`.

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

### ADR-003: Fonte Única de Verdade (*Single Source of Truth*) para Mídias da Vitrine `/visual/`

- **Contexto:** Manter caminhos de imagem duplicados manualmente entre HTML (`src/visual.html`, `src/home.html`), repositório JS (`VisualShowcaseRepository.js`) e manifesto JSON exigia múltiplas edições ao trocar um `.svg` por `.webp` ou adicionar novas capturas.
- **Decisão (Regra Permanente do Projeto):**
  1. **Único dono no disco:** A pasta `src/assets/visual/` é a **única fonte de verdade** para arquivos, formatos (`.webp` > `.png` > `.jpg` > `.svg`), dimensões reais e orientação vertical/horizontal da vitrine `/visual/`.
  2. **Proibição de duplicidade estática:** É estritamente proibido declarar caminhos `./assets/visual/...` manualmente dentro de `src/js/data/VisualShowcaseRepository.js` ou repetir campos derivados (como `filename`) em `src/js/data/visualGalleryManifest.json`.
  3. **Sincronização automática por script:** Ao rodar `npm run sync-assets` ou `npm run build` (e em tempo real via `npm run dev`), `scripts/lib/visualManifestBuilder.mjs` gera `visualGalleryManifest.json` a partir do disco e atualiza automaticamente as capas `<img data-visual-cover="...">` em `src/visual.html` e `src/home.html`.
- **Fiscalização:** A suíte `tests/buildIntegrity.test.mjs` bloqueia regressões garantindo zero referências hardcoded a `assets/visual/` em `VisualShowcaseRepository.js`, ausência de campos derivados no manifesto e consistência integral com os arquivos em disco.

### ADR-004: Performance em Produção, Carregamento Sob Demanda e Poda de Assets em `00_Dist/`

- **Contexto:** Manter pontuações máximas de Core Web Vitals e Navegação Agêntica na Hostinger com multi-idioma, Lightbox `/visual/` e efeitos visuais em dispositivos móveis de entrada.
- **Decisão:**
  1. `src/js/app.js` carrega repositórios e controladores de cada página sob demanda via `import()` dinâmico em paralelo ao `I18nService`, evitando re-aplicar `applyToDocument()` quando o `<html lang>` pré-renderizado já coincide com o idioma ativo.
  2. `I18nService.js` e `VisualShowcaseRepository.js` usam `{ cache: 'default' }` e buscas paralelas via `Promise.allSettled` para aproveitar o cache HTTP configurado no `.htaccess`.
  3. Folhas CSS e controladores aplicam simplificação de `.glass:not(.header-bar)` e desativação de `dula-shiny-sweep` em mobile (`<= 768px`), removem animação sobre `backdrop-filter`, usam `content-visibility: auto` e aplicam poda de `assets/visual/` por rota em `00_Dist/`.
- **Resultado Validado em Produção (2026-12-06):** Suíte `40/40` aprovada; **PageSpeed Insights Desktop `100/100/100/100` + `2/2` Navegação Agêntica**; **PageSpeed Insights Mobile `99/100/100/100` + `2/2` Navegação Agêntica (`TBT 0ms`, `CLS 0.000`, `LCP 1.5s`)**.

### ADR-005: Modo Duplo Visual (`Futurista` Padrão | `Minimalista / Engenharia` Grafite) Sob Demanda e Regra Permanente de Paridade

- **Contexto:** Visitantes técnicos mais conservadores relataram preferência por leitura sóbria sem efeitos espaciais/neon, enquanto a marca preserva o visual cósmico futurista como assinatura padrão, exigindo também manter orçamento enxuto de CSS/JS na rota inicial e consistência em futuras evoluções.
- **Decisão:**
  1. **Motor anti-FOUC e carregamento sob demanda:** `src/js/core/VisualModePreload.js` (script clássico externo logo após `effects.css`, zero `<script>` inline) lê `localStorage` (`dula_one_visual_mode_v1`) e, somente quando `'minimal'`, aplica `data-visual-mode="minimal"` em `<html>`, atualiza `theme-color` (`#1A2023`) e injeta `src/styles/minimal-mode.css` antes da primeira pintura — mantendo zero overhead no modo `Futurista` padrão.
  2. **Orquestração OOP e prompt não-bloqueante:** `src/js/ui/VisualModeManager.js` coordena o prompt inicial `#visual-mode-prompt` (exibido na 1ª visita após pintura sem colidir com `#lgpd-consent-bar`, dispensável com `Escape`), sincroniza múltiplos botões alternadores (desktop + `.nav-mobile-controls` dentro do menu hambúrguer em `<= 960px` com `position: relative` na `.header-bar` no modo minimalista) e pausa/reativa `CosmicBackdropCanvas` e `MotionEffectsController` via `src/js/app.js` sem vazamentos.
  3. **Estética Grafite Sóbria & Fundos Dedicados:** `minimal-mode.css` aplica a paleta grafite fosco (`#1A2023` / `#222A2E` / `#171D20`), petróleo/teal (`#044F58` / `#1C7C84` / `#2A9DA6` / `#38B2BC`), âmbar (`#FC931F` / `#F67608`) e texto mineral `#E6ECEE` (zero `#FFFFFF`), utilizando `body::before` fixo para os fundos CAD grafite (`bg-engineering-minimal.webp` 16:9 em desktop e `bg-engineering-minimal-mobile.webp` 9:16 em mobile/retrato).
  4. **Regra Permanente de Paridade:** Qualquer novo conteúdo, seção ou página só é aceito quando entregue com 100% de paridade nos 3 idiomas (`PT | EN | ES`) e estilizado/validado nos dois estados visuais (`Futurista` e `Minimalista`).
- **Fiscalização e Resultado Validado:** Suíte `47 / 47` aprovada (`tests/baselineBehavior.test.mjs`, `tests/visualMode.test.mjs`, `tests/i18nParity.test.mjs` e orçamentos em `tests/a11yAndBudget.test.mjs`), mantendo pacote de `303` arquivos estáticos + `13` rotas pré-renderizadas em `00_Dist/`.
