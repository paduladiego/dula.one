# Controle de Progresso e Tarefas — `dula.one` e `dula.one/projetos`

> **Regra Operacional Permanente (`PT-BR First` + Multi-Idioma `PT|EN|ES` + Dois Estados Visuais `Futurista` e `Minimalista`):** Toda nova página, seção, card ou ajuste é construído primeiro **100% em `PT-BR`**, deve receber **100% de paridade nos dicionários `PT`, `EN` e `ES`** (com fallback automático para `pt-BR.json` na ausência de chaves) e **deve ser estilizado e validado obrigatoriamente nos dois estados visuais** — **Futurista** (padrão `.glass`/neon) e **Minimalista / Engenharia** (`html[data-visual-mode="minimal"]` em grafite `#1A2023`/`#222A2E`, zero `#FFFFFF` e zero vazamento de cores antigas, tanto em desktop quanto em mobile).

## Resumo de Progresso

| Milestone | Foco Principal | Status | Progresso |
| :--- | :--- | :--- | :--- |
| **Milestone 1** | Limpeza do Workspace, Governança e Ambiente Base | Done | `4 / 4` |
| **Milestone 2** | Mapeamento de Assets Reais e Alinhamento de Conteúdo | Done | `3 / 3` |
| **Milestone 3** | Sistema Visual (`.glass`, Tokens WordPress e Layout Base) | Done | `3 / 3` |
| **Milestone 4** | Catálogo Inicial de Serviços, Portfólio e Modal de Cases | Done | `4 / 4` |
| **Milestone 5** | Base Visual, Widescreen, Fontes, Zero Inline CSS e Estrutura de Serviços Rápidos | Done | `6 / 6` |
| **Milestone 6** | NDA Zero-Leak, Novos Projetos e Arquitetura OOP em `src/js/` já `i18n-ready` | Done | `6 / 6` |
| **Milestone 7** | Estrutura Multi-Idioma (`/` e `/projetos/` em `PT`/`EN`/`ES`), Pré-Renderização, SEO/GEO e Fallback `PT-BR` | Done | `5 / 5` |
| **Milestone 8** | LGPD (`ConsentManager`) e Telemetria Não-Bloqueante (GA4 e Clarity) em Todo o Site | Done | `4 / 4` |
| **Milestone 9** | Replicação da Home (`https://dula.one/`) 100% em `PT-BR` na Arquitetura Compartilhada | Done | `4 / 4` |
| **Milestone 10** | Toque Final Unificado (Home + `/projetos/`): Animações GPU `reactbits.dev`, CWV e WCAG 2.2 AA | Done | `5 / 5` |
| **Milestone 11** | Fechamento Final Multi-Idioma (`EN` e `ES`) sobre 100% do Site Concluído em `PT-BR` | Done | `2 / 2` |
| **Milestone 12** | Expansão do Portfólio Público (Novos Projetos Autorizados & Links Oficiais em `PT`/`EN`/`ES`) | Done | `5 / 5` |
| **Milestone 13** | Páginas Funil Dedicadas, Página 404 Interativa & Guia Interno B2B | In Progress | `3 / 4` entregas técnicas |
| **Milestone 14** | Suíte Final de Qualidade, Homologação e Geração Autorizada de `00_Dist/` | Done | `3 / 3` |
| **Milestone 15** | Vitrine Visual (`/visual/`), Lente Dupla (`Engenharia \| Visual`) & Faixa Visual na Home | Done | `6 / 6` |
| **Milestone 16** | Modo Duplo Visual (`Futurista` Padrão \| `Minimalista / Engenharia`), Seletor Inicial e Regressão | Done | `6 / 6` |

---

## Milestone 1 — Limpeza do Workspace, Governança e Ambiente Base

- [x] **Finalizar a remoção de resíduos legados na raiz do projeto**
  - *Critério de pronto:* Diretório raiz livre de pastas de dependências antigas não utilizadas e contendo apenas a fundação limpa do novo projeto.
- [x] **Validar a documentação arquitetural e de navegação do projeto**
  - *Critério de pronto:* Documentos de infraestrutura, especificação visual da página, mapa de arquivos, plano estratégico e guia inicial criados e revisados.
- [x] **Validar o script nativo de empacotamento e limpeza da distribuição**
  - *Critério de pronto:* Limpeza automatizada da pasta de distribuição executada e confirmada sem erros.
- [x] **Inventariar os arquivos visuais de referência salvos na pasta de documentação**
  - *Critério de pronto:* Lista real de imagens, fundos e logotipos do site em produção mapeada e registrada no mapa de arquivos.

---

## Milestone 2 — Mapeamento de Assets Reais e Alinhamento de Conteúdo

- [x] **Definir números oficiais, canal principal de WhatsApp e formato de localização**
  - *Critério de pronto:* Confirmação sobre quais métricas unificadas, telefone comercial e formato de cidade/estado serão exibidos na página pública.
- [x] **Aprovar a curadoria em dois níveis dos projetos realizados**
  - *Critério de pronto:* Lista de cases âncora em destaque e categorias do catálogo completo validada de acordo com o dossiê institucional.
