/**
 * Animador OOP para contadores numericos da barra de autoridade da `Dula.One`.
 *
 * Responsabilidade: animar contagens com `IntersectionObserver` e `requestAnimationFrame`
 * na primeira exibicao visivel, respeitando integralmente `prefers-reduced-motion`.
 */

/**
 * Controlador de animacao progressiva de indicadores numericos.
 */
export class CounterAnimator {
  /**
   * Inicializa o animador no documento alvo.
   *
   * @param {{ root?: Document }} [options] Opcoes de inicializacao.
   */
  constructor({ root = document } = {}) {
    this.root = root;
  }

  /**
   * Observa os elementos `[data-counter-target]` e executa contagem suave quando visiveis.
   *
   * @returns {void}
   */
  init() {
    const counterNodes = this.root.querySelectorAll('[data-counter-target]');
    if (counterNodes.length === 0) {
      return;
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          const el = entry.target;
          obs.unobserve(el);
          this.animateElement(el);
        }
      },
      { threshold: 0.35 }
    );

    for (const node of counterNodes) {
      observer.observe(node);
    }
  }

  /**
   * Executa a interpolacao cubica de contagem para um unico elemento.
   *
   * @param {Element} el Elemento alvo contendo `data-counter-target`.
   * @returns {void}
   */
  animateElement(el) {
    const targetValue = Number(el.getAttribute('data-counter-target') || '0');
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const durationMs = 1400;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(targetValue * eased);
      el.textContent = `${prefix}${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = `${prefix}${targetValue}${suffix}`;
      }
    };

    requestAnimationFrame(tick);
  }
}
