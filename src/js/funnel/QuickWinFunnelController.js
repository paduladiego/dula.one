/**
 * Controlador OOP do funil B2B de Servicos Rapidos (`#servicos-rapidos`),
 * destaque contextual por campanha (`?foco=...`) e diagnostico em ate 3 cliques.
 *
 * Responsabilidade: gerenciar selecao da necessidade principal e urgencia,
 * manter a mensagem do textarea e o link de WhatsApp sempre sincronizados
 * (preservando edicoes manuais), destacar a oferta e os cases autorizados
 * vinculados ao foco ativo e emitir eventos no `EventBus`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

/**
 * Orquestrador da experiencia de Servicos Rapidos e Diagnostico em 3 cliques.
 */
export class QuickWinFunnelController {
  /**
   * Inicializa o controlador do funil recebendo todas as dependencias explicitas.
   *
   * @param {{
   *   quickWinsRepository: import('../data/QuickWinsRepository.js').QuickWinsRepository,
   *   brandRepository: import('../data/BrandRepository.js').BrandRepository,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   portfolioView?: import('../portfolio/PortfolioCatalogView.js').PortfolioCatalogView | null,
   *   root?: Document,
   *   locationObj?: Location
   * }} dependencies Dependencias de dados, idioma e apresentacao.
   */
  constructor({
    quickWinsRepository,
    brandRepository,
    i18nService,
    eventBus = null,
    portfolioView = null,
    root = document,
    locationObj = window.location,
  }) {
    this.quickWinsRepository = quickWinsRepository;
    this.brandRepository = brandRepository;
    this.i18nService = i18nService;
    this.eventBus = eventBus;
    this.portfolioView = portfolioView;
    this.root = root;
    this.locationObj = locationObj;

    this.selectedOfferSlug = this.quickWinsRepository.getDefaultOfferSlug();
    this.selectedUrgencyId = this.quickWinsRepository.getDefaultUrgencyId();
    this.hasManualMessageEdit = false;

    this.previewTextarea = null;
    this.whatsappLink = null;
  }

  /**
   * Conecta os botoes interativos, textarea e parametro inicial `?foco=` da URL.
   *
   * @returns {void}
   */
  init() {
    this.previewTextarea = this.root.querySelector('[data-diagnostic-preview]');
    this.whatsappLink = this.root.querySelector('[data-diagnostic-whatsapp]');

    for (const needBtn of this.root.querySelectorAll('[data-diagnostic-need]')) {
      needBtn.addEventListener('click', () => {
        const slug = needBtn.getAttribute('data-diagnostic-need');
        this.selectOffer(slug, { emitEvent: true, syncRelatedPortfolio: true });
      });
    }

    for (const urgencyBtn of this.root.querySelectorAll('[data-diagnostic-urgency]')) {
      urgencyBtn.addEventListener('click', () => {
        const urgencyId = urgencyBtn.getAttribute('data-diagnostic-urgency');
        this.selectUrgency(urgencyId, { emitEvent: true });
      });
    }

    for (const selectOfferBtn of this.root.querySelectorAll('[data-select-offer]')) {
      selectOfferBtn.addEventListener('click', () => {
        const slug = selectOfferBtn.getAttribute('data-select-offer');
        this.selectOffer(slug, { emitEvent: true, syncRelatedPortfolio: true });
      });
    }

    this.previewTextarea?.addEventListener('input', () => {
      this.hasManualMessageEdit = true;
      this.syncWhatsAppHref(this.previewTextarea.value);
    });

    this.whatsappLink?.addEventListener('click', () => {
      this.eventBus?.emit(APP_EVENTS.QUICKWIN_DIAGNOSTIC_SUBMITTED, {
        offerSlug: this.selectedOfferSlug,
        urgencyId: this.selectedUrgencyId,
      });
    });

    this.applyInitialFocusFromUrl();
  }

  /**
   * Aplica o parametro `?foco=` se valido na URL ou retorna silenciosamente ao padrao.
   *
   * @returns {void}
   */
  applyInitialFocusFromUrl() {
    const params = new URLSearchParams(this.locationObj.search || '');
    const rawFocus = params.get('foco');
    const resolvedSlug = this.quickWinsRepository.resolveFocusSlug(rawFocus);

    if (resolvedSlug) {
      this.selectOffer(resolvedSlug, { emitEvent: false, syncRelatedPortfolio: true });
      this.eventBus?.emit(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, {
        focusSlug: resolvedSlug,
      });
      return;
    }

    this.selectOffer(this.quickWinsRepository.getDefaultOfferSlug(), {
      emitEvent: false,
      syncRelatedPortfolio: false,
    });
    this.selectUrgency(this.quickWinsRepository.getDefaultUrgencyId(), { emitEvent: false });
  }

