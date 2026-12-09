# Especificação Visual e Front-End — `dula.one` (`/` , `/comecar/`, `/visual/`, `/projetos/` e `404`) (`INFRASTRUCTURE-LANDING.md`)

## 1. Paridade Visual com `https://dula.one` e Padrão do Ecossistema em Produção

Este documento governa exclusivamente o escopo de interface, identidade visual, tipografia, movimento e Core Web Vitals do ecossistema estático publicado em `https://dula.one/` (`Home /`, `Funil /comecar/`, `Vitrine Visual /visual/`, `Portfólio /projetos/` e `404.html`), preservando continuidade fiel com os design tokens originais da marca no WordPress/Elementor.

---

## 2. Design Tokens Oficiais Extraídos de Produção

### 2.1 Paleta de Cores e Transparências

- **Cores Base da Marca:**
  - `--color-cyan`: `#00F2FF` (destaque primário, eyebrows, contadores, bordas ativas e estado ativo de navegação)
  - `--color-purple`: `#673DE6` (ponto intermediário de gradientes e ambientação espacial)
  - `--color-magenta`: `#FF00E5` (estado hover de links/cards, glow secundário e fechamento de gradientes)
  - `--color-dark`: `#121028` (azul-marinho cósmico profundo)
  - `--bg-void`: `#050617` (fundo de segurança antes/abaixo das texturas `.webp`)
- **Identidade Oficial de Marca Parceira (`NewDreams`):**
  - Sempre que a marca `NewDreams` for exibida visualmente na interface (títulos, descrições, cards, modal `<dialog>` e traduções `PT`/`EN`/`ES`), o trecho **`New`** deve usar obrigatoriamente `--brand-newdreams-cyan: #00d4ff` e o trecho **`Dreams`** deve usar `--brand-newdreams-magenta: #ff245c` (via classes `.brand-newdreams__new` e `.brand-newdreams__dreams`, sem CSS inline nem `innerHTML` inseguro).
- **Texto e Contraste (WCAG AA sobre fundo escuro):**
  - `--color-text`: `#F7F7F7F2` (~95% branco para títulos e leitura principal)
  - `--color-text-muted`: `#F7F7F7CC` (~80% branco para descrições e subtítulos)
- **Variantes Translúcidas e Glows:**
  - `--color-cyan-20t`: `#00F2FF33` | `--color-cyan-32t`: `#00F2FF52` | `--color-cyan-44t`: `#00F2FF70` | `--color-cyan-50t`: `#00F2FF80`
  - `--color-magenta-20t`: `#FF00E533` | `--color-magenta-28t`: `#FF00E547` | `--color-magenta-50t`: `#FF00E580`
  - `--color-dark-56t`: `#1210288F`
  - `--gradient-primary`: `linear-gradient(90deg, #00F2FF 0%, #673DE6 52%, #FF00E5 100%)`
  - `--gradient-button`: `linear-gradient(90deg, #00F2FF 0%, #673DE6 58%, #FF00E5 100%)`

### 2.2 Sistema Tipográfico (Google Fonts `display=swap`)

- **Títulos Hero, Subtítulos Estruturais, Navegação e Botões (`--font-title`):** `"Space Grotesk", sans-serif` (pesos `600`, `700`)
- **Títulos de Seção (`H2`), Eyebrows, Métricas e Títulos de Card (`--font-accent`):** `"Orbitron", sans-serif` (peso `700`, `uppercase`, `letter-spacing` controlado)
- **Corpo de Texto e Leitura Longa (`--font-body`):** `"Inter", "Hanken Grotesk", sans-serif` (pesos `400`, `500`, `600`)
- **Badges de Stack Tecnológica (`--font-mono`):** `"JetBrains Mono", monospace` (peso `500`)

### 2.3 Superfície Assinatura `.glass` e Divisores Luminosos

