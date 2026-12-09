/**
 * Controlador OOP do fundo espacial 2.5D em dois estagios (Home e `/projetos/`).
 */

const STAR_COLORS = Object.freeze(['#f9f9fb', '#00f2ff', '#8277f2', '#ff00e5', '#b8f7ff']);

const NEBULA_SPECS = Object.freeze([
  { bx: 0.28, by: 0.34, ax: 0.06, ay: 0.05, fx: 1, fy: 0.8, mx: 22, my: 16, r: 0.34, rgb: '0, 242, 255', a: 0.075 },
  { bx: 0.56, by: 0.66, ax: 0.05, ay: 0.05, fx: 0.65, fy: 0.75, mx: -14, my: -12, r: 0.36, rgb: '103, 61, 230', a: 0.07 },
  { bx: 0.78, by: 0.4, ax: 0.05, ay: 0.06, fx: 0.9, fy: 0.7, mx: 26, my: 18, r: 0.28, rgb: '255, 0, 229', a: 0.06 },
]);

/**
 * Motor espacial 2.5D leve em GPU (Estagio 1 CSS + Estagio 2 Canvas pos-load).
 */
export class CosmicBackdropCanvas {
  /**
   * Inicializa o controlador espacial com seletores e dependencias injetadas.
   *
   * @param {{ hostSelector?: string, heroSelector?: string, root?: Document, windowObj?: Window }} [options={}]
   */
  constructor({ hostSelector = 'body', heroSelector = '#inicio, #topo', root = document, windowObj = window } = {}) {
    this.hostSelector = hostSelector;
    this.heroSelector = heroSelector;
    this.root = root;
    this.windowObj = windowObj;
    this.hostElement = null;
    this.heroElement = null;
    this.canvas = null;
    this.ctx = null;
    this.stars = [];
    this.logicalWidth = 1200;
    this.logicalHeight = 720;
    this.rafId = null;
    this.lastFrameMs = 0;
    this.lastDrawMs = 0;
    this.isTabVisible = true;
    this.isHeroVisible = true;
    this.heroCoordsSettled = false;
    this.heroObserver = null;
    this.resizeTimerId = null;
    this.targetX = 0;
    this.targetY = 0;
    this.smoothX = 0;
    this.smoothY = 0;
    this.scrollY = 0;
    this.pendingScrollDelta = 0;
    this.scrollVelocity = 0;
    this.scrollTravel = 0;
    this.cleanupCallbacks = [];
  }

  /**
   * Verifica suporte a ponteiro fino para ativar paralaxe pelo cursor.
   *
   * @returns {boolean} `true` quando o dispositivo suporta hover fino.
   */
  hasFinePointer() {
    return Boolean(this.windowObj?.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches);
  }

  /**
   * Ativa Estagio 1 (paralaxe GPU) e agenda Estagio 2 para depois de `window.load`.
   *
   * @returns {void}
   */
  init() {
    if (this.cleanupCallbacks.length > 0 || this.canvas) {
      this.destroy();
    }

    if (this.windowObj?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      return;
    }

    this.hostElement =
      this.hostSelector === 'body'
        ? this.root.body || this.root.querySelector('body')
        : this.root.querySelector(this.hostSelector);
    if (!this.hostElement) {
      return;
    }

    this.heroElement = this.root.querySelector(this.heroSelector);
    this.scrollY = this.windowObj.scrollY || 0;

    if (this.heroElement && typeof this.windowObj.IntersectionObserver === 'function') {
      this.heroObserver = new this.windowObj.IntersectionObserver(
        (entries) => {
          this.isHeroVisible = entries.some((entry) => entry.isIntersecting);
          if (this.isHeroVisible) {
            this.heroCoordsSettled = false;
          }
        },
        { threshold: 0 }
      );
      this.heroObserver.observe(this.heroElement);
      this.cleanupCallbacks.push(() => {
        this.heroObserver?.disconnect();
        this.heroObserver = null;
      });
    }

    this.bindInteractionListeners();
    this.syncAnimationLoop();
    this.scheduleStageTwoMount();
  }

