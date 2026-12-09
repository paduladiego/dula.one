/**
 * Controlador OOP de micro-interacoes GPU compartilhadas entre Home e `/projetos/`.
 *
 * Responsabilidade: coordenar `SpotlightCard` via evento delegado (`--spot-x` / `--spot-y`),
 * atracao magnetica sutil nos CTAs primarios em ponteiro fino (<= 4px) e revelacao progressiva
 * abaixo da dobra com `IntersectionObserver`, respeitando `prefers-reduced-motion` sem usar `innerHTML`.
 */

const REVEAL_SELECTOR = [
  '.page-section .section-header',
  '.home-five-grid',
  '.home-results-grid',
  '.home-process-track',
  '.home-alliance-strip',
  '.home-visual-grid',
  '.visual-sites-grid',
  '.visual-cinema-grid',
  '.visual-apps-grid',
  '.projects-metrics-band',
  '.projects-featured-grid',
  '.projects-workbench',
  '.projects-pillars-list',
  '.pillars-grid',
  '.quickwins-grid',
  '.featured-cases-grid',
  '.method-grid',
  '.stack-grid',
  '.leadership-card',
  '.cta-banner',
].join(', ');

const MAGNETIC_SELECTOR = '.hero-cta-row .btn-primary, .cta-banner .btn-primary';
const MAX_MAGNETIC_OFFSET_PX = 4;

/**
 * Gerenciador de micro-interacoes GPU e revelacao progressiva de secoes.
 */
export class MotionEffectsController {
  /**
   * Inicializa o controlador de efeitos com raiz DOM e janela injetadas.
   *
   * @param {{ root?: Document, windowObj?: Window }} [options={}] Dependencias de ambiente.
   */
  constructor({ root = document, windowObj = window } = {}) {
    this.root = root;
    this.windowObj = windowObj;
    this.activeSpotCard = null;
    this.pendingSpotFrame = null;
    this.latestPointerEvent = null;
    this.revealObserver = null;
    this.cleanupCallbacks = [];
  }

