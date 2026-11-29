/**
 * Controlador OOP do fundo cosmico sutil em Canvas GPU na Hero da Home (`#inicio`).
 *
 * Responsabilidade: renderizar particulas estelares discretas e duas auroras suaves
 * em ciano/magenta pos-LCP sem bloquear a pintura inicial, pausando automaticamente o
 * loop quando a Hero sai da viewport ou quando a aba perde foco e respeitando `prefers-reduced-motion`.
 */

const PARTICLE_COLORS = Object.freeze([
  'rgba(0, 242, 255, 0.55)',
  'rgba(249, 249, 251, 0.52)',
  'rgba(130, 119, 242, 0.48)',
  'rgba(255, 0, 229, 0.36)',
]);

/**
 * Fundo espacial leve e nao-bloqueante em Canvas 2D para a Hero da Home.
 */
export class CosmicBackdropCanvas {
  /**
   * Inicializa o controlador com seletor hospedeiro e dependencias de ambiente.
   *
   * @param {{ hostSelector?: string, root?: Document, windowObj?: Window }} [options={}] Opcoes de configuracao.
   */
  constructor({ hostSelector = '#inicio', root = document, windowObj = window } = {}) {
    this.hostSelector = hostSelector;
    this.root = root;
    this.windowObj = windowObj;
    this.hostElement = null;
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.rafId = null;
    this.isInViewport = true;
    this.isTabVisible = true;
    this.viewportObserver = null;
    this.cleanupCallbacks = [];
  }

  /**
   * Agenda a inicializacao do Canvas para depois do carregamento critico inicial (pos-LCP).
   *
   * @returns {void}
   */
  init() {
    if (this.windowObj?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      return;
    }

    this.hostElement = this.root.querySelector(this.hostSelector);
    if (!this.hostElement) {
      return;
    }

    const scheduleMount = () => this.mountCanvas();
    if (typeof this.windowObj.requestIdleCallback === 'function') {
      const idleId = this.windowObj.requestIdleCallback(scheduleMount, { timeout: 500 });
      this.cleanupCallbacks.push(() => this.windowObj.cancelIdleCallback?.(idleId));
    } else {
      const timerId = this.windowObj.setTimeout(scheduleMount, 180);
      this.cleanupCallbacks.push(() => this.windowObj.clearTimeout(timerId));
    }
  }