  /**
   * Registra ouvintes passivos de ponteiro, scroll e visibilidade da aba.
   *
   * @returns {void}
   */
  bindInteractionListeners() {
    if (this.hasFinePointer()) {
      const onMove = (event) => {
        const w = this.windowObj.innerWidth || 1;
        const h = this.windowObj.innerHeight || 1;
        this.targetX = Math.max(-1, Math.min(1, (event.clientX / w) * 2 - 1));
        this.targetY = Math.max(-1, Math.min(1, (event.clientY / h) * 2 - 1));
        this.heroCoordsSettled = false;
      };
      const onLeave = () => {
        this.targetX = 0;
        this.targetY = 0;
        this.heroCoordsSettled = false;
      };
      this.windowObj.addEventListener('pointermove', onMove, { passive: true });
      this.root.addEventListener('pointerleave', onLeave, { passive: true });
      this.cleanupCallbacks.push(() => {
        this.windowObj.removeEventListener('pointermove', onMove);
        this.root.removeEventListener('pointerleave', onLeave);
      });
    }

    const onScroll = () => {
      const nextY = this.windowObj.scrollY || 0;
      this.pendingScrollDelta += nextY - this.scrollY;
      this.scrollY = nextY;
    };
    const onVisibility = () => {
      this.isTabVisible = this.root.visibilityState !== 'hidden';
      this.syncAnimationLoop();
    };
    this.windowObj.addEventListener('scroll', onScroll, { passive: true });
    this.root.addEventListener('visibilitychange', onVisibility);
    this.cleanupCallbacks.push(() => {
      this.windowObj.removeEventListener('scroll', onScroll);
      this.root.removeEventListener('visibilitychange', onVisibility);
    });
  }

  /**
   * Agenda montagem do Canvas 2.5D apos `window.load` + ociosidade sem impactar LCP.
   *
   * @returns {void}
   */
  scheduleStageTwoMount() {
    const queueIdle = () => {
      const mount = () => this.mountCanvas();
      if (typeof this.windowObj.requestIdleCallback === 'function') {
        const id = this.windowObj.requestIdleCallback(mount, { timeout: 900 });
        this.cleanupCallbacks.push(() => this.windowObj.cancelIdleCallback?.(id));
      } else {
        const id = this.windowObj.setTimeout(mount, 450);
        this.cleanupCallbacks.push(() => this.windowObj.clearTimeout(id));
      }
    };

    if (this.root.readyState === 'complete') {
      queueIdle();
      return;
    }

    const onLoad = () => queueIdle();
    this.windowObj.addEventListener('load', onLoad, { once: true });
    this.cleanupCallbacks.push(() => this.windowObj.removeEventListener('load', onLoad));
  }

  /**
   * Monta o `<canvas>` fixo atras dos vidros `.glass` com fade-in continuo.
   *
   * @returns {void}
   */
  mountCanvas() {
    if (!this.hostElement || this.canvas) {
      return;
    }

    const canvas = this.root.createElement('canvas');
    canvas.className = 'cosmic-backdrop-canvas cosmic-backdrop-canvas--ambient';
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
    this.seedStarfield();

    const onResize = () => {
      if (this.resizeTimerId !== null) {
        this.windowObj.clearTimeout?.(this.resizeTimerId);
      }
      const applyResize = () => {
        this.resizeTimerId = null;
        const nextW = Math.max(this.windowObj.innerWidth || this.hostElement?.clientWidth || 1, 1);
        const nextH = Math.max(this.windowObj.innerHeight || this.hostElement?.clientHeight || 1, 1);
        if (nextW === this.logicalWidth && Math.abs(nextH - this.logicalHeight) < 90) {
          return;
        }
        this.resizeCanvas();
        this.seedStarfield();
      };
      if (typeof this.windowObj.setTimeout === 'function') {
        this.resizeTimerId = this.windowObj.setTimeout(applyResize, 150);
      } else {
        applyResize();
      }
    };
    this.windowObj.addEventListener('resize', onResize, { passive: true });
    this.cleanupCallbacks.push(() => {
      if (this.resizeTimerId !== null) {
        this.windowObj.clearTimeout?.(this.resizeTimerId);
        this.resizeTimerId = null;
      }
      this.windowObj.removeEventListener('resize', onResize);
    });

    this.windowObj.requestAnimationFrame(() => canvas.classList.add('is-ready'));
    this.syncAnimationLoop();
  }

