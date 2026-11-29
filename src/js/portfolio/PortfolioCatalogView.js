/**
 * Visualizacao OOP do catalogo completo de projetos, filtros por categoria,
 * atalhos rapidos do Hero e destaque de cases relacionados ao funil `?foco=`.
 *
 * Responsabilidade: renderizar cartoes e chips de forma segura (sem `innerHTML`),
 * sincronizar filtros e busca com a URL e acionar o `CaseDialogController`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

/**
 * Controlador de apresentacao do catalogo filtravel da `Dula.One`.
 */
export class PortfolioCatalogView {
  /**
   * Inicializa a view do catalogo recebendo todas as dependencias por injecao.
   *
   * @param {{
   *   portfolioRepository: import('../data/PortfolioRepository.js').PortfolioRepository,
   *   queryService: import('./PortfolioQueryService.js').PortfolioQueryService,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   domSanitizer: import('../core/DomSanitizer.js').DomSanitizer,
   *   dialogController: import('./CaseDialogController.js').CaseDialogController,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document
   * }} dependencies Dependencias da camada de apresentacao.
   */
  constructor({
    portfolioRepository,
    queryService,
    i18nService,
    domSanitizer,
    dialogController,
    eventBus = null,
    root = document,
  }) {
    this.portfolioRepository = portfolioRepository;
    this.queryService = queryService;
    this.i18nService = i18nService;
    this.domSanitizer = domSanitizer;
    this.dialogController = dialogController;
    this.eventBus = eventBus;
    this.root = root;

    this.categories = [];
    this.projects = [];
    this.categoryCounts = {};
    this.validCategoryIds = new Set();
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.highlightedProjectIds = new Set();

    this.filterBar = null;
    this.searchInput = null;
    this.statusNode = null;
    this.gridContainer = null;
    this.pendingSearchFrame = null;
    this.searchTelemetryTimer = null;
  }

