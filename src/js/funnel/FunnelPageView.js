/**
 * Visualizacao OOP da Pagina Funil dedicada (`/comecar/`).
 *
 * Responsabilidade: sincronizar as pílulas de oferta rápida (`?foco=...`),
 * o bloco de entregaveis do Hero e a grade de provas reais autorizadas com
 * abertura do modal de ficha tecnica, consumindo eventos emitidos pelo
 * `QuickWinFunnelController` sem usar `innerHTML`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

/**
 * Orquestrador visual da pagina funil orientada a conversao direta.
 */
export class FunnelPageView {
  /**
   * Inicializa a visao da pagina funil com dependencias explicitas.
   *
   * @param {{
   *   quickWinsRepository: import('../data/QuickWinsRepository.js').QuickWinsRepository,
   *   portfolioRepository: import('../data/PortfolioRepository.js').PortfolioRepository,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   domSanitizer: import('../core/DomSanitizer.js').DomSanitizer,
   *   dialogController: import('../portfolio/CaseDialogController.js').CaseDialogController | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document,
   *   windowObj?: Window | null
   * }} dependencies Dependencias de dados, idiomas e apresentacao.
   */
  constructor({
    quickWinsRepository,
    portfolioRepository,
    i18nService,
    domSanitizer,
    dialogController = null,
    eventBus = null,
    root = typeof document !== 'undefined' ? document : null,
    windowObj = typeof window !== 'undefined' ? window : null,
  }) {
    this.quickWinsRepository = quickWinsRepository;
    this.portfolioRepository = portfolioRepository;
    this.i18nService = i18nService;
    this.domSanitizer = domSanitizer;
    this.dialogController = dialogController;
    this.eventBus = eventBus;
    this.root = root;
    this.windowObj = windowObj;

    this.localizedProjectsMap = new Map(
      this.portfolioRepository
        .getLocalizedProjects(this.i18nService)
        .map((project) => [project.id, project])
    );
  }

  /**
   * Conecta pílulas do Hero, assinatura no `EventBus` e renderiza o foco inicial.
   *
   * @returns {void}
   */
  init() {
    if (!this.root) {
      return;
    }

    for (const pillBtn of this.root.querySelectorAll('[data-funnel-offer-switch]')) {
      pillBtn.addEventListener('click', () => {
        const slug = pillBtn.getAttribute('data-funnel-offer-switch');
        if (!slug) {
          return;
        }
        const needBtn = this.root.querySelector(`[data-diagnostic-need="${slug}"]`);
        if (needBtn && typeof needBtn.click === 'function') {
          needBtn.click();
        } else {
          this.renderActiveOffer(slug, { syncUrl: true });
        }
      });
    }

    this.eventBus?.on(APP_EVENTS.QUICKWIN_OFFER_SELECTED, (payload) => {
      if (payload?.offerSlug) {
        this.renderActiveOffer(String(payload.offerSlug), { syncUrl: true });
      }
    });

    this.eventBus?.on(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, (payload) => {
      if (payload?.focusSlug) {
        this.renderActiveOffer(String(payload.focusSlug), { syncUrl: false });
      }
    });

    const params = new URLSearchParams(this.windowObj?.location?.search || '');
    const initialSlug =
      this.quickWinsRepository.resolveFocusSlug(params.get('foco')) ||
      this.quickWinsRepository.getDefaultOfferSlug();

    this.renderActiveOffer(initialSlug, { syncUrl: false });
  }