- [x] **Organizar os ativos visuais de produção na estrutura de código-fonte**
  - *Critério de pronto:* Logotipos, fundos espaciais e ícones oficiais copiados para a pasta de ativos da aplicação com proporções e pesos adequados.

---

## Milestone 3 — Sistema Visual (`.glass`, Tokens WordPress e Layout Base)

- [x] **Implementar os tokens de design e tipografia fiéis ao site principal**
  - *Critério de pronto:* Paleta neon ciano/roxo/magenta, fontes oficiais, barra de rolagem customizada e filete divisor laser funcionando com contraste legível.
- [x] **Construir cabeçalho fixo, dobra principal (Hero) e barra de indicadores**
  - *Critério de pronto:* Primeira tela ajustada para desktop, tablet e celular com superfícies translúcidas desfocadas revelando o fundo cósmico do Hero.
- [x] **Estruturar as seções do Método Dula.One, Liderança, chamada final e rodapé**
  - *Critério de pronto:* Fluxo completo da página navegável por teclado e toque, respeitando espaçamentos e estética translúcida do site em produção.

---

## Milestone 4 — Catálogo Inicial de Serviços, Portfólio e Modal de Cases

- [x] **Implementar a vitrine dos 6 pilares de serviços com atalho comercial contextual**
  - *Critério de pronto:* Todos os seis pilares do dossiê apresentados com entregáveis claros, benefícios diretos e botão de solicitação direcionando para atendimento.
- [x] **Construir a seção de Cases Âncora com indicadores de impacto real**
  - *Critério de pronto:* Destaques industriais e de sistemas exibindo desafio, solução e resultados mensuráveis sem uso de textos fictícios.
- [x] **Desenvolver o catálogo completo de projetos com filtragem instantânea por categoria**
  - *Critério de pronto:* Filtros por área de atuação funcionando sem recarregamento de página, com transições suaves e contagem atualizada.
- [x] **Implementar o modal nativo de ficha técnica detalhada para cada projeto**
  - *Critério de pronto:* Abertura e fechamento fluídos pelo clique, botão fechar, clique externo e tecla Escape, mantendo o foco acessível.

---

## Milestone 5 — Base Visual, Widescreen, Fontes, Zero Inline CSS e Estrutura de Serviços Rápidos

- [x] **Issue 5.1 — Expandir a largura útil lateral da página para monitores amplos**
  - *Critério de pronto:* Container principal e grades aproveitando confortavelmente telas Full HD e superiores (até 1680px / 88%–90% da tela) sem espremer o painel lateral do Hero nem as quatro colunas da barra de indicadores.
- [x] **Issue 5.2 — Recalibrar toda a escala de fontes e contrastes para leitura confortável ao olho humano**
  - *Critério de pronto:* Descrições do Hero, textos da barra de indicadores, resumos de cards, entregáveis e rodapé com mínimo real de 16px a 18px e selos técnicos nunca inferiores a 14px, com leitura nítida sem forçar a vista sobre o fundo translúcido.
- [x] **Issue 5.3 — Eliminar estilos inline do HTML e consolidar componentes e modificadores CSS reutilizáveis**
  - *Critério de pronto:* Documento principal inteiramente livre de atributos de estilo embutidos nas tags, com alinhamentos de títulos, pilhas de layout e listas de entregáveis extraídos para classes semânticas reutilizáveis e prontas para política estrita de segurança.