  /**
   * Hidrata os controles do catalogo, atalhos do Hero, pilares, cases ancora e deep-links.
   *
   * @returns {void}
   */
  init() {
    this.filterBar = this.root.querySelector('[data-filter-chips]');
    this.searchInput = this.root.getElementById('portfolio-search');
    this.statusNode = this.root.querySelector('[data-catalog-status]');
    this.gridContainer = this.root.querySelector('[data-portfolio-grid]');

    this.refreshLocalizedData();

    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('categoria') || 'all';
    this.activeCategory = this.validCategoryIds.has(initialCategory) ? initialCategory : 'all';

    const initialSearch = (urlParams.get('busca') || '').trim();
    if (initialSearch) {
      this.searchQuery = initialSearch;
      if (this.searchInput) {
        this.searchInput.value = initialSearch;
      }
    }

    for (const domainBtn of this.root.querySelectorAll('[data-quick-category]')) {
      const catId = domainBtn.getAttribute('data-quick-category') || 'all';
      domainBtn.addEventListener('click', () => {
        this.applyCategoryFilter(catId, true);
      });
    }

    for (const pillarBtn of this.root.querySelectorAll('[data-pillar-filter]')) {
      pillarBtn.addEventListener('click', () => {
        const targetCat = pillarBtn.getAttribute('data-pillar-filter') || 'all';
        this.applyCategoryFilter(targetCat, true);
      });
    }

    for (const featuredBtn of this.root.querySelectorAll('[data-open-case]')) {
      featuredBtn.addEventListener('click', () => {
        const projectId = featuredBtn.getAttribute('data-open-case') || '';
        const project = this.queryService.findProjectById(this.projects, projectId);
        if (project) {
          this.dialogController.openProjectModal(project, featuredBtn);
        }
      });
    }

    this.searchInput?.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value;

      if (this.pendingSearchFrame !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingSearchFrame);
      }
      const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb) => cb();
      this.pendingSearchFrame = raf(() => {
        this.pendingSearchFrame = null;
        this.renderCatalogGrid();
      });

      if (this.searchTelemetryTimer !== null) {
        clearTimeout(this.searchTelemetryTimer);
      }
      this.searchTelemetryTimer = setTimeout(() => {
        this.searchTelemetryTimer = null;
        this.eventBus?.emit(APP_EVENTS.PORTFOLIO_SEARCH_CHANGED, {
          queryLength: this.searchQuery.trim().length,
        });
      }, 350);
    });

    this.renderQuickDomainCounts();
    this.renderFilterChips();
    this.renderCatalogGrid();

    const deepLinkedCaseId = urlParams.get('case');
    if (deepLinkedCaseId) {
      const targetProject = this.queryService.findProjectById(this.projects, deepLinkedCaseId);
      if (targetProject) {
        this.dialogController.openProjectModal(targetProject, null);
      }
    }
  }

  /**
   * Atualiza categorias e projetos a partir do idioma ativo em `I18nService`.
   *
   * @returns {void}
   */
  refreshLocalizedData() {
    this.categories = this.portfolioRepository.getLocalizedCategories(this.i18nService);
    this.projects = this.portfolioRepository.getLocalizedProjects(this.i18nService);
    this.categoryCounts = this.queryService.computeCategoryCounts(this.projects);
    this.validCategoryIds = new Set(this.categories.map((cat) => cat.id));
  }

  /**
   * Reaplica idioma e re-renderiza chips e cartoes sem perder filtros selecionados.
   *
   * @returns {void}
   */
  rerender() {
    this.refreshLocalizedData();
    this.renderQuickDomainCounts();
    this.renderFilterChips();
    this.renderCatalogGrid();
  }

  /**
   * Define os projetos relacionados ao foco comercial (`?foco=...`) para destaque visual.
   *
   * @param {ReadonlyArray<string>} [projectIds=[]] IDs dos projetos relacionados a oferta.
   * @returns {void}
   */
  setHighlightedProjects(projectIds = []) {
    this.highlightedProjectIds = new Set(Array.isArray(projectIds) ? projectIds : []);
    this.renderCatalogGrid();
  }

  /**
   * Atualiza os contadores com pluralizacao correta nos atalhos rapidos do Hero.
   *
   * @returns {void}
   */
  renderQuickDomainCounts() {
    for (const domainBtn of this.root.querySelectorAll('[data-quick-category]')) {
      const catId = domainBtn.getAttribute('data-quick-category') || 'all';
      const countSpan = domainBtn.querySelector('[data-quick-count]');
      const count = this.categoryCounts[catId];
      if (!countSpan || count === undefined) {
        continue;
      }

      const templateKey = count === 1 ? 'hero.deliverySingular' : 'hero.deliveryPlural';
      countSpan.textContent =
        this.i18nService.t(templateKey, { count }) ||
        (count === 1 ? '1 entrega' : `${count} entregas`);
    }
  }

  /**
   * Renderiza os botoes de filtro por categoria com suas respectivas contagens.
   *
   * @returns {void}
   */
  renderFilterChips() {
    if (!this.filterBar) {
      return;
    }

    this.filterBar.replaceChildren();
    for (const category of this.categories) {
      const btn = this.root.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.dataset.categoryId = category.id;
      btn.setAttribute('aria-pressed', String(category.id === this.activeCategory));

      const labelSpan = this.root.createElement('span');
      labelSpan.textContent = category.label;

      const countSpan = this.root.createElement('span');
      countSpan.className = 'chip-count';
      countSpan.textContent = String(this.categoryCounts[category.id] ?? 0);

      btn.append(labelSpan, countSpan);
      btn.addEventListener('click', () => this.applyCategoryFilter(category.id, false));
      this.filterBar.appendChild(btn);
    }
  }

  /**
   * Cria o elemento `<article>` de um card do catalogo usando exclusivamente APIs seguras de DOM.
   *
   * @param {Object} project Objeto localizado do projeto.
   * @returns {HTMLElement} Card pronto para insercao no grid.
   */
  createPortfolioCardElement(project) {
    const isRecommended = this.highlightedProjectIds.has(project.id);
    const article = this.root.createElement('article');
    article.className = isRecommended
      ? 'portfolio-card portfolio-card--recommended glass glass-interactive'
      : 'portfolio-card glass glass-interactive';
    article.style.viewTransitionName = `proj-${project.id}`;
    article.dataset.projectId = project.id;

    if (isRecommended) {
      const recommendedBadge = this.root.createElement('span');
      recommendedBadge.className = 'portfolio-recommended-badge';
      recommendedBadge.textContent =
        this.i18nService.t('catalog.recommendedBadge') || 'Relacionado ao foco selecionado';
      article.appendChild(recommendedBadge);
    }

    const header = this.root.createElement('div');
    header.className = 'portfolio-card-header';

    const icon = this.root.createElement('img');
    icon.className = 'portfolio-card-icon';
    icon.src = new URL(`../../${project.icon.replace(/^\.\//, '')}`, import.meta.url).href;
    icon.alt = '';
    icon.width = 44;
    icon.height = 44;
    icon.loading = 'lazy';
    icon.decoding = 'async';

    const metaWrap = this.root.createElement('div');
    const categorySpan = this.root.createElement('span');
    categorySpan.className = 'portfolio-card-category';
    categorySpan.textContent = project.categoryLabel;

    const clientPara = this.root.createElement('p');
    clientPara.className = 'portfolio-card-client';
    this.domSanitizer.setFormattedText(clientPara, project.clientOrContext);

    metaWrap.append(categorySpan, clientPara);
    header.append(icon, metaWrap);

    const title = this.root.createElement('h3');
    title.className = 'portfolio-card-title';
    this.domSanitizer.setFormattedText(title, project.title);

    const metric = this.root.createElement('span');
    metric.className = 'portfolio-card-metric';
    metric.textContent = project.impactMetric;

    const summary = this.root.createElement('p');
    summary.className = 'portfolio-card-summary';
    this.domSanitizer.setFormattedText(summary, project.summary);

    const tagList = this.root.createElement('div');
    tagList.className = 'tag-list';
    for (const tag of (project.tags || []).slice(0, 4)) {
      const tagChip = this.root.createElement('span');
      tagChip.className = 'tech-tag';
      tagChip.textContent = tag;
      tagList.appendChild(tagChip);
    }

    const actions = this.root.createElement('div');
    actions.className = 'case-footer-actions';

    const detailsBtn = this.root.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn-secondary btn-compact';
    detailsBtn.textContent = this.i18nService.t('catalog.cardDetailsBtn') || 'Ver Ficha Técnica';
    detailsBtn.addEventListener('click', () => {
      this.dialogController.openProjectModal(project, detailsBtn);
    });
    actions.appendChild(detailsBtn);

    const safeExternalUrl = this.domSanitizer.validateHttpsUrl(project.externalUrl);
    if (safeExternalUrl) {
      const extLink = this.root.createElement('a');
      extLink.className = 'nav-link';
      extLink.href = safeExternalUrl;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.textContent =
        project.externalLabel || this.i18nService.t('catalog.cardVisitDefault') || 'Visitar ↗';
      actions.appendChild(extLink);
    }

    article.append(header, title, metric, summary, tagList, actions);
    return article;
  }

  /**
   * Atualiza estado dos chips, ordena priorizando cases relacionados ao foco e renderiza os cartoes.
   *
   * @returns {void}
   */
  renderCatalogGrid() {
    if (!this.gridContainer) {
      return;
    }

    if (this.filterBar) {
      for (const chip of this.filterBar.querySelectorAll('.filter-chip')) {
        const isCurrent = chip.getAttribute('data-category-id') === this.activeCategory;
        chip.setAttribute('aria-pressed', String(isCurrent));
      }
    }

    const filtered = this.queryService.filterProjects(
      this.projects,
      this.activeCategory,
      this.searchQuery
    );

    const ordered =
      this.highlightedProjectIds.size > 0
        ? [
            ...filtered.filter((item) => this.highlightedProjectIds.has(item.id)),
            ...filtered.filter((item) => !this.highlightedProjectIds.has(item.id)),
          ]
        : filtered;

    if (this.statusNode) {
      this.statusNode.textContent =
        this.i18nService.t('catalog.statusCountTemplate', {
          visible: ordered.length,
          total: this.projects.length,
        }) || `Exibindo ${ordered.length} de ${this.projects.length} projetos realizados`;
    }

    const fragment = this.root.createDocumentFragment();

    if (ordered.length === 0) {
      const emptyBox = this.root.createElement('div');
      emptyBox.className = 'portfolio-empty-state glass';

      const emptyMsg = this.root.createElement('p');
      emptyMsg.textContent =
        this.i18nService.t('catalog.emptyMessage') ||
        'Nenhum projeto encontrado para essa combinação de filtro e busca.';

      const resetBtn = this.root.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn-secondary btn-compact';
      resetBtn.textContent = this.i18nService.t('catalog.clearFiltersBtn') || 'Limpar Filtros';
      resetBtn.addEventListener('click', () => {
        this.activeCategory = 'all';
        this.searchQuery = '';
        if (this.searchInput) {
          this.searchInput.value = '';
        }
        this.syncCategoryInUrl('all');
        this.runWithOptionalViewTransition(() => this.renderCatalogGrid());
      });

      emptyBox.append(emptyMsg, resetBtn);
      fragment.appendChild(emptyBox);
      this.gridContainer.replaceChildren(fragment);
      return;
    }

    for (const project of ordered) {
      fragment.appendChild(this.createPortfolioCardElement(project));
    }
    this.gridContainer.replaceChildren(fragment);
  }

  /**
   * Sincroniza o parametro `?categoria=` na URL sem recarregar a pagina.
   *
   * @param {string} categoryId Categoria ativa.
   * @returns {void}
   */
  syncCategoryInUrl(categoryId) {
    const nextUrl = new URL(window.location.href);
    if (categoryId === 'all') {
      nextUrl.searchParams.delete('categoria');
    } else {
      nextUrl.searchParams.set('categoria', categoryId);
    }
    window.history.replaceState({}, '', nextUrl);
  }

  /**
   * Aplica filtro de categoria, sincroniza URL, rola opcionalmente ate `#catalogo` e emite evento.
   *
   * @param {string} nextCategory Identificador da categoria desejada.
   * @param {boolean} shouldScroll Quando `true`, faz scroll suave ate a secao de catalogo.
   * @returns {void}
   */
  applyCategoryFilter(nextCategory, shouldScroll) {
    this.activeCategory = this.validCategoryIds.has(nextCategory) ? nextCategory : 'all';
    this.syncCategoryInUrl(this.activeCategory);
    this.runWithOptionalViewTransition(() => this.renderCatalogGrid());

    this.eventBus?.emit(APP_EVENTS.PORTFOLIO_FILTER_CHANGED, {
      category: this.activeCategory,
    });

    if (shouldScroll) {
      this.root.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * Envolve atualizacoes visuais em `document.startViewTransition` quando permitido.
   *
   * @param {() => void} domMutation Funcao sincrona de mutacao DOM.
   * @returns {void}
   */
  runWithOptionalViewTransition(domMutation) {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!prefersReducedMotion && typeof this.root.startViewTransition === 'function') {
      this.root.startViewTransition(() => {
        domMutation();
      });
      return;
    }
    domMutation();
  }
}
