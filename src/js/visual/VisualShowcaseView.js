/**
 * Controlador OOP da vitrine visual `/visual/` da `Dula.One`.
 *
 * Responsabilidade: gerenciar os filtros por formato (`all`, `immersive-web`,
 * `ai-video`, `software-ui`) sem reconstruir imagens estaticas, sincronizar
 * links de querystring (`?formato=...` e `?item=...`), anunciar contagens em
 * `aria-live="polite"` e acionar o `VisualLightboxController` nos cliques de cards.
 */

import { APP_EVENTS } from '../core/EventBus.js';

const VALID_STAGES = new Set(['all', 'immersive-web', 'ai-video', 'software-ui']);

/**
 * Orquestra interacoes da vitrine `/visual/` mantendo 90% do protagonismo visual.
 */
export class VisualShowcaseView {
  /**
   * Inicializa a vista visual com dependencias injetadas.
   *
   * @param {{
   *   visualRepository: import('../data/VisualShowcaseRepository.js').VisualShowcaseRepository,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   lightboxController: import('./VisualLightboxController.js').VisualLightboxController,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document,
   *   windowObj?: Window
   * }} dependencies Dependencias injetadas.
   */
  constructor({
    visualRepository,
    i18nService,
    lightboxController,
    eventBus = null,
    visualManifest = null,
    root = typeof document !== 'undefined' ? document : null,
    windowObj = typeof window !== 'undefined' ? window : null,
  }) {
    this.visualRepository = visualRepository;
    this.i18nService = i18nService;
    this.lightboxController = lightboxController;
    this.eventBus = eventBus;
    this.visualManifest = visualManifest;
    this.root = root;
    this.windowObj = windowObj;
    this.activeStage = 'all';
    this.items = [];
    this.itemsById = new Map();
  }

  /**
   * Inicializa dados localizados, hidrata capas/contadores do manifesto,
   * filtros, delegacao de cards e parametros de URL.
   *
   * @returns {void}
   */
  init() {
    if (!this.root) {
      return;
    }

    this.items = this.visualRepository.getLocalizedItems(this.i18nService, this.visualManifest);
    this.itemsById = new Map(this.items.map((item) => [item.id, item]));

    this.hydrateGalleryCards();
    this.bindFilterControls();
    this.bindCardTriggers();
    this.applyInitialUrlState();
  }

  /**
   * Atualiza capas reais (`<img>`) e selos de contagem (`N fotos`) nos cards
   * com base no manifesto carregado, preservando fluidez em runtime e `src/visual.html`.
   *
   * @returns {void}
   */
  hydrateGalleryCards() {
    for (const item of this.items) {
      const coverImg = this.root.querySelector(`[data-visual-cover="${item.id}"]`);
      if (coverImg instanceof HTMLImageElement) {
        if (coverImg.src !== item.image) {
          coverImg.src = item.image;
        }
        coverImg.width = Number(item.width) || coverImg.width;
        coverImg.height = Number(item.height) || coverImg.height;
        const isTallCover = Boolean(item.photos?.[0]?.isTallPage);
        coverImg.classList.toggle('visual-card-img--top', isTallCover);
      }

      const countBadge = this.root.querySelector(`[data-visual-count="${item.id}"]`);
      if (countBadge instanceof HTMLElement) {
        const photoCount = Array.isArray(item.photos) ? item.photos.length : 1;
        if (photoCount > 1) {
          countBadge.textContent =
            this.i18nService.t('visualPage.card.photosCount', { count: photoCount }) ||
            `${photoCount} fotos`;
          countBadge.hidden = false;
        } else {
          countBadge.textContent = '';
          countBadge.hidden = true;
        }
      }
    }
  }

  /**
   * Conecta os botoes de filtro de formato no topo da vitrine.
   *
   * @returns {void}
   */
  bindFilterControls() {
    const filterButtons = this.root.querySelectorAll('[data-visual-filter]');
    for (const button of filterButtons) {
      button.addEventListener('click', () => {
        const nextStage = button.getAttribute('data-visual-filter') || 'all';
        this.applyStageFilter(nextStage, true);
      });
    }
  }

  /**
   * Conecta cliques nos cards `[data-visual-open]` por delegacao unica no documento.
   *
   * @returns {void}
   */
  bindCardTriggers() {
    this.root.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const trigger = target?.closest('[data-visual-open]');
      if (!trigger) {
        return;
      }

      const itemId = trigger.getAttribute('data-visual-open');
      const item = itemId ? this.itemsById.get(itemId) : null;
      if (item) {
        this.lightboxController.openItem(item, trigger);
      }
    });
  }

  /**
   * Aplica `?formato=...` e `?item=...` ao carregar a pagina quando informados na URL.
   *
   * @returns {void}
   */
  applyInitialUrlState() {
    const search = this.windowObj?.location?.search || '';
    if (!search) {
      this.applyStageFilter('all', false);
      return;
    }

    const params = new URLSearchParams(search);
    const requestedFormat = params.get('formato');
    const safeFormat = VALID_STAGES.has(requestedFormat) ? requestedFormat : 'all';
    this.applyStageFilter(safeFormat, false);

    const requestedItemId = params.get('item');
    if (requestedItemId && this.itemsById.has(requestedItemId)) {
      const matchingButton = this.root.querySelector(`[data-visual-open="${requestedItemId}"]`);
      this.lightboxController.openItem(
        this.itemsById.get(requestedItemId),
        matchingButton instanceof HTMLElement ? matchingButton : null
      );
    }
  }

  /**
   * Filtra os palcos visuais com suporte a `ViewTransition` quando permitido pelo usuario.
   *
   * @param {string} stageId Categoria selecionada (`all`, `immersive-web`, `ai-video`, `software-ui`).
   * @param {boolean} [emitEvent=true] Define se deve emitir evento de filtro no `EventBus`.
   * @returns {void}
   */
  applyStageFilter(stageId, emitEvent = true) {
    const safeStage = VALID_STAGES.has(stageId) ? stageId : 'all';
    this.activeStage = safeStage;

    const updateDom = () => {
      for (const button of this.root.querySelectorAll('[data-visual-filter]')) {
        const btnStage = button.getAttribute('data-visual-filter');
        button.setAttribute('aria-pressed', String(btnStage === safeStage));
      }

      let visibleItems = 0;
      for (const stageSection of this.root.querySelectorAll('[data-visual-stage]')) {
        const sectionStage = stageSection.getAttribute('data-visual-stage');
        const shouldShow = safeStage === 'all' || sectionStage === safeStage;
        stageSection.hidden = !shouldShow;
        if (shouldShow) {
          visibleItems += stageSection.querySelectorAll('[data-visual-open]').length;
        }
      }

      const statusNode = this.root.querySelector('[data-visual-status]');
      if (statusNode) {
        statusNode.textContent =
          safeStage === 'all'
            ? this.i18nService.t('visualPage.hero.statusAll', { count: visibleItems })
            : this.i18nService.t('visualPage.hero.statusFiltered', {
                count: visibleItems,
                category: this.i18nService.t(`visualPage.categories.${safeStage}`) || safeStage,
              });
      }
    };

    const reducedMotion = Boolean(
      this.windowObj?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    );

    if (emitEvent && !reducedMotion && typeof this.root.startViewTransition === 'function') {
      this.root.startViewTransition(() => {
        updateDom();
      });
    } else {
      updateDom();
    }

    if (emitEvent) {
      this.eventBus?.emit(APP_EVENTS.VISUAL_FILTER_CHANGED, { stage: safeStage });
    }
  }
}