  /**
   * Verifica se o ambiente solicita movimento reduzido.
   *
   * @returns {boolean} `true` quando `prefers-reduced-motion: reduce` esta ativo.
   */
  prefersReducedMotion() {
    return Boolean(this.windowObj?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  }

  /**
   * Verifica se o dispositivo atual possui mouse/trackpad com suporte a hover fino.
   *
   * @returns {boolean} `true` em dispositivos de ponteiro fino.
   */
  hasFineHoverPointer() {
    return Boolean(
      this.windowObj?.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches
    );
  }

  /**
   * Ativa todos os efeitos GPU compativeis com o dispositivo e preferencias de acessibilidade.
   *
   * @returns {void}
   */
  init() {
    if (this.cleanupCallbacks.length > 0 || this.revealObserver) {
      this.destroy();
    }

    if (this.prefersReducedMotion()) {
      return;
    }

    this.initScrollReveal();

    if (this.hasFineHoverPointer()) {
      this.initSpotlightCards();
      this.initMagneticButtons();
    }
  }

  /**
   * Conecta `SpotlightCard` delegado nos elementos `.glass-interactive` sem custo por card.
   *
   * @returns {void}
   */
  initSpotlightCards() {
    const onPointerMove = (event) => {
      const card = event.target?.closest?.('.glass-interactive');
      if (!card) {
        this.clearActiveSpotCard();
        return;
      }

      this.latestPointerEvent = { card, clientX: event.clientX, clientY: event.clientY };
      if (this.pendingSpotFrame !== null) {
        return;
      }

      const raf = this.windowObj.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
      this.pendingSpotFrame = raf(() => {
        this.pendingSpotFrame = null;
        if (!this.latestPointerEvent) {
          return;
        }
        const { card: targetCard, clientX, clientY } = this.latestPointerEvent;
        if (this.activeSpotCard && this.activeSpotCard !== targetCard) {
          this.activeSpotCard.removeAttribute('data-spot-active');
        }
        const rect = targetCard.getBoundingClientRect();
        const xPx = Math.max(0, Math.round(clientX - rect.left));
        const yPx = Math.max(0, Math.round(clientY - rect.top));
        targetCard.style.setProperty('--spot-x', `${xPx}px`);
        targetCard.style.setProperty('--spot-y', `${yPx}px`);
        targetCard.setAttribute('data-spot-active', 'true');
        this.activeSpotCard = targetCard;
      });
    };

    const onPointerLeaveWindow = () => {
      this.clearActiveSpotCard();
    };

    this.root.addEventListener('pointermove', onPointerMove, { passive: true });
    this.root.addEventListener('pointerleave', onPointerLeaveWindow, { passive: true });
    this.cleanupCallbacks.push(() => {
      this.root.removeEventListener('pointermove', onPointerMove);
      this.root.removeEventListener('pointerleave', onPointerLeaveWindow);
    });
  }

  /**
   * Limpa o destaque do ultimo card `.glass-interactive` sob o cursor.
   *
   * @returns {void}
   */
  clearActiveSpotCard() {
    if (this.activeSpotCard) {
      this.activeSpotCard.removeAttribute('data-spot-active');
      this.activeSpotCard = null;
    }
    this.latestPointerEvent = null;
  }

  /**
   * Aplica deslocamento magnetico sutil (max. 4px) aos botoes primarios em desktop.
   *
   * @returns {void}
   */
  initMagneticButtons() {
    const buttons = this.root.querySelectorAll(MAGNETIC_SELECTOR);
    for (const button of buttons) {
      let cachedRect = null;
      let magFrameId = null;
      let lastPointerX = 0;
      let lastPointerY = 0;

      const refreshRect = () => {
        cachedRect = button.getBoundingClientRect();
      };

      const applyMagneticFrame = () => {
        magFrameId = null;
        const rect = cachedRect || button.getBoundingClientRect();
        cachedRect = rect;
        if (!rect.width || !rect.height) {
          return;
        }
        const relX = (lastPointerX - rect.left) / rect.width - 0.5;
        const relY = (lastPointerY - rect.top) / rect.height - 0.5;
        const magX = Math.max(-MAX_MAGNETIC_OFFSET_PX, Math.min(MAX_MAGNETIC_OFFSET_PX, relX * 8));
        const magY = Math.max(-MAX_MAGNETIC_OFFSET_PX, Math.min(MAX_MAGNETIC_OFFSET_PX, relY * 8));
        button.style.setProperty('--mag-x', `${magX.toFixed(1)}px`);
        button.style.setProperty('--mag-y', `${magY.toFixed(1)}px`);
        button.setAttribute('data-magnetic-active', 'true');
      };

      const onMove = (event) => {
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        if (magFrameId !== null) {
          return;
        }
        if (typeof this.windowObj.requestAnimationFrame === 'function') {
          magFrameId = this.windowObj.requestAnimationFrame(applyMagneticFrame);
        } else {
          applyMagneticFrame();
        }
      };

      const onLeave = () => {
        if (magFrameId !== null && typeof this.windowObj.cancelAnimationFrame === 'function') {
          this.windowObj.cancelAnimationFrame(magFrameId);
          magFrameId = null;
        }
        cachedRect = null;
        button.removeAttribute('data-magnetic-active');
        button.style.setProperty('--mag-x', '0px');
        button.style.setProperty('--mag-y', '0px');
      };

      button.addEventListener('pointerenter', refreshRect, { passive: true });
      button.addEventListener('pointermove', onMove, { passive: true });
      button.addEventListener('pointerleave', onLeave, { passive: true });
      this.cleanupCallbacks.push(() => {
        if (magFrameId !== null && typeof this.windowObj.cancelAnimationFrame === 'function') {
          this.windowObj.cancelAnimationFrame(magFrameId);
          magFrameId = null;
        }
        button.removeEventListener('pointerenter', refreshRect);
        button.removeEventListener('pointermove', onMove);
        button.removeEventListener('pointerleave', onLeave);
      });
    }
  }

  /**
   * Revela suavemente blocos abaixo da dobra ao entrar na viewport mantendo a primeira tela livre.
   *
   * @returns {void}
   */
  initScrollReveal() {
    if (typeof this.windowObj.IntersectionObserver === 'undefined') {
      return;
    }

    const targets = [...this.root.querySelectorAll(REVEAL_SELECTOR)];
    if (targets.length === 0) {
      return;
    }

    this.root.documentElement?.classList?.add('motion-ready');
    const viewportHeight = this.windowObj.innerHeight || 900;

    this.revealObserver = new this.windowObj.IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    // Le todas as posicoes antes de gravar no DOM para evitar Forced Synchronous Layout
    const targetTops = targets.map((target) => target.getBoundingClientRect().top);
    const revealThreshold = viewportHeight * 0.95;

    targets.forEach((target, index) => {
      target.setAttribute('data-reveal-target', 'true');
      if (targetTops[index] < revealThreshold) {
        target.classList.add('is-revealed');
      } else {
        this.revealObserver.observe(target);
      }
    });
  }

  /**
   * Remove observadores e ouvintes registrados pelo controlador.
   *
   * @returns {void}
   */
  destroy() {
    if (this.pendingSpotFrame !== null && typeof this.windowObj?.cancelAnimationFrame === 'function') {
      this.windowObj.cancelAnimationFrame(this.pendingSpotFrame);
      this.pendingSpotFrame = null;
    }
    this.clearActiveSpotCard();
    this.revealObserver?.disconnect();
    this.revealObserver = null;

    for (const cleanup of this.cleanupCallbacks) {
      cleanup();
    }
    this.cleanupCallbacks = [];
  }
}
