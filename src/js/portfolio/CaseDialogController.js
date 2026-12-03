/**
 * Controlador OOP do modal nativo `<dialog>` de ficha tecnica de projetos.
 *
 * Responsabilidade: preencher o estudo de caso selecionado sem `innerHTML`,
 * aplicar a grafia bicolor oficial de `NewDreams` via `DomSanitizer`, suportar
 * animacoes discretas de Top-Layer com fallback e emitir eventos no `EventBus`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

let cachedDisplayTransitionSupport;

/**
 * Detecta suporte real a transicoes discretas em `display` (evitando falso positivo Firefox).
 *
 * @returns {boolean} `true` quando suportado nativamente.
 */
function canTransitionDisplayProperty() {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    cachedDisplayTransitionSupport = false;
    return false;
  }

  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

/**
 * Verifica se a animacao nativa de saida da Top-Layer (`overlay` + `display`) esta disponivel.
 *
 * @returns {boolean} `true` quando nao exige fallback via `[data-closing]`.
 */
function supportsNativeTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplayProperty();
}

/**
 * Controlador acessivel para abertura, fechamento e preenchimento seguro do `<dialog>`.
 */
export class CaseDialogController {
  /**
   * Inicializa o controlador recebendo dependencias explicitas.
   *
   * @param {{
   *   dialogElement: HTMLDialogElement | null,
   *   domSanitizer: import('../core/DomSanitizer.js').DomSanitizer,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   brandRepository: import('../data/BrandRepository.js').BrandRepository,
   *   eventBus?: import('../core/EventBus.js').EventBus | null
   * }} dependencies Dependencias injetadas.
   */
  constructor({ dialogElement, domSanitizer, i18nService, brandRepository, eventBus = null }) {
    this.dialogElement = dialogElement;
    this.domSanitizer = domSanitizer;
    this.i18nService = i18nService;
    this.brandRepository = brandRepository;
    this.eventBus = eventBus;
    this.lastTriggerElement = null;
    this.currentProjectId = null;
  }