- **Card `.glass`:**
  - `border-radius: 16px`
  - `border: 2px solid var(--color-cyan-32t)` (refinado a partir do visual Elementor para nitidez em telas Retina e mobile)
  - `background-image: linear-gradient(160deg, #00f2ff26 0%, #1a1838bf 18%, #121028d9 82%, #ff00e526 100%)`
  - `backdrop-filter: blur(10px) saturate(140%)` (com fallback sólido em `@supports not (backdrop-filter: blur(1px))`)
  - `box-shadow: -4px -4px 24px -6px #00f2ff66, 4px 4px 24px -8px #ff00e566, 0 12px 24px #050617cc`
- **Divisor de Seção (`.section-divider`):** Barra elíptica luminosa sob os títulos `H2` com gradiente ciano→magenta e glow difuso, espelhando `.division` do site principal.
- **Scrollbar Customizada:** Barra vertical de `0.5rem` sobre trilha `#121028` com thumb em `--gradient-primary`.

---

## 3. Diretrizes de Engenharia de UI, Motion e Mobile-Native

Baseadas nas skills `modern-web-guidance`, `emil-design-eng` e `mobile-native`:

1. **Hover Restrito a Dispositivos de Ponteiro Fino:** Toda elevação ou escala de hover (`transform: translateY(-2px)` / `scale3d(1.015, 1.015, 1)`) fica encapsulada em `@media (hover: hover) and (pointer: fine)` para evitar *sticky hover* em smartphones.
2. **Feedback Tátil Imediato (`:active`):** Todos os botões, chips de filtro e cards clicáveis aplicam `transform: scale(0.97)` com transição rápida (`140ms cubic-bezier(0.23, 1, 0.32, 1)`) e `touch-action: manipulation`.
3. **Viewport Mobile Estável:** Hero dimensionado com `min-height: 100svh` (evitando salto de layout quando a barra de endereço do navegador móvel recolhe), `viewport-fit=cover`, `-webkit-tap-highlight-color: transparent` e alvos de toque mínimos de `44px × 44px`.
4. **Acessibilidade e Movimento Reduzido:**
   - Skip-link visível no primeiro `Tab` (`Pular para o conteúdo`).
   - Anéis `:focus-visible` nítidos em `#00F2FF` (`2px solid`, `outline-offset: 3px`).
   - Em `@media (prefers-reduced-motion: reduce)`, desativação integral de deslocamentos, contadores animados e parallax fixo (`background-attachment: scroll` também em telas móveis para evitar engasgos de GPU no iOS/Android).
5. **Modal `<dialog>` de Ficha Técnica de Projeto:**
   - Utiliza `<dialog closedby="any">` nativo aberto via `.showModal()`, foco automático controlado com devolução ao botão acionador, fechamento declarativo por tecla `Escape` e clique no `::backdrop` (*light dismiss* com fallback `getBoundingClientRect()` para navegadores sem `closedBy`), animação discreta de entrada/saída via `@starting-style` + `transition-behavior: allow-discrete` + fallback `[data-closing]`, e contenção de rolagem de fundo sem layout shift via `dialog:modal { overscroll-behavior: contain; }` e `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }`.
6. **Core Web Vitals, Logotipo e Otimizações GPU/Mobile:**
   - **Hero LCP & Logotipo:** Asset de fundo do Hero (`<img>` dedicada) mantém `fetchpriority="high"` exclusivo para LCP imediato, enquanto `.brand-logo` não declara `fetchpriority="high"` para não competir pela prioridade inicial e opera com altura definitiva de `38px` em desktop/tablet e `clamp(24px, 6.5vw, 28px)` em mobile (`<= 640px`).
   - **Estabilidade Visual e Lazy Loading:** Dimensões explícitas (`width`/`height`) em todas as mídias (`CLS = 0`), `loading="lazy"` + `decoding="async"` em imagens abaixo da dobra e miniaturas do Lightbox em `/visual/`, além de `content-visibility: auto` aplicado em `#cases-ancora`, `#catalogo`, `#servicos-rapidos` e `.site-footer`.
   - **Mobile & Compositor GPU (`<= 768px`):** Simplificação de `.glass:not(.header-bar)` (sem 4 filtros simultâneos em `backdrop-filter` nos cards de grade), desativação de `dula-shiny-sweep` em mobile, remoção de animação sobre `backdrop-filter` em `.case-dialog::backdrop`, botões magnéticos com `rAF` + cache de `getBoundingClientRect()`, e throttle (~30fps) + auto-pausa por `IntersectionObserver` no `CosmicBackdropCanvas`.