  /**
   * Redimensiona o canvas limitando DPR em `1.5`.
   *
   * @returns {void}
   */
  resizeCanvas() {
    if (!this.canvas || !this.ctx) {
      return;
    }
    const w = Math.max(this.windowObj.innerWidth || this.hostElement?.clientWidth || 1, 1);
    const h = Math.max(this.windowObj.innerHeight || this.hostElement?.clientHeight || 1, 1);
    const dpr = Math.min(this.windowObj.devicePixelRatio || 1, 1.5);

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.logicalWidth = w;
    this.logicalHeight = h;
  }

  /**
   * Cria campo estelar deterministico em 3 planos de profundidade `z`.
   *
   * @returns {void}
   */
  seedStarfield() {
    const count = (this.logicalWidth || 1200) < 768 ? 24 : 56;
    this.stars = Array.from({ length: count }, (_, i) => {
      const layer = i % 3;
      const r = Math.sqrt((i + 0.5) / count) * 0.62;
      const a = i * 2.3999632297;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: 0.14 + ((i * 0.6180339887) % 1) * 0.86,
        speed: layer === 0 ? 0.0015 : layer === 1 ? 0.0027 : 0.0045,
        size: layer === 0 ? 0.9 : layer === 1 ? 1.35 : 1.9,
        color: STAR_COLORS[i % STAR_COLORS.length],
        phase: i * 0.85,
      };
    });
  }

  /**
   * Sincroniza o loop unico de animacao (Estagio 1 ou Estagio 2) com a visibilidade da aba.
   *
   * @returns {void}
   */
  syncAnimationLoop() {
    const needsLoop = this.isTabVisible && (Boolean(this.ctx) || (Boolean(this.heroElement) && this.hasFinePointer()));
    if (!needsLoop && this.rafId !== null) {
      this.windowObj.cancelAnimationFrame?.(this.rafId);
      this.rafId = null;
      return;
    }

    if (needsLoop && this.rafId === null) {
      this.lastFrameMs = 0;
      const tick = (ts) => {
        const dt = this.lastFrameMs ? Math.min((ts - this.lastFrameMs) / 1000, 0.05) : 0.016;
        this.lastFrameMs = ts;

        this.smoothX += (this.targetX - this.smoothX) * 0.05;
        this.smoothY += (this.targetY - this.smoothY) * 0.05;

        const isConverged =
          Math.abs(this.targetX - this.smoothX) <= 0.001 &&
          Math.abs(this.targetY - this.smoothY) <= 0.001;

        if (this.heroElement?.style && this.isHeroVisible && !this.heroCoordsSettled) {
          if (isConverged) {
            this.smoothX = this.targetX;
            this.smoothY = this.targetY;
            this.heroCoordsSettled = true;
          }
          this.heroElement.style.setProperty('--space-mx', `${(-this.smoothX * 14).toFixed(2)}px`);
          this.heroElement.style.setProperty('--space-my', `${(-this.smoothY * 10).toFixed(2)}px`);
        }

        if (this.ctx) {
          const isMobileOrCoarse = (this.logicalWidth || 1200) < 768 || !this.hasFinePointer();
          const minIntervalMs = isMobileOrCoarse ? 32 : 0;
          if (!minIntervalMs || ts - this.lastDrawMs >= minIntervalMs) {
            const drawDt = this.lastDrawMs ? Math.min((ts - this.lastDrawMs) / 1000, 0.05) : dt;
            this.lastDrawMs = ts;
            this.drawFrame(ts || 0, drawDt);
          }
        }

        const keepRunning = this.isTabVisible && (Boolean(this.ctx) || (Boolean(this.heroElement) && this.hasFinePointer()));
        this.rafId = keepRunning ? this.windowObj.requestAnimationFrame(tick) : null;
      };
      this.rafId = this.windowObj.requestAnimationFrame(tick);
    }
  }

  /**
   * Desenha nebulosas em deriva e campo estelar 2.5D com paralaxe de ponteiro e scroll.
   *
   * @param {number} ts Timestamp em milissegundos.
   * @param {number} dt Delta de tempo limitado a `0.05s`.
   * @returns {void}
   */
  drawFrame(ts, dt) {
    const ctx = this.ctx;
    const w = this.logicalWidth || 1200;
    const h = this.logicalHeight || 720;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const focal = Math.min(w, h) * 0.85;
    const t = ts * 0.000065;

    const injected = Math.max(-90, Math.min(90, this.pendingScrollDelta));
    this.pendingScrollDelta = 0;
    this.scrollVelocity = Math.max(
      -110,
      Math.min(110, this.scrollVelocity * Math.exp(-dt * 7.5) + injected * 0.55)
    );
    if (Math.abs(this.scrollVelocity) < 0.04) {
      this.scrollVelocity = 0;
    }
    this.scrollTravel += this.scrollVelocity * dt * 28;
    const warpFactor = Math.min(1, Math.abs(this.scrollVelocity) / 28);

    ctx.clearRect(0, 0, w, h);

    for (const n of NEBULA_SPECS) {
      const x = w * (n.bx + Math.sin(t * n.fx) * n.ax) + this.smoothX * n.mx;
      const y = h * (n.by + Math.cos(t * n.fy) * n.ay) + this.smoothY * n.my;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, w * n.r);
      grad.addColorStop(0, `rgba(${n.rgb}, ${n.a})`);
      grad.addColorStop(1, `rgba(${n.rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.lineCap = 'round';
    for (const s of this.stars) {
      s.z -= s.speed * dt;
      if (s.z <= 0.08) {
        s.z = 1.0;
      }

      const depth = 1 - s.z;
      const sx = cx + (s.x / s.z) * focal + this.smoothX * depth * 44;
      const rawY =
        cy +
        (s.y / s.z) * focal +
        this.smoothY * depth * 30 -
        this.scrollTravel * (0.28 + depth * 1.5);
      const sy = ((rawY % h) + h) % h;

      if (sx < -24 || sx > w + 24) {
        continue;
      }

      const fade = Math.min(1, (1 - s.z) / 0.18) * Math.min(1, (s.z - 0.08) / 0.08);
      const twinkle = 0.8 + 0.2 * Math.sin(ts * 0.0006 + s.phase);
      const alpha = Math.max(
        0,
        Math.min(0.95, fade * twinkle * (0.35 + depth * 0.65) * (1 + warpFactor * 0.35))
      );
      const rad = s.size * (0.55 + depth * 1.15);
      const streak = Math.max(-68, Math.min(68, this.scrollVelocity * (0.45 + depth * 1.85)));

      if (Math.abs(streak) > 2) {
        const tailGrad = ctx.createLinearGradient(sx, sy, sx, sy + streak);
        tailGrad.addColorStop(0, s.color);
        tailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = alpha * 0.78;
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = rad * (1.1 + warpFactor * 0.55);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + streak);
        ctx.stroke();
      } else if (depth > 0.52) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha * 0.24;
        ctx.beginPath();
        ctx.arc(sx, sy, rad * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  /**
   * Interrompe loop, remove ouvintes e descarta o `<canvas>`.
   *
   * @returns {void}
   */
  destroy() {
    if (this.rafId !== null) {
      this.windowObj?.cancelAnimationFrame?.(this.rafId);
      this.rafId = null;
    }
    for (const cleanup of this.cleanupCallbacks) {
      cleanup();
    }
    this.cleanupCallbacks = [];
    this.canvas?.remove();
    this.canvas = null;
    this.ctx = null;
  }
}
