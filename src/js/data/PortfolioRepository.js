/**
 * Repositorio estrutural de categorias, projetos realizados, metodo e stack da `Dula.One`.
 *
 * Responsabilidade: centralizar exclusivamente identificadores neutros de idioma,
 * classificacoes, flags de destaque, icones e URLs externas HTTPS dos projetos
 * sanitizados (NDA Zero-Leak e ocultacao nominal de empregadores previos),
 * compondo os campos textuais a partir do `I18nService`.
 */

const PORTFOLIO_CATEGORIES_DATA = Object.freeze([
  { id: 'all' },
  { id: 'industrial' },
  { id: 'systems-rpa' },
  { id: 'web-ux' },
  { id: '3d-ai-lab' },
]);

const PORTFOLIO_PROJECTS_DATA = Object.freeze([
  // =========================================================================
  // NIVEL 1 — 6 CASES ANCORA EM DESTAQUE (`isFeatured: true`)
  // =========================================================================
  {
    id: 'industrial-transformation-ndasafe',
    category: 'industrial',
    isFeatured: true,
    icon: './assets/icons/ico-ind-400.webp',
    externalUrl: null,
  },
  {
    id: 'sap-cloud-inventory-multiunit',
    category: 'industrial',
    isFeatured: true,
    icon: './assets/icons/ico-integra-400.webp',
    externalUrl: null,
  },
  {
    id: 'capex-industrial-governance',
    category: 'industrial',
    isFeatured: true,
    icon: './assets/icons/ico-barras-400.webp',
    externalUrl: null,
  },
  {
    id: 'aeropost-saas-lgpd',
    category: 'systems-rpa',
    isFeatured: true,
    icon: './assets/icons/ico-shild-400.webp',
    externalUrl: null,
  },
  {
    id: 'pycorreio-rpa-invoices',
    category: 'systems-rpa',
    isFeatured: true,
    icon: './assets/icons/ico-clock-400.webp',
    externalUrl: null,
  },
  {
    id: 'pdm-wms-textile-industry',
    category: 'industrial',
    isFeatured: true,
    icon: './assets/icons/ico-server-400.webp',
    externalUrl: null,
  },

  // =========================================================================
  // NIVEL 2 — DEMAIS PROJETOS DO CATALOGO COMPLETO
  // =========================================================================
  {
    id: 'industrial-engineering-ete-automation',
    category: 'industrial',
    isFeatured: false,
    icon: './assets/icons/ico-engr-400.webp',
    externalUrl: null,
  },
  {
    id: 'aerocar-trackone',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-code-400.webp',
    externalUrl: null,
  },
  {
    id: 'aerostock-almoxarifado',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-server-400.webp',
    externalUrl: null,
  },
  {
    id: 'destari-rpg-platform',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-chip-400.webp',
    externalUrl: null,
  },
  {
    id: 'dula-one-open-lab',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-rocket-400.webp',
    externalUrl: 'https://github.com/paduladiego',
  },
  {
    id: 'aya-collection-pedido-facil',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-code-400.webp',
    externalUrl: null,
  },
  {
    id: 'whatslink-me-generator',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-phone-400.webp',
    externalUrl: 'https://whatslink.me/',
  },
  {
    id: 'fracta-media-processor',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-autmo-400.webp',
    externalUrl: 'https://apps.dula.one/fracta/',
  },
  {
    id: 'iinockids-manager-app',
    category: 'systems-rpa',
    isFeatured: false,
    icon: './assets/icons/ico-code-400.webp',
    externalUrl: null,
  },
  {
    id: 'newdreams-studio-web',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-uiux-400.webp',
    externalUrl: 'https://newdreams.studio',
  },
  {
    id: 'somos-oranges-web',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-world.webp',
    externalUrl: 'https://somosoranges.com.br',
  },
  {
    id: 'iinoc-ia-portal',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-world.webp',
    externalUrl: 'https://iinoc.com',
  },
  {
    id: 'rosimere-pereira-web',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-uiux-400.webp',
    externalUrl: null,
  },
  {
    id: 'focuus-auditoria-fiscal',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-shild-400.webp',
    externalUrl: 'https://focuus.com.br',
  },
  {
    id: 'blossom-consulting-web',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-world.webp',
    externalUrl: 'https://blossom.consulting',
  },
  {
    id: 'studio-alta-vista',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-uiux-400.webp',
    externalUrl: 'https://studioaltavista.com.br',
  },
  {
    id: 'mvp-it-corporate',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-server-400.webp',
    externalUrl: 'https://mvpit.com.br',
  },
  {
    id: 'desire-studios-portal',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-world.webp',
    externalUrl: 'https://desire.earth',
  },
  {
    id: 'forum-cultura-peruibe',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-world.webp',
    externalUrl: null,
  },
  {
    id: 'vetbiopet-web',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-uiux-400.webp',
    externalUrl: null,
  },
  {
    id: 'gilson-bargieri-wp',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-code-400.webp',
    externalUrl: null,
  },
  {
    id: 'campanhas-digitais-alta-demanda',
    category: 'web-ux',
    isFeatured: false,
    icon: './assets/icons/ico-server-400.webp',
    externalUrl: null,
  },
  {
    id: 'imagem-one-gastronomia',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-cube-400.webp',
    externalUrl: null,
  },
  {
    id: 'blender-3d-industrial-behance',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-cube-400.webp',
    externalUrl: 'https://www.behance.net/paduladiego',
  },
  {
    id: 'ia-audiovisual-pipelines',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-autmo-400.webp',
    externalUrl: null,
  },
  {
    id: 'gestao-editorial-desire',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-champion.webp',
    externalUrl: 'https://desire.earth',
  },
  {
    id: 'neone-pong-arcade',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-chip-400.webp',
    externalUrl: 'https://apps.dula.one/pong/',
  },
  {
    id: 'kizuna-2026-newdreams',
    category: '3d-ai-lab',
    isFeatured: false,
    icon: './assets/icons/ico-cube-400.webp',
    externalUrl: 'https://see.newdreams.studio/app/kizuna2026/',
  },
]);