  /**
   * Cria o elemento `<canvas>` de fundo, semeia particulas e ativa observadores de pausa.
   *
   * @returns {void}
   */
  mountCanvas() {
    if (!this.hostElement || this.canvas) {
      return;
    }

    const canvas = this.root.createElement('canvas');
    canvas.className = 'cosmic-backdrop-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    this.hostElement.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.resizeCanvas();
    this.seedParticles();

    const onResize = () => {
      this.resizeCanvas();
      this.seedParticles();
    };
    const onVisibilityChange = () => {
      this.isTabVisible = this.root.visibilityState !== 'hidden';
      this.syncAnimationLoop();
    };

    this.windowObj.addEventListener('resize', onResize, { passive: true });
    this.root.addEventListener('visibilitychange', onVisibilityChange);
    this.cleanupCallbacks.push(() => {
      this.windowObj.removeEventListener('resize', onResize);
      this.root.removeEventListener('visibilitychange', onVisibilityChange);
    });

    if (typeof this.windowObj.IntersectionObserver === 'function') {
      this.viewportObserver = new this.windowObj.IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.isInViewport = entry.isIntersecting;
            this.syncAnimationLoop();
          }
        },
        { threshold: 0.02 }
      );
      this.viewportObserver.observe(this.hostElement);
    }

    canvas.classList.add('is-ready');
    this.syncAnimationLoop();
  }

  /**
   * Ajusta as dimensoes fisicas do canvas limitando DPR em `1.5` para economia de GPU.
   *
   * @returns {void}
   */
  resizeCanvas() {
    if (!this.canvas || !this.hostElement || !this.ctx) {
      return;
    }
    const width = Math.max(this.hostElement.clientWidth || 1, 1);
    const height = Math.max(this.hostElement.clientHeight || 1, 1);
    const dpr = Math.min(this.windowObj.devicePixelRatio || 1, 1.5);

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.logicalWidth = width;
    this.logicalHeight = height;
  }

  /**
   * Cria conjunto enxuto de particulas estelares proporcional a largura da tela.
   *
   * @returns {void}
   */
  seedParticles() {
    const count = (this.logicalWidth || 1200) < 768 ? 14 : 28;
    const width = this.logicalWidth || 1200;
    const height = this.logicalHeight || 720;

    this.particles = Array.from({ length: count }, (_, index) => {
      // Distribuicao deterministica suave sem custo pesado de layout
      const angle = index * 2.39996;
      return {
        x: ((index * 137.5) % width),
        y: ((index * 97.3) % height),
        vx: Math.cos(angle) * 0.14,
        vy: Math.sin(angle) * 0.1 - 0.04,
        radius: 1 + (index % 3) * 0.55,
        color: PARTICLE_COLORS[index % PARTICLE_COLORS.length],
        phase: index * 0.7,
      };
    });
  }

  /**
   * Inicia ou pausa o loop `requestAnimationFrame` conforme visibilidade da Hero e da aba.
   *
   * @returns {void}
   */
  syncAnimationLoop() {
    const shouldRun = this.isInViewport && this.isTabVisible;
    if (!shouldRun && this.rafId !== null) {
      this.windowObj.cancelAnimationFrame?.(this.rafId);
      this.rafId = null;
      return;
    }

    if (shouldRun && this.rafId === null) {
      const renderFrame = (timestamp) => {
        this.drawFrame(timestamp || 0);
        if (this.isInViewport && this.isTabVisible) {
          this.rafId = this.windowObj.requestAnimationFrame(renderFrame);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = this.windowObj.requestAnimationFrame(renderFrame);
    }
  }

  /**
   * Desenha um quadro leve com duas auroras lentas e estrelas sutis em deriva.
   *
   * @param {number} timestampMs Timestamp atual da animacao.
   * @returns {void}
   */
  drawFrame(timestampMs) {
    if (!this.ctx) {
      return;
    }
    const width = this.logicalWidth || 1200;
    const height = this.logicalHeight || 720;
    const t = timestampMs * 0.00025;

    this.ctx.clearRect(0, 0, width, height);

    // Aurora ciano sutil a esquerda/centro
    const cyanX = width * (0.28 + Math.sin(t) * 0.04);
    const cyanY = height * (0.34 + Math.cos(t * 0.8) * 0.04);
    const cyanGlow = this.ctx.createRadialGradient(cyanX, cyanY, 0, cyanX, cyanY, width * 0.28);
    cyanGlow.addColorStop(0, 'rgba(0, 242, 255, 0.065)');
    cyanGlow.addColorStop(1, 'rgba(0, 242, 255, 0)');
    this.ctx.fillStyle = cyanGlow;
    this.ctx.fillRect(0, 0, width, height);

    // Aurora magenta discreta proximo ao emblema a direita
    const magX = width * (0.76 + Math.cos(t * 0.9) * 0.03);
    const magY = height * (0.42 + Math.sin(t * 0.7) * 0.04);
    const magGlow = this.ctx.createRadialGradient(magX, magY, 0, magX, magY, width * 0.24);
    magGlow.addColorStop(0, 'rgba(255, 0, 229, 0.055)');
    magGlow.addColorStop(1, 'rgba(255, 0, 229, 0)');
    this.ctx.fillStyle = magGlow;
    this.ctx.fillRect(0, 0, width, height);

    for (const particle of this.particles) {
      particle.x = (particle.x + particle.vx + width) % width;
      particle.y = (particle.y + particle.vy + height) % height;

      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = particle.color;
      this.ctx.fill();
    }
  }

  /**
   * Interrompe o loop e remove o `<canvas>` e ouvintes registrados.
   *
   * @returns {void}
   */
  destroy() {
    if (this.rafId !== null) {
      this.windowObj?.cancelAnimationFrame?.(this.rafId);
      this.rafId = null;
    }
    this.viewportObserver?.disconnect();
    this.viewportObserver = null;

    for (const cleanup of this.cleanupCallbacks) {
      cleanup();
    }
    this.cleanupCallbacks = [];

    this.canvas?.remove();
    this.canvas = null;
    this.ctx = null;
  }
}