- [x] **Issue 5.4 — Padronizar a grafia bicolor oficial da marca parceira NewDreams em toda a interface**
  - *Critério de pronto:* Toda ocorrência visual de NewDreams exibindo obrigatoriamente "New" em ciano oficial (#00d4ff) e "Dreams" em magenta oficial (#ff245c) por meio de componente reutilizável no HTML, nos cartões dinâmicos, no modal e nos três idiomas.
- [x] **Issue 5.5 — Construir o esqueleto HTML/CSS de Serviços Rápidos (`#servicos-rapidos`) e o espaço da barra LGPD**
  - *Critério de pronto:* Atalho "Preciso de um site para meu negócio" visível na primeira dobra levando à seção Serviços Rápidos (Página Express com exemplo e entregáveis, painel administrativo para catálogo ou pedidos, automação de rotina e saneamento de cadastros, sem preços fixos na tela), bloco do diagnóstico em até três cliques e estrutura visual da barra discreta de consentimento em estilo vidro integrados antes do JavaScript e das traduções.
- [x] **Issue 5.6 — Criar trava automatizada contra regressão de estilos inline, micro-fontes e marca parceira**
  - *Critério de pronto:* Teste automatizado ativo falhando imediatamente caso qualquer estilo inline, fonte abaixo do piso mínimo ou ocorrência despadronizada de NewDreams seja introduzida em futuras manutenções.

---

## Milestone 6 — NDA Zero-Leak, Novos Projetos e Arquitetura OOP em `src/js/` já `i18n-ready`

- [x] **Issue 6.1 — Sanitizar integralmente empresas sob NDA, ocultar empregadores prévios, adicionar novos projetos autorizados e ativar trava anti-vazamento**
  - *Critério de pronto:* Zero menção a Alpha Color, Nals, Syphra ou JJJ Air Software (NDA ativo) e ocultação nominal de Dexco e Puket (IMB Têxtil) preservando os cases industriais e indicadores do Hero como experiência da liderança, com atualização do link oficial da NewDreams Studio™ (`newdreams.studio`) e inclusão de `somosoranges.com.br`, `iinoc.com`, Aya Collection (Pedido Fácil) e Rosimere Pereira (em desenvolvimento), validados por teste automatizado bloqueando vazamentos em todo o código-fonte.
- [x] **Issue 6.2 — Criar núcleo base (`core`), repositórios estruturais (`data`), dicionário-mestre `pt-BR.json` e chaves `data-i18n` em 100% do HTML**
  - *Critério de pronto:* Barramento de eventos, higienizador seguro de DOM (com formatação segura de NewDreams) e repositórios de marca, serviços, portfólio e serviços rápidos guardando apenas IDs, URLs e métricas numéricas compartilhadas, enquanto 100% dos textos e atributos acessíveis da página (incluindo Serviços Rápidos, diagnóstico e barra LGPD) já consomem chaves semânticas em inglês ligadas ao arquivo `pt-BR.json`.
- [x] **Issue 6.3 — Refatorar portfólio (`portfolio`) e navegação (`navigation`) em classes OOP com separação CQS**
  - *Critério de pronto:* Serviço puro de consultas isolado das classes de visualização do catálogo, controlador do modal nativo de ficha técnica e controlador do cabeçalho/menu móvel, já operando sobre o serviço base de idiomas sem textos fixos no código JavaScript.
- [x] **Issue 6.4 — Implementar o controlador do funil B2B e diagnóstico em até três cliques (`funnel`)**
  - *Critério de pronto:* Cada oferta rápida possui um valor estável de `foco` (como `?foco=express-page`) que destaca a oferta e os cases autorizados pertinentes, com fallback padrão para valores desconhecidos; no celular e desktop, o visitante escolhe a necessidade, indica a urgência e abre o WhatsApp em até três cliques com mensagem editável, emitindo eventos no barramento interno.
- [x] **Issue 6.5 — Unificar inicialização em `app.js` e remover a pasta legada de scripts**
  - *Critério de pronto:* Ponto único de composição conectando todas as camadas por injeção explícita de dependências, com remoção definitiva da pasta antiga `src/scripts/`.
- [x] **Issue 6.6 — Sincronizar documentação técnica e mapa de arquivos com a nova estrutura `src/js/`**
  - *Critério de pronto:* Documentos arquiteturais e mapa de arquivos refletindo fielmente os novos diretórios por assunto, o contrato de traduções em JSON e a camada de funil.

---

## Milestone 7 — Estrutura Multi-Idioma (`/` e `/projetos/` em `PT`/`EN`/`ES`), Pré-Renderização, SEO/GEO e Fallback `PT-BR`

- [x] **Issue 7.1 — Criar dicionários base `en.json` e `es.json` com trava de paridade e fallback automático para `pt-BR`**
  - *Critério de pronto:* `pt-BR.json`, `en.json` e `es.json` estruturados em paridade para a vitrine de `/projetos/`, com motor cliente e pré-renderizador configurados para herdar automaticamente o original `pt-BR.json` sempre que um idioma ou chave nova ainda não estiver traduzida.
- [x] **Issue 7.2 — Concluir o serviço de idiomas e o seletor visual `PT | EN | ES` no cabeçalho**
  - *Critério de pronto:* O seletor abre a rota equivalente no idioma escolhido conservando o parâmetro `foco` quando presente, atualizando idioma do documento, título da aba, metadados e mensagens de atendimento sem recarregamentos quebrados.
- [x] **Issue 7.3 — Habilitar pré-renderização multi-idioma compartilhada no servidor local e no empacotador**
  - *Critério de pronto:* O servidor de desenvolvimento e o empacotador usam o mesmo motor sobre os dicionários JSON para entregar `/projetos/`, `/projetos/en/` e `/projetos/es/`; com JavaScript desativado, o HTML inicial já exibe título, oferta e link de WhatsApp no idioma da rota (ou fallback `pt-BR`). A geração de `00_Dist/` continua bloqueada até autorização na Milestone 14.
- [x] **Issue 7.4 — Configurar SEO internacional (`hreflang`, `canonical`, Open Graph) e dados estruturados SEO/GEO**
  - *Critério de pronto:* Marcações canônicas, alternativas entre Português, Inglês e Espanhol e metadados estruturados JSON-LD localizados descrevendo organização, serviços, serviços rápidos, liderança e catálogo para buscadores tradicionais e motores de inteligência artificial.
- [x] **Issue 7.5 — Estender sincronização cliente de links WhatsApp (`data-i18n-wa`), governança (`README.md`/`PLAN.md`) e validação de `00_Dist/` para 100% do ecossistema (`/` e `/projetos/`)**
  - *Critério de pronto:* Serviço de idiomas no cliente sincronizando também links `data-i18n-wa` na Home e em `/projetos/`, teste de integridade condicional de `00_Dist/` validando tanto a raiz da Home (`/`, `/en/`, `/es/`, `.htaccess` e bloqueio de `home.html` bruto) quanto `/projetos/` nas três rotas, e documentação de entrada (`README.md`, `PLAN.md` e `package.json`) refletindo o ecossistema completo.

---

## Milestone 8 — LGPD (`ConsentManager`) e Telemetria Não-Bloqueante (GA4 e Clarity) em Todo o Site

- [x] **Issue 8.1 — Implementar gestor de consentimento LGPD não-bloqueante e revogável (`ConsentManager`)**
  - *Critério de pronto:* Barra discreta em estilo vidro localizada permitindo aceitar ou recusar métricas analíticas, inicializando armazenamento analítico como negado por padrão (Consent Mode v2), sem bloquear a leitura e com opção permanente no rodapé para alterar ou revogar a escolha.
- [x] **Issue 8.2 — Integrar Google Analytics 4 (`G-LZFS6811MH`) e Microsoft Clarity (`xnmi1497iy`) sem impacto no carregamento inicial**
  - *Critério de pronto:* Ambos os serviços respeitam estritamente o consentimento LGPD e só são carregados após a pintura crítica inicial da página, sem gravar cookies analíticos antes do aceite.
- [x] **Issue 8.3 — Assinar eventos de idioma, portfólio e funil B2B no barramento para medição completa**
  - *Critério de pronto:* GA4 e Clarity registram automaticamente o idioma ativo (`/projetos/`, `/en/`, `/es/`), campanhas `?foco=...`, filtros aplicados, abertura de cases e cliques do diagnóstico para WhatsApp sem precisar alterar outros módulos.
- [x] **Issue 8.4 — Estender telemetria orientada a eventos (GA4 + Clarity) para a Home (`/`), alternância de idioma (`PT | EN | ES`) e pontes de navegação para `/projetos/`**
  - *Critério de pronto:* Seletor `PT | EN | ES` emitindo efetivamente o evento de troca de idioma no barramento em ambas as páginas, cliques nos CTAs de WhatsApp da Home e links `data-projects-link` (incluindo atalho rápido e cards de *Projetos Ideais*) registrados com distinção de `page_kind` (`home` vs `projects`) em GA4 e Clarity exclusivamente sob consentimento LGPD, com cobertura automatizada em `tests/telemetryConsent.test.mjs`.

---

## Milestone 9 — Replicação da Home (`https://dula.one/`) 100% em `PT-BR` na Arquitetura Compartilhada

- [x] **Issue 9.1 — Mapear integralmente seções, narrativa e ativos oficiais da Home atual (`https://dula.one/`)**
  - *Critério de pronto:* Inventário fiel da Home em produção (Hero, barra de indicadores institucionais, Para Quem a Dula.One Existe, Serviços, Resultados, ponte direta para Serviços Rápidos e Portfólio em `/projetos/`, e Rodapé) reaproveitando os ativos oficiais já salvos no repositório, livre de WordPress/Elementor e em conformidade total com NDA Zero-Leak, ocultação nominal de empregadores prévios e grafia bicolor NewDreams.
- [x] **Issue 9.2 — Construir o documento HTML/CSS da nova Home (`src/home.html` + `src/styles/home.css`) em `PT-BR`**
  - *Critério de pronto:* Nova Home estruturada em HTML5 semântico compartilhando tokens, superfícies `.glass`, escala tipográfica ergonômica widescreen e cabeçalho/rodapé unificados com `/projetos/`, sem qualquer atributo de estilo inline e sem duplicar regras CSS.
- [x] **Issue 9.3 — Registrar 100% das chaves da Home em `pt-BR.json` e habilitar pré-renderização com fallback `PT-BR` nas rotas `/`, `/en/` e `/es/`**
  - *Critério de pronto:* Todo o conteúdo textual e atributos acessíveis da Home adicionados exclusivamente ao dicionário-mestre `pt-BR.json` primeiro, enquanto o pré-renderizador compartilhado entrega `/` em Português e atende `/en/` e `/es/` herdando automaticamente `pt-BR` por fallback até a Milestone 11.
- [x] **Issue 9.4 — Conectar a Home ao `app.js`, LGPD, GA4/Clarity, SEO/GEO e navegação fluida para `/projetos/`**
  - *Critério de pronto:* Menu móvel, contadores, banner LGPD, GA4 (`G-LZFS6811MH`), Clarity (`xnmi1497iy`), `hreflang`, `canonical`, Open Graph e JSON-LD ativos na Home com transição clara para `/projetos/` e `/projetos/?foco=express-page`.

---

## Milestone 10 — Toque Final Unificado (Home + `/projetos/`): Animações GPU `reactbits.dev`, CWV e WCAG 2.2 AA

- [x] **Issue 10.1 — Implementar animações e micro-interações GPU estilo `reactbits.dev` em toda a aplicação**
  - *Critério de pronto:* Efeitos compartilhados leves em GPU (`SpotlightCard`, `ShinyText`, `GlareHover`) sobre os cartões da Home e de `/projetos/`, efeito luminoso progressivo da esquerda para a direita percorrendo o pontilhado da trilha de *Como Trabalhamos* (iluminando sequencialmente as etapas `01` a `05`), somados às animações imersivas da Home em Canvas/GPU (fundo cósmico estilo Aurora/Particles/Beams, entrada cinética BlurText/SplitText sem atrasar o LCP e micro-atração sutil nos CTAs em desktop), restritos a ponteiro fino onde aplicável e respeitando integralmente `prefers-reduced-motion`.
- [x] **Issue 10.2 — Otimizar fontes, ativos críticos e Core Web Vitals (LCP, CLS e INP) em Home e `/projetos/`**
  - *Critério de pronto:* Estratégia única de carregamento de fontes, dimensões explícitas, prioridades críticas e interatividade validada sobre as duas páginas já completas com animações GPU e telemetria, garantindo zero salto de layout e resposta imediata em filtros e no diagnóstico.
- [x] **Issue 10.3 — Validar orçamento de peso e fluidez em dispositivos móveis**
  - *Critério de pronto:* Conjunto total de scripts próprios mantido enxuto em todo o ecossistema sem dependências externas pesadas, com rolagem e toque suaves em smartphones.
- [x] **Issue 10.4 — Auditar acessibilidade completa por teclado, leitores de tela e contraste (WCAG 2.2 AA) nas duas páginas**
  - *Critério de pronto:* Ordem lógica de foco, anúncios `aria-live`, hierarquia de títulos, contraste sobre vidro e fundo animado e alvos de toque mínimos aprovados simultaneamente na Home e em `/projetos/`.
- [x] **Issue 10.5 — Fechar paridade integral de micro-interações GPU (`ShinyText` e `ScrollReveal`) entre Home e `/projetos/`**
  - *Critério de pronto:* Brilho `ShinyText` estendido ao destaque do Hero de `/projetos/` (`.gradient-text-hero`) e seções abaixo da dobra de `/projetos/` (`.method-grid`, `.stack-grid` e `.leadership-card`) integradas ao `ScrollReveal` sem impactar o LCP nem `prefers-reduced-motion`, mantendo 100% de consistência visual entre as duas páginas.

---

## Milestone 11 — Fechamento Final Multi-Idioma (`EN` e `ES`) sobre 100% do Site Concluído em `PT-BR`

- [x] **Issue 11.1 — Traduzir 100% da Home e sincronizar revisões finais em `en.json` e `es.json`**
  - *Critério de pronto:* Com todas as telas, textos e ajustes finais congelados em `pt-BR.json`, os dicionários `en.json` e `es.json` recebem a tradução completa de 100% do site (Home + `/projetos/`) sem chaves pendentes nem fallback residual, mantendo NDA Zero-Leak, `Dula.One`, `NewDreams` bicolor e zero preços fixos.
- [x] **Issue 11.2 — Validar paridade 100%, pré-renderização estática e SEO/GEO completo nas 6 rotas**
  - *Critério de pronto:* Teste automatizado aprovando paridade total entre `pt-BR.json`, `en.json` e `es.json` e confirmando títulos, metadados `hreflang`, `canonical`, Open Graph e JSON-LD localizados em `/`, `/en/`, `/es/`, `/projetos/`, `/projetos/en/` e `/projetos/es/` mesmo com JavaScript desativado.

---

## Milestone 12 — Expansão do Portfólio Público (Novos Projetos Autorizados & Links Oficiais em `PT`/`EN`/`ES`)

- [x] **Issue 12.1 — Incluir `NE.ON(E) PONG ARCADE` (`https://apps.dula.one/pong/`) no catálogo de projetos (`PT`/`EN`/`ES`)**
  - *Critério de pronto:* Case cadastrado no `PortfolioRepository.js` com URL HTTPS oficial validada e ficha completa traduzida nos 3 dicionários (`pt-BR.json`, `en.json`, `es.json`) mantendo 100% de paridade.
- [x] **Issue 12.2 — Incluir `WhatsLink.me` (`https://whatslink.me/`) no catálogo de projetos (`PT`/`EN`/`ES`)**
  - *Critério de pronto:* Case cadastrado no `PortfolioRepository.js` com URL HTTPS oficial e ficha completa traduzida em `PT`, `EN` e `ES`, preservando NDA Zero-Leak e paridade integral.
- [x] **Issue 12.3 — Incluir projeto `Kizuna 2026` (`https://see.newdreams.studio/app/kizuna2026/`) com `NewDreams` Studio™ (vídeos, modelos 3D e sistema de totens) no catálogo (`PT`/`EN`/`ES`)**
  - *Critério de pronto:* Case cadastrado no `PortfolioRepository.js` destacando a frente *Systems + Arts* (criação de vídeos, modelos 3D e sistema interativo de totens) com link oficial `https://see.newdreams.studio/app/kizuna2026/`, grafia bicolor `NewDreams` e tradução completa nos 3 idiomas.
- [x] **Issue 12.4 — Incluir `Fracta` (`https://apps.dula.one/fracta/`) no catálogo de projetos (`PT`/`EN`/`ES`)**
  - *Critério de pronto:* Case cadastrado no `PortfolioRepository.js` com URL HTTPS oficial e ficha técnica completa nos 3 idiomas (`pt-BR`, `en`, `es`) sem quebrar paridade nem orçamento de peso.
- [x] **Issue 12.5 — Revisar e consolidar links externos dos projetos já listados (`Oranges Marketing`, `iinoc’ia`, `Studio Alta Vista`, `NewDreams` Studio™), contadores do catálogo e testes automatizados**
  - *Critério de pronto:* URLs externas confirmadas com o titular (incluindo definição do link oficial de `Oranges Marketing` entre `somosoranges.com.br` e o endereço de homologação), contadores iniciais/dinâmicos de categorias sincronizados em `src/index.html` e suíte `npm test` 100% aprovada.

---

## Milestone 13 — Páginas Funil Dedicadas, Página 404 Interativa & Guia Interno B2B

- [x] **Issue 13.1 — Arquitetar e construir as Páginas Funil dedicadas (*Single-CTA*) para divulgação e campanhas (`PT-BR First`)**
  - *Critério de pronto:* Páginas funil enxutas e focadas em conversão direta (sem distrações de navegação) compartilhando tokens `.glass`, escala tipográfica ergonômica, micro-interações GPU, consentimento LGPD e telemetria GA4/Clarity, destacando a oferta da campanha (`?foco=...`), provas sociais autorizadas e o Diagnóstico Rápido em 3 Cliques logo nas primeiras dobras.
- [x] **Issue 13.2 — Integrar rotas de Página Funil ao pré-renderizador estático (`PT`/`EN`/`ES`), traduções 100% em paridade, `devServer.mjs`, `build.mjs` e testes automatizados**
  - *Critério de pronto:* Todas as rotas das páginas funil pré-renderizadas em `PT`, `EN` e `ES` com `hreflang`, `canonical`, Open Graph, JSON-LD, zero CSS inline, fallback `pt-BR` e cobertura na suíte automatizada (`npm test`), mantendo `00_Dist/` bloqueado até a Milestone 14.
- [x] **Issue 13.3 — Substituir o vídeo legado de 404 por Página 404 Interativa em Canvas 2D + CSS GPU (`PT`/`EN`/`ES` e `.htaccess`)**
  - *Critério de pronto:* Nova `src/404.html` com campo gravitacional de partículas formando o `404` interativo ao mouse/toque, detecção automática de idioma pela rota acessada (`PT`, `EN` ou `ES`), suporte integral a `prefers-reduced-motion: reduce`, atalhos de recuperação (`/`, `/projetos/`, `/comecar/` e WhatsApp), `ErrorDocument 404 /404.html` no `.htaccess` e cobertura completa em `npm test`.
- [ ] **Issue 13.4 — Preparar o guia interno de prospecção B2B (`00_DevInfo/B2B-OUTREACH-FUNNEL.md`)**
  - *Critério de pronto:* Guia interno em `00_DevInfo/` associando cada oferta rápida a um perfil de empresa (ICP), sinais observáveis públicos, abordagens curtas (WhatsApp/LinkedIn/E-mail), porta institucional via Home (`/`), páginas funil (`/comecar/?foco=...`) e catálogo (`/projetos/?foco=...`).

### Meta comercial — pós-publicação (acompanhamento próprio)

- [ ] **Issue 13.5 — Enviar 60 abordagens B2B, realizar 10 reuniões de diagnóstico e fechar 2 a 3 contratos de serviço rápido com entrada de 50% recebida à vista**
  - *Critério de pronto:* Controle interno registrando empresa, oferta, etapa e próximo contato (abordagem enviada, reunião realizada, contrato assinado e entrada recebida). A campanha usa os links publicados e corre em paralelo, sem bloquear a Milestone 14.

---

## Milestone 14 — Suíte Final de Qualidade, Homologação e Geração Autorizada de `00_Dist/`

- [x] **Issue 14.1 — Consolidar e validar a suíte completa de testes automatizados (Home + `/projetos/` + `/visual/` + Páginas Funil + `404` nos 3 idiomas)**
  - *Critério de pronto:* Suíte integral com `40 / 40` testes aprovados cobrindo consultas OOP, bloqueio NDA e ocultação nominal de empregadores, paridade 100% em três idiomas, fallback, páginas funil, `/visual/`, `404`, modo `?foco=`, LGPD (GA4/Clarity explícitos), ausência de estilos inline, piso tipográfico e integridade de links.
- [x] **Issue 14.2 — Homologar todas as rotas e fluxos interativos em navegador e validar métricas de produção na Hostinger**
  - *Critério de pronto:* Verificação completa em desktop e celular concluída e validada no ar em `https://dula.one/` (2026-12-06): **Google PageSpeed Insights Desktop `100/100/100/100` + `2/2` Navegação Agêntica**, **Mobile `99/100/100/100` + `2/2` (`TBT 0ms`, `CLS 0.000`, `LCP 1.5s`)**, e **Hostinger Speed Test / Chrome Lighthouse `96–100` Perf + `100` A11y / Boas Práticas / SEO**.
- [x] **Issue 14.3 — Gerar e publicar o pacote final `00_Dist/` após comando explícito do usuário**
  - *Critério de pronto:* Pacote de produção gerado em `00_Dist/` (`283` arquivos estáticos com poda seletiva de `assets/visual/` + `13` rotas pré-renderizadas + `robots.txt` + `sitemap.xml` + `.htaccess` endurecido com HSTS/cache/compressão) e publicado em produção na Hostinger.

---

## Milestone 15 — Vitrine Visual (`/visual/`), Lente Dupla (`Engenharia | Visual`) & Faixa Visual na Home

- [x] **Issue 15.1 — Construir a Vitrine Visual (`/visual/`) em arquitetura 90% Visual-First (`VisualShowcaseRepository`, `VisualShowcaseView` e `VisualLightboxController`)**
  - *Critério de pronto:* Nova página `src/visual.html` + `src/styles/visual.css` organizada em 3 palcos (Sites Imersivos com captura real vertical estilo cardápio do Somos Oranges, Vídeos & Animações com IA com fachada YouTube sob clique e Softwares/Webapps livres de NDA), Lightbox nativo `<dialog closedby="any">` com quadro rolável e zero CSS inline.
- [x] **Issue 15.2 — Conectar o Seletor de Lente (`Engenharia | Visual`) entre `/projetos/` e `/visual/` e adicionar a Faixa Visual enxuta na Home (`/`)**
  - *Critério de pronto:* Controle segmentado `.lens-switcher` presente no topo de `/projetos/` e `/visual/` e faixa `#vitrine-visual` com 3 previews clicáveis (`loading="lazy" decoding="async"`) integrada à Home preservando integralmente as 7 seções originais.
- [x] **Issue 15.3 — Integrar `/visual/` ao motor de pré-renderização multi-idioma (`PT`/`EN`/`ES`), SEO/GEO (`12` rotas no `sitemap.xml`), `devServer.mjs`, `build.mjs` e `syncAssets.mjs`**
  - *Critério de pronto:* Rotas `/visual/`, `/visual/en/` e `/visual/es/` atendidas ao vivo no servidor local e empacotadas em `00_Dist/visual/`, com 100% de paridade nos dicionários JSON, fallback `pt-BR` e sincronização das 9 peças em `00_DevInfo/Assets/Visual/` → `src/assets/visual/`.
- [x] **Issue 15.4 — Estender a suíte automatizada (`npm test`) e telemetria LGPD para cobrir integralmente `/visual/`**
  - *Critério de pronto:* Cobertura completa nas suítes de integridade, padrões HTML/NewDreams, NDA Zero-Leak, i18n, CWV, efeitos GPU, orçamento por rota CSS (`<= 75 KB`), WCAG 2.2 AA e eventos LGPD em `TelemetryService`.
- [x] **Issue 15.5 — Galeria dinâmica multi-imagem automática (`visualManifestBuilder.mjs`), grade uniforme 2x2 no Palco 1, novos cases (`iinoc.com` + `Duszt iinocKids Manager`) e copywriting revisado nos 3 idiomas**
  - *Critério de pronto:* Varredura recursiva de `src/assets/visual/` reconhecendo subpastas e prefixos em `.webp`/`.jpg`/`.png`/`.svg`, Lightbox interativo com navegação por setas/miniaturas/teclado e rolagem integral sem bordas laterais para capturas de página inteira, remoção temporária de AeroPost em `/visual/`, adição de `iinoc.com` (com aviso de fase alicerce) e `Duszt iinocKids Manager` (em `/visual/` e `/projetos/`), além de sincronização aditiva que preserva capturas do usuário.
- [x] **Issue 15.6 — Homologar todas as capturas reais em `/visual/` nas 5 resoluções e regenerar `00_Dist/`**
  - *Critério de pronto:* Execução de `npm run sync-assets`, `npm run build` e `npm test` concluída sem falhas (`40 / 40` testes aprovados), com as 11 peças reais homologadas (incluindo `NE.ON(E) Pong` e `WhatsLink` separados e `youtubeId: 'WXmMPx1fg5U'` ativo em `Kizuna 2026`), pacote publicado em `00_Dist/` e validado no ar.

---

## Milestone 16 — Modo Duplo Visual (`Futurista` Padrão | `Minimalista / Engenharia`), Seletor de Entrada e Garantia de Regressão

- [x] **Issue 16.0 — Validar suíte baseline e blindar contrato do site atual (Modo Futurista Padrão) antes das alterações visuais**
  - *Critério de pronto:* Suíte atual (`npm test`, `40 / 40`) confirmada na branch `feat/minimal-engineering-mode` e testes automatizados de contrato adicionados/validados garantindo que o comportamento padrão vigente permaneça intacto por default (sem `data-visual-mode="minimal"` na abertura, ativos espaciais `bg-hero-d.webp`/`bg-loop.webp`, `CosmicBackdropCanvas`, `MotionEffectsController`, barra LGPD, rotas canônicas pré-renderizadas, filtros e modais operando sem regressão).
- [x] **Issue 16.1 — Arquitetar `VisualModeManager` (OOP + `EventBus`), persistência funcional e pré-carregamento anti-FOUC sem script inline**
  - *Critério de pronto:* Novo módulo OOP (`VisualModeManager`) gerenciando `'futuristic'` (padrão) e `'minimal'`, persistindo preferência de UI em `localStorage` (`dula_one_visual_mode_v1`) sem depender do aceite analítico LGPD, aplicando `data-visual-mode` em `<html>` antes da pintura inicial via script externo compatível com `cwvPerformance.test.mjs`, sincronizando `theme-color` e pausando/reativando `CosmicBackdropCanvas` e `MotionEffectsController` em tempo real sem vazamento de memória.
- [x] **Issue 16.2 — Construir o tema sóbrio de Engenharia (`minimal-mode.css` + tokens semânticos) conforme `design-taste-frontend`, `emil-design-eng` e `modern-web-guidance`**
  - *Critério de pronto:* Folha dedicada `src/styles/minimal-mode.css` vinculada às 5 páginas (`home.html`, `index.html`, `funnel.html`, `visual.html`, `404.html`), removendo no estado `html[data-visual-mode="minimal"]` o fundo espacial, glows neon, gradientes saturados, `backdrop-filter` pesado, `Orbitron` de destaque, `Spotlight`/`Glare` e loops contínuos; entregando estética sóbria de engenharia com alto contraste WCAG AA, bordas finas, micro-interações quietas e respeito integral ao orçamento de peso (`<= 75 KB` CSS por rota / `<= 120 KB` agregado).
- [x] **Issue 16.3 — Implementar Popup de Escolha na Entrada (sem impactar LCP/LGPD) + Seletor Permanente no Header (`PT`/`EN`/`ES`)**
  - *Critério de pronto:* Seletor inicial exibido apenas quando não houver preferência gravada (após pintura da dobra inicial e coordenado com `#lgpd-consent-bar` sem sobreposição de foco/camada), permitindo escolher entre **Futurista (Imersivo)** e **Minimalista (Engenharia)**; somado a botão/pill acessível no `.header-bar` ao lado de `PT | EN | ES` para alternar em tempo real em todas as páginas, com 100% de paridade nos dicionários `pt-BR.json`, `en.json`, `es.json` e evento desacoplado no `EventBus`.
- [x] **Issue 16.4 — Estender a suíte automatizada (`npm test`) para cobrir ambos os modos, paridade i18n, CWV, WCAG 2.2 AA e orçamentos**
  - *Critério de pronto:* Testes unitários e estruturais garantindo: (1) modo padrão `futuristic` preservado sem regressões visuais/funcionais; (2) alternância determinística `futuristic` ↔ `minimal`, pausa de canvas/efeitos e persistência em `VisualModeManager`; (3) paridade 100% nas traduções `PT`/`EN`/`ES` e marca `Dula.One` / `NewDreams`; (4) zero `style` inline, zero `<script>` executável inline, piso tipográfico `>= 0.875rem` e orçamentos JS/CSS/WCAG aprovados.
- [x] **Issue 16.5 — Homologar visualmente os dois modos (`Desktop` + `Mobile` nas 5 páginas), sincronizar docs e gerar pacote `00_Dist/`**
  - *Critério de pronto:* Fluxo completo validado ao vivo (`npm run dev`) em `/`, `/projetos/`, `/comecar/`, `/visual/` e `404` nos dois modos visuais (Desktop + Mobile), suíte `npm test` (`47 / 47`) e `npm run build` (`303` arquivos estáticos + `13` rotas pré-renderizadas em `00_Dist/`) 100% aprovados, e regra permanente (multi-idioma `PT | EN | ES` + dois estados visuais `Futurista` e `Minimalista`) sincronizada em `FileMap.md`, `INFRASTRUCTURE.md`, `INFRASTRUCTURE-LANDING.md` e `TASKS.md` antes do merge na `main`.

---

## Backlog Opcional Pós-Lançamento (Não Bloqueante)

Itens mapeados apenas como melhorias incrementais opcionais — não impedem operação nem evoluções futuras:
- [ ] **Refatoração DRY/SSOT de utilitários internos (opcional):** Unificar as 6 pequenas duplicidades levantadas na auditoria técnica (`VISUAL_ITEM_IDS` entre `visualManifestBuilder.mjs` e `VisualShowcaseRepository.js`; helpers de `<dialog>` entre `CaseDialogController.js` e `VisualLightboxController.js`; mapas de rotas canônicas entre `i18nPrerender.mjs` e `seoFilesGenerator.mjs`; `VALID_STAGES` em `VisualShowcaseView.js` vs `VisualShowcaseRepository.getCategories()`; `upsertImgAttribute` vs `upsertTagAttribute`; e revisão de uso de `brand/logo-dula-one-mono.svg`).
- [ ] **Arquivo `/llms.txt` na raiz (opcional):** Criação de resumo estruturado em texto plano para ampliar ainda mais a cobertura de GEO / indexação por modelos de IA.
- [ ] **Acompanhamento comercial B2B (Issues `13.4` e `13.5`):** Guia interno `00_DevInfo/B2B-OUTREACH-FUNNEL.md` e meta pós-publicação de prospecção B2B utilizando as rotas já publicadas.