  /**
   * Conecta os ouvintes de fechamento (botao, `Escape`, evento `close` e clique externo).
   *
   * @returns {void}
   */
  init() {
    if (!this.dialogElement) {
      return;
    }

    const closeButton = this.dialogElement.querySelector('[data-dialog-close]');
    closeButton?.addEventListener('click', () => {
      this.closeModal();
    });

    this.dialogElement.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.closeModal();
    });

    this.dialogElement.addEventListener('close', () => {
      this.dialogElement.removeAttribute('data-closing');
      const closedProjectId = this.currentProjectId;
      this.currentProjectId = null;

      if (this.lastTriggerElement && typeof this.lastTriggerElement.focus === 'function') {
        this.lastTriggerElement.focus();
      }
      if (closedProjectId) {
        this.eventBus?.emit(APP_EVENTS.CASE_MODAL_CLOSED, { projectId: closedProjectId });
      }
    });

    // Fallback de light-dismiss para navegadores sem suporte a `HTMLDialogElement.prototype.closedBy`
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      this.dialogElement.addEventListener('click', (event) => {
        if (event.target !== this.dialogElement) {
          return;
        }
        const rect = this.dialogElement.getBoundingClientRect();
        const clickedInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (!clickedInside) {
          this.closeModal();
        }
      });
    }
  }

  /**
   * Preenche o modal com os dados localizados do projeto e abre na Top-Layer.
   *
   * @param {Object} project Projeto localizado retornado pelo `PortfolioRepository`.
   * @param {HTMLElement | null} [triggerElement=null] Elemento acionador para restaurar o foco.
   * @returns {void}
   */
  openProjectModal(project, triggerElement = null) {
    if (!this.dialogElement || !project) {
      return;
    }

    this.lastTriggerElement =
      triggerElement instanceof HTMLElement ? triggerElement : document.activeElement;
    this.currentProjectId = project.id;
    this.dialogElement.removeAttribute('data-closing');

    const categoryNode = this.dialogElement.querySelector('[data-dialog-category]');
    const titleNode = this.dialogElement.querySelector('[data-dialog-title]');
    const clientNode = this.dialogElement.querySelector('[data-dialog-client]');
    const metricNode = this.dialogElement.querySelector('[data-dialog-metric]');
    const challengeNode = this.dialogElement.querySelector('[data-dialog-challenge]');
    const stepsListNode = this.dialogElement.querySelector('[data-dialog-steps]');
    const resultsNode = this.dialogElement.querySelector('[data-dialog-results]');
    const tagsNode = this.dialogElement.querySelector('[data-dialog-tags]');
    const externalLinkNode = this.dialogElement.querySelector('[data-dialog-external]');
    const whatsappLinkNode = this.dialogElement.querySelector('[data-dialog-whatsapp]');

    if (categoryNode) {
      categoryNode.textContent = `${project.categoryLabel} · ${project.year}`;
    }
    if (titleNode) {
      this.domSanitizer.setFormattedText(titleNode, project.title);
    }
    if (clientNode) {
      this.domSanitizer.setFormattedText(clientNode, project.clientOrContext);
    }
    if (metricNode) {
      metricNode.textContent = project.impactMetric;
    }
    if (challengeNode) {
      this.domSanitizer.setFormattedText(challengeNode, project.challenge || project.summary);
    }

    if (stepsListNode) {
      stepsListNode.replaceChildren();
      const steps = Array.isArray(project.solutionSteps) ? project.solutionSteps : [project.summary];
      for (const stepText of steps) {
        const li = document.createElement('li');
        this.domSanitizer.setFormattedText(li, stepText);
        stepsListNode.appendChild(li);
      }
    }

    if (resultsNode) {
      this.domSanitizer.setFormattedText(resultsNode, project.results || project.impactHighlight);
    }

    if (tagsNode) {
      tagsNode.replaceChildren();
      for (const tag of project.tags || []) {
        const span = document.createElement('span');
        span.className = 'tech-tag';
        span.textContent = tag;
        tagsNode.appendChild(span);
      }
    }

    const safeExternalUrl = this.domSanitizer.validateHttpsUrl(project.externalUrl);
    if (externalLinkNode) {
      if (safeExternalUrl) {
        externalLinkNode.href = safeExternalUrl;
        externalLinkNode.textContent =
          project.externalLabel ||
          this.i18nService.t('dialog.ctaExternalDefault') ||
          'Acessar Projeto Online ↗';
        externalLinkNode.hidden = false;
        externalLinkNode.removeAttribute('aria-hidden');
      } else {
        externalLinkNode.removeAttribute('href');
        externalLinkNode.textContent = '';
        externalLinkNode.hidden = true;
        externalLinkNode.setAttribute('aria-hidden', 'true');
      }
    }

    if (whatsappLinkNode) {
      const waMessage =
        this.i18nService.t('dialog.waTemplate', { title: project.title }) ||
        `Olá! Analisei o case "${project.title}" em dula.one/projetos e gostaria de conversar.`;
      whatsappLinkNode.href = this.brandRepository.buildWhatsAppUrl(waMessage);
    }

    if (!this.dialogElement.open) {
      this.dialogElement.showModal();
      this.dialogElement.scrollTop = 0;
    }

    this.eventBus?.emit(APP_EVENTS.CASE_MODAL_OPENED, {
      projectId: project.id,
      category: project.category,
    });
  }

  /**
   * Fecha o modal respeitando animacoes de saida na Top-Layer e restauracao de foco.
   *
   * @returns {Promise<void>}
   */
  async closeModal() {
    if (!this.dialogElement || !this.dialogElement.open) {
      return;
    }

    if (!supportsNativeTopLayerExit()) {
      this.dialogElement.setAttribute('data-closing', '');
      const runningAnimations = this.dialogElement.getAnimations({ subtree: true });
      if (runningAnimations.length > 0) {
        await Promise.race([
          Promise.allSettled(runningAnimations.map((anim) => anim.finished)),
          new Promise((resolve) => setTimeout(resolve, 400)),
        ]);
      }
      if (!this.dialogElement.hasAttribute('data-closing')) {
        return;
      }
      this.dialogElement.removeAttribute('data-closing');
    }

    this.dialogElement.close();
  }
}