  /**
   * Atualiza pílulas, textos de oferta e cards de provas reais para o slug ativo.
   *
   * @param {string} offerSlug Identificador canonico da oferta rapida.
   * @param {{ syncUrl?: boolean }} [options] Opcoes de sincronizacao de URL.
   * @returns {void}
   */
  renderActiveOffer(offerSlug, { syncUrl = false } = {}) {
    const offer =
      this.quickWinsRepository.getOfferBySlug(offerSlug) ||
      this.quickWinsRepository.getOfferBySlug(this.quickWinsRepository.getDefaultOfferSlug());
    if (!offer || !this.root) {
      return;
    }

    for (const pillBtn of this.root.querySelectorAll('[data-funnel-offer-switch]')) {
      const isSelected = pillBtn.getAttribute('data-funnel-offer-switch') === offer.slug;
      pillBtn.setAttribute('aria-pressed', String(isSelected));
    }

    const codeEl = this.root.querySelector('[data-funnel-offer-code]');
    const titleEl = this.root.querySelector('[data-funnel-offer-title]');
    const summaryEl = this.root.querySelector('[data-funnel-offer-summary]');
    const deliverablesEl = this.root.querySelector('[data-funnel-deliverables]');

    if (codeEl) {
      codeEl.textContent = this.i18nService.t(`quickWins.offers.${offer.slug}.code`);
    }
    if (titleEl) {
      this.domSanitizer.setFormattedText(
        titleEl,
        this.i18nService.t(`quickWins.offers.${offer.slug}.title`)
      );
    }
    if (summaryEl) {
      this.domSanitizer.setFormattedText(
        summaryEl,
        this.i18nService.t(`quickWins.offers.${offer.slug}.summary`)
      );
    }
    if (deliverablesEl) {
      const fragment = this.root.createDocumentFragment();
      for (const itemText of this.i18nService.tArray(`quickWins.offers.${offer.slug}.deliverables`)) {
        const li = this.root.createElement('li');
        this.domSanitizer.setFormattedText(li, itemText);
        fragment.appendChild(li);
      }
      deliverablesEl.replaceChildren(fragment);
    }

    this.renderProofProjects(offer);

    if (syncUrl && this.windowObj?.history?.replaceState && this.windowObj?.location) {
      const nextUrl = new URL(this.windowObj.location.href);
      nextUrl.searchParams.set('foco', offer.slug);
      this.windowObj.history.replaceState(null, '', nextUrl.toString());
    }
  }

  /**
   * Renderiza os cases autorizados vinculados a oferta selecionada sem `innerHTML`.
   *
   * @param {ReturnType<import('../data/QuickWinsRepository.js').QuickWinsRepository['getOfferBySlug']>} offer Oferta ativa.
   * @returns {void}
   */
  renderProofProjects(offer) {
    const gridEl = this.root?.querySelector('[data-funnel-proofs-grid]');
    const statusEl = this.root?.querySelector('[data-funnel-proofs-status]');
    if (!gridEl || !offer) {
      return;
    }

    const matchedProjects = offer.relatedProjectIds
      .map((projectId) => this.localizedProjectsMap.get(projectId))
      .filter(Boolean);

    const fragment = this.root.createDocumentFragment();
    for (const project of matchedProjects) {
      fragment.appendChild(this.createProofCardElement(project));
    }
    gridEl.replaceChildren(fragment);

    if (statusEl) {
      const needTitle = this.i18nService.t(`quickWins.offers.${offer.slug}.title`);
      statusEl.textContent = `${matchedProjects.length} · ${needTitle}`;
    }
  }

  /**
   * Constroi o card de prova real reaproveitando o sistema visual `.portfolio-card`.
   *
   * @param {Object} project Dados localizados do projeto.
   * @returns {HTMLElement} Card pronto para exibicao na grade.
   */
  createProofCardElement(project) {
    const article = this.root.createElement('article');
    article.className = 'portfolio-card glass glass-interactive';
    article.dataset.projectId = project.id;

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
      const chip = this.root.createElement('span');
      chip.className = 'tech-tag';
      chip.textContent = tag;
      tagList.appendChild(chip);
    }

    const actions = this.root.createElement('div');
    actions.className = 'case-footer-actions';

    const detailsBtn = this.root.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn-secondary btn-compact';
    detailsBtn.textContent = this.i18nService.t('funnelPage.proofs.cardDetailsBtn') || 'Ver Ficha Técnica';
    detailsBtn.addEventListener('click', () => {
      this.dialogController?.openProjectModal(project, detailsBtn);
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
        project.externalLabel || this.i18nService.t('funnelPage.proofs.cardVisitDefault') || 'Visitar ↗';
      actions.appendChild(extLink);
    }

    article.append(header, title, metric, summary, tagList, actions);
    return article;
  }
}