---

## 4. Baseline de Produção Validado (2026-12-06)

Mediçōes oficiais realizadas diretamente sobre o pacote publicado em `https://dula.one/` na Hostinger:

- **Google PageSpeed Insights — Desktop:** Desempenho **`100`** (`FCP 0.4s`, `LCP 0.4s`, `TBT 0ms`, `CLS 0`), Acessibilidade **`100`**, Boas Práticas **`100`**, SEO **`100`**, Navegação Agêntica **`2/2`**.
- **Google PageSpeed Insights — Mobile:** Desempenho **`99`** (`FCP 1.5s`, `LCP 1.5s`, `TBT 0ms`, `CLS 0.000`), Acessibilidade **`100`**, Boas Práticas **`100`**, SEO **`100`**, Navegação Agêntica **`2/2`**.
- **Hostinger Speed Test & Chrome Lighthouse:** Desempenho **`96–100`**, Acessibilidade **`100`**, Boas Práticas **`100`**, SEO **`100`**, Navegação Agêntica **`2/2`**.

---

## 5. Modo Duplo Visual (`Futurista` Padrão | `Minimalista / Engenharia` Grafite) e Regra Permanente para Novos Conteúdos

### 5.1 Tokens Oficiais do Modo Minimalista / Engenharia (`html[data-visual-mode="minimal"]`)

Definidos exclusivamente sob demanda em `src/styles/minimal-mode.css` (injetado via `VisualModePreload.js` ou `VisualModeManager.js` apenas quando ativo):

- **Canvas e Fundos Dedicados (`body::before` fixo):** `#1A2023` com textura CAD grafite `bg-engineering-minimal.webp` (`16:9` desktop) e `bg-engineering-minimal-mobile.webp` (`9:16` em `@media (max-width: 768px), (orientation: portrait)`), mantendo escala `1:1` sem zoom excessivo.
- **Superfícies Sóbrias:** Cards `#222A2E`, faixas/rodapé/inputs `#171D20` e `#161C1F`, bordas `#324148` (`backdrop-filter: none`, zero glow neon e zero gradientes saturados).
- **Texto Mineral (Zero Branco Puro `#FFFFFF`):** `#E6ECEE` (títulos e leitura principal), `#B6C4C8` (apoio), `#90A4AA` (legendas/rótulos secundários).
- **Estrutura Petróleo/Teal e CTAs Âmbar Técnico:** `#044F58`, `#1C7C84`, `#2A9DA6` e `#38B2BC` para estrutura, badges e links; `#FC931F` e `#F67608` para CTAs primários com texto em `#020C0F`.
- **Navegação Móvel Consistente:** Em `<= 960px`, `PT | EN | ES` e o alternador visual agrupam-se em `.primary-nav .nav-mobile-controls` dentro do menu hambúrguer, e `html[data-visual-mode="minimal"] .header-bar` mantém `position: relative` para alinhar perfeitamente o dropdown sem encostar nas bordas.

### 5.2 Contrato Obrigatório de Evolução (Idiomas + Dois Estados)

Qualquer nova seção, card, modal, página ou ajuste visual criado na **`Dula.One`** só é considerado concluído quando atender simultaneamente aos dois critérios abaixo:

1. **Regra dos 3 Idiomas (`PT | EN | ES`):** todo texto visível e atributo acessível deve usar chaves `data-i18n*` com 100% de paridade em `pt-BR.json`, `en.json` e `es.json` (herdando `pt-BR` por fallback automático na pré-renderização e no runtime).
2. **Regra dos Dois Estados Visuais (`Futurista` + `Minimalista`):** cada novo bloco deve respeitar a estética `.glass`/cósmica padrão **e** possuir cobertura explícita em `src/styles/minimal-mode.css`, garantindo contraste WCAG AA/AAA sem branco puro (`#FFFFFF`), sem vazamento de cores antigas (roxo/magenta/neon) e validação visual em desktop e mobile nos dois modos.