  /**
   * Seleciona uma oferta rapida, atualiza `aria-pressed`, cards e mensagem padrao.
   *
   * @param {string | null | undefined} candidateSlug Slug da oferta clicada.
   * @param {{ emitEvent?: boolean, syncRelatedPortfolio?: boolean }} [options={}] Opcoes de efeito.
   * @returns {void}
   */
  selectOffer(candidateSlug, { emitEvent = true, syncRelatedPortfolio = true } = {}) {
    const offer =
      this.quickWinsRepository.getOfferBySlug(candidateSlug) ??
      this.quickWinsRepository.getOfferBySlug(this.quickWinsRepository.getDefaultOfferSlug());

    if (!offer) {
      return;
    }

    this.selectedOfferSlug = offer.slug;
    this.syncNeedButtonsState();
    this.syncOfferCardHighlight();

    if (syncRelatedPortfolio && this.portfolioView) {
      this.portfolioView.setHighlightedProjects(offer.relatedProjectIds);
    }

    if (!this.hasManualMessageEdit || !this.previewTextarea?.value.trim()) {
      this.updateComposedMessage();
    } else {
      this.syncWhatsAppHref(this.previewTextarea.value);
    }

    if (emitEvent) {
      this.eventBus?.emit(APP_EVENTS.QUICKWIN_OFFER_SELECTED, {
        offerSlug: this.selectedOfferSlug,
      });
    }
  }

  /**
   * Seleciona a urgencia no passo 2, atualiza `aria-pressed` e sincroniza mensagem/link.
   *
   * @param {string | null | undefined} candidateUrgencyId Identificador de urgencia.
   * @param {{ emitEvent?: boolean }} [options={}] Opcoes de efeito.
   * @returns {void}
   */
  selectUrgency(candidateUrgencyId, { emitEvent = true } = {}) {
    const urgency =
      this.quickWinsRepository.getUrgencyById(candidateUrgencyId) ??
      this.quickWinsRepository.getUrgencyById(this.quickWinsRepository.getDefaultUrgencyId());

    if (!urgency) {
      return;
    }

    this.selectedUrgencyId = urgency.id;
    this.syncUrgencyButtonsState();

    if (!this.hasManualMessageEdit || !this.previewTextarea?.value.trim()) {
      this.updateComposedMessage();
    } else {
      this.syncWhatsAppHref(this.previewTextarea.value);
    }

    if (emitEvent) {
      this.eventBus?.emit(APP_EVENTS.QUICKWIN_URGENCY_SELECTED, {
        urgencyId: this.selectedUrgencyId,
      });
    }
  }

  /**
   * Atualiza o estado visual (`aria-pressed`) de todos os botoes de necessidade.
   *
   * @returns {void}
   */
  syncNeedButtonsState() {
    for (const needBtn of this.root.querySelectorAll('[data-diagnostic-need]')) {
      const isSelected = needBtn.getAttribute('data-diagnostic-need') === this.selectedOfferSlug;
      needBtn.setAttribute('aria-pressed', String(isSelected));
    }
  }

  /**
   * Atualiza o estado visual (`aria-pressed`) de todos os botoes de urgencia.
   *
   * @returns {void}
   */
  syncUrgencyButtonsState() {
    for (const urgencyBtn of this.root.querySelectorAll('[data-diagnostic-urgency]')) {
      const isSelected = urgencyBtn.getAttribute('data-diagnostic-urgency') === this.selectedUrgencyId;
      urgencyBtn.setAttribute('aria-pressed', String(isSelected));
    }
  }

  /**
   * Destaca na secao `#servicos-rapidos` o card correspondente a oferta selecionada.
   *
   * @returns {void}
   */
  syncOfferCardHighlight() {
    for (const card of this.root.querySelectorAll('[data-quickwin-offer]')) {
      const offerSlug = card.getAttribute('data-quickwin-offer');
      const isSelected = offerSlug === this.selectedOfferSlug;
      const selectedClass = card.classList.contains('quickwin-featured-card')
        ? 'quickwin-featured-card--selected'
        : 'quickwin-card--selected';

      card.classList.toggle(selectedClass, isSelected);
    }
  }

  /**
   * Recria o texto padrao no `<textarea>` com base na necessidade, urgencia e idioma ativo.
   *
   * @returns {void}
   */
  updateComposedMessage() {
    const needLabel =
      this.i18nService.t(`quickWins.diagnostic.needs.${this.selectedOfferSlug}`) ||
      this.selectedOfferSlug;
    const urgencyLabel =
      this.i18nService.t(`quickWins.diagnostic.urgencies.${this.selectedUrgencyId}`) ||
      this.selectedUrgencyId;

    const composed =
      this.i18nService.t('quickWins.diagnostic.messageTemplate', {
        need: needLabel,
        urgency: urgencyLabel,
      }) ||
      `Olá! Vim pela página dula.one/projetos (Serviços Rápidos). Preciso de: ${needLabel}. Urgência: ${urgencyLabel}. Gostaria de alinhar escopo e proposta.`;

    if (this.previewTextarea) {
      this.previewTextarea.value = composed;
    }

    this.syncWhatsAppHref(composed);
  }

  /**
   * Atualiza o atributo `href` do botao final de WhatsApp a partir do texto atual.
   *
   * @param {string} message Texto editado ou gerado automaticamente.
   * @returns {void}
   */
  syncWhatsAppHref(message) {
    if (!this.whatsappLink) {
      return;
    }
    this.whatsappLink.href = this.brandRepository.buildWhatsAppUrl(message);
  }
}