const METHOD_STEPS_DATA = Object.freeze([
  { id: 'understand', stepNumber: '01', icon: './assets/icons/ico-lupa-400.webp' },
  { id: 'plan', stepNumber: '02', icon: './assets/icons/ico-alvo-400.webp' },
  { id: 'develop', stepNumber: '03', icon: './assets/icons/ico-chip-400.webp' },
  { id: 'deliver', stepNumber: '04', icon: './assets/icons/ico-rocket-400.webp' },
  { id: 'evolve', stepNumber: '05', icon: './assets/icons/ico-cresc-400.webp' },
]);

const TECH_STACK_GROUPS_DATA = Object.freeze([
  {
    id: 'engineering-pmo',
    items: Object.freeze(['BPMN', 'Lean / PDCA', 'CAPEX', 'PMO', 'PDM / Taxonomia', 'AutoCAD']),
  },
  {
    id: 'erp-bi',
    items: Object.freeze(['SAP S/4HANA (MM/WM/EWM)', 'WMS', 'Power BI', 'SharePoint', 'M365 / Workspace']),
  },
  {
    id: 'dev-rpa',
    items: Object.freeze(['Python & Flask', 'RPA / Scraping', 'JavaScript', 'PostgreSQL / SQLite', 'APIs REST & PHP', 'WordPress']),
  },
  {
    id: 'ai-data',
    items: Object.freeze(['IA Generativa', 'Copilot Studio', 'Azure OpenAI', 'Databricks', 'Visão Computacional']),
  },
  {
    id: 'design-3d',
    items: Object.freeze(['Figma', 'Design Systems', 'WAI-ARIA', 'Blender 3D', 'Digital Twins']),
  },
]);

/**
 * Repositorio de portfolio e composicao localizada via `I18nService`.
 */
export class PortfolioRepository {
  /**
   * Retorna os identificadores estruturais das categorias de filtro.
   *
   * @returns {typeof PORTFOLIO_CATEGORIES_DATA} Lista congelada de categorias.
   */
  getCategories() {
    return PORTFOLIO_CATEGORIES_DATA;
  }

  /**
   * Retorna os metadados estruturais neutros dos projetos do catalogo.
   *
   * @returns {typeof PORTFOLIO_PROJECTS_DATA} Lista congelada de projetos.
   */
  getProjects() {
    return PORTFOLIO_PROJECTS_DATA;
  }

  /**
   * Retorna as 5 etapas estruturais do Metodo `Dula.One`.
   *
   * @returns {typeof METHOD_STEPS_DATA} Etapas com numero e icone.
   */
  getMethodSteps() {
    return METHOD_STEPS_DATA;
  }

  /**
   * Retorna os 5 grupos da matriz tecnologica.
   *
   * @returns {typeof TECH_STACK_GROUPS_DATA} Grupos tecnologicos congelados.
   */
  getTechStackGroups() {
    return TECH_STACK_GROUPS_DATA;
  }

  /**
   * Compila categorias com rotulos traduzidos pelo `I18nService`.
   *
   * @param {{ t: (key: string) => string }} i18nService Servico de traducoes ativo.
   * @returns {Array<{ id: string, label: string }>} Categorias prontas para renderizacao.
   */
  getLocalizedCategories(i18nService) {
    return PORTFOLIO_CATEGORIES_DATA.map((category) => ({
      id: category.id,
      label: i18nService.t(`catalog.categories.${category.id}`) || category.id,
    }));
  }

  /**
   * Compila o catalogo completo mesclando os metadados estruturais com os textos
   * do idioma ativo em `I18nService`.
   *
   * @param {{ t: (key: string) => string, tArray: (key: string) => Array<string>, hasKey: (key: string) => boolean }} i18nService Servico de traducoes ativo.
   * @returns {Array<Object>} Projetos completos e localizados para busca, cards e modal.
   */
  getLocalizedProjects(i18nService) {
    return PORTFOLIO_PROJECTS_DATA.map((meta) => {
      const prefix = `projects.${meta.id}`;
      const categoryLabel = i18nService.t(`catalog.categories.${meta.category}`) || meta.category;
      const externalLabel = i18nService.hasKey(`${prefix}.externalLabel`)
        ? i18nService.t(`${prefix}.externalLabel`)
        : null;

      return {
        id: meta.id,
        category: meta.category,
        categoryLabel,
        isFeatured: meta.isFeatured,
        icon: meta.icon,
        externalUrl: meta.externalUrl,
        externalLabel,
        title: i18nService.t(`${prefix}.title`),
        clientOrContext: i18nService.t(`${prefix}.clientOrContext`),
        year: i18nService.t(`${prefix}.year`),
        impactMetric: i18nService.t(`${prefix}.impactMetric`),
        impactHighlight: i18nService.t(`${prefix}.impactHighlight`),
        summary: i18nService.t(`${prefix}.summary`),
        challenge: i18nService.t(`${prefix}.challenge`),
        solutionSteps: i18nService.tArray(`${prefix}.solutionSteps`),
        results: i18nService.t(`${prefix}.results`),
        tags: i18nService.tArray(`${prefix}.tags`),
      };
    });
  }
}
