/**
 * Controlador OOP da Pagina 404 Interativa ("Campo Gravitacional").
 *
 * Responsabilidade: exibir a rota nao encontrada higienizada, alternar rotas e textos
 * entre `PT | EN | ES` em tempo real sem `innerHTML` e renderizar um campo magnetico de
 * particulas em Canvas 2D formando o `404` com resposta ao mouse/toque, pulso ao clique,
 * pausa em aba inativa e respeito integral a `prefers-reduced-motion`.
 */

import { I18nService } from '../i18n/I18nService.js';

const NOT_FOUND_ROUTES = Object.freeze({
  'pt-BR': Object.freeze({ home: '/', projects: '/projetos/', funnel: '/comecar/' }),
  en: Object.freeze({ home: '/en/', projects: '/projetos/en/', funnel: '/comecar/en/' }),
  es: Object.freeze({ home: '/es/', projects: '/projetos/es/', funnel: '/comecar/es/' }),
});

/**
 * Orquestrador da experiencia 404 interativa em Canvas 2D e recuperacao de rotas.
 */
export class NotFoundSceneController {
  /**
   * Inicializa o controlador da pagina 404 com dependencias explicitas.
   *
   * @param {{
   *   i18nService: I18nService,
   *   domSanitizer: import('../core/DomSanitizer.js').DomSanitizer,
   *   brandRepository: import('../data/BrandRepository.js').BrandRepository,
   *   root?: Document | null,
   *   windowObj?: Window | null
   * }} dependencies Dependencias de idioma, DOM seguro e canais.
   */
  constructor({
    i18nService,
    domSanitizer,
    brandRepository,
    root = typeof document !== 'undefined' ? document : null,
    windowObj = typeof window !== 'undefined' ? window : null,
  }) {
    this.i18nService = i18nService;
    this.domSanitizer = domSanitizer;
    this.brandRepository = brandRepository;
    this.root = root;
    this.windowObj = windowObj;

    this.rafId = 0;
    this.particles = [];
    this.stars = [];
    this.pointer = { x: -9999, y: -9999, active: false, pulse: 0 };
  }

  /**
   * Inicializa telemetria da rota perdida, seletor de idioma e cena Canvas 2D.
   *
   * @returns {void}
   */
  init() {
    if (!this.root || !this.windowObj) {
      return;
    }

    const pathEl = this.root.querySelector('[data-notfound-path]');
    if (pathEl) {
      const rawPath = String(this.windowObj.location?.pathname || '/404').slice(0, 64);
      pathEl.textContent = rawPath || '/404';
    }

    this.syncLocaleLinks(this.i18nService.getLocale());
    this.bindLocaleSwitcher();
    this.initParticleField();
  }

  /**
   * Atualiza os destinos `home`, `projetos` e `comecar` conforme o idioma selecionado.
   *
   * @param {string} locale Codigo de idioma (`pt-BR`, `en`, `es`).
   * @returns {void}
   */
  syncLocaleLinks(locale) {
    const routes = NOT_FOUND_ROUTES[locale] || NOT_FOUND_ROUTES['pt-BR'];

    for (const el of this.root.querySelectorAll('[data-notfound-home]')) {
      const hash = el.getAttribute('data-notfound-hash') || '';
      el.setAttribute('href', `${routes.home}${hash}`);
    }
    for (const el of this.root.querySelectorAll('[data-notfound-projects]')) {
      const hash = el.getAttribute('data-notfound-hash') || '';
      el.setAttribute('href', `${routes.projects}${hash}`);
    }
    for (const el of this.root.querySelectorAll('[data-notfound-funnel]')) {
      const hash = el.getAttribute('data-notfound-hash') || '';
      el.setAttribute('href', `${routes.funnel}${hash}`);
    }
    for (const btn of this.root.querySelectorAll('[data-notfound-lang]')) {
      const isCurrent = btn.getAttribute('data-notfound-lang') === locale;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    }
  }

  /**
   * Conecta os botoes `PT | EN | ES` para traduzir o 404 dinamicamente sem recarregar.
   *
   * @returns {void}
   */
  bindLocaleSwitcher() {
    for (const btn of this.root.querySelectorAll('[data-notfound-lang]')) {
      btn.addEventListener('click', async () => {
        const targetLocale = btn.getAttribute('data-notfound-lang');
        if (!targetLocale || targetLocale === this.i18nService.getLocale()) {
          return;
        }
        const { dictionary, fallbackDictionary } = await I18nService.loadWithFallback(targetLocale);
        this.i18nService.setDictionary(targetLocale, dictionary, fallbackDictionary);
        this.i18nService.applyDocumentMetadata(this.root);
        this.i18nService.applyToDocument(this.root, this.domSanitizer, this.brandRepository);
        this.syncLocaleLinks(targetLocale);
      });
    }
  }

  /**
   * Monta o campo de particulas magneticas formando `404` sobre o Canvas 2D.
   * Respeita `prefers-reduced-motion: reduce` renderizando apenas um quadro estatico.
   *
   * @returns {void}
   */
  initParticleField() {
    const stageEl = this.root.querySelector('[data-notfound-stage]');
    const canvas = this.root.querySelector('[data-notfound-canvas]');
    if (!stageEl || !canvas || typeof canvas.getContext !== 'function') {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMotion = Boolean(
      this.windowObj.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    );

    const buildTargets = () => {
      const rect = stageEl.getBoundingClientRect();
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(190, Math.round(rect.height));
      const dpr = Math.min(this.windowObj.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const probe = this.root.createElement('canvas');
      probe.width = width;
      probe.height = height;
      const pCtx = probe.getContext?.('2d');
      if (!pCtx) {
        return { width, height };
      }

      const fontSize = Math.round(Math.min(width * 0.42, height * 0.86));
      pCtx.clearRect(0, 0, width, height);
      pCtx.fillStyle = '#ffffff';
      pCtx.font = `800 ${fontSize}px Orbitron, sans-serif`;
      pCtx.textAlign = 'center';
      pCtx.textBaseline = 'middle';
      pCtx.fillText('404', width / 2, height / 2);

      const step = width < 640 ? 7 : 8;
      const imageData = pCtx.getImageData(0, 0, width, height).data;
      const sampled = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 110) {
            sampled.push({ x, y });
          }
        }
      }

      let minX = width;
      let maxX = 0;
      for (const pt of sampled) {
        if (pt.x < minX) {
          minX = pt.x;
        }
        if (pt.x > maxX) {
          maxX = pt.x;
        }
      }
      const spanX = Math.max(1, maxX - minX);

      const maxParticles = width < 640 ? 480 : 920;
      const stride = sampled.length > maxParticles ? Math.ceil(sampled.length / maxParticles) : 1;
      const palette = ['#00f2ff', '#58c4ff', '#673de6', '#ff00e5'];
      const baseRadius = Math.max(2.2, Math.min(3.4, fontSize * 0.0115));
      const nextParticles = [];

      for (let i = 0; i < sampled.length; i += stride) {
        const pt = sampled[i];
        const ratio = (pt.x - minX) / spanX;
        const color = palette[Math.min(palette.length - 1, Math.floor(ratio * palette.length))];
        nextParticles.push({
          tx: pt.x,
          ty: pt.y,
          x: reducedMotion ? pt.x : width * 0.5 + (Math.random() - 0.5) * width * 0.65,
          y: reducedMotion ? pt.y : height * 0.5 + (Math.random() - 0.5) * height * 0.65,
          vx: 0,
          vy: 0,
          r: baseRadius * (0.85 + Math.random() * 0.3),
          color,
        });
      }

      this.particles = nextParticles;
      this.stars = Array.from({ length: 42 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
        alpha: Math.random() * 0.45 + 0.18,
      }));

      return { width, height, fontSize };
    };

    let bounds = buildTargets();
    stageEl.classList.add('is-canvas-ready');

    const drawFrame = () => {
      const { width, height } = bounds;
      ctx.clearRect(0, 0, width, height);

      for (const star of this.stars) {
        if (!reducedMotion) {
          star.x = (star.x + star.vx + width) % width;
          star.y = (star.y + star.vy + height) % height;
        }
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = '#c4c3e8';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      const influenceRadius = Math.max(120, Math.min(200, (bounds.fontSize || 220) * 0.55));
      const pulseBoost = this.pointer.pulse;
      this.pointer.pulse *= 0.9;

      for (const p of this.particles) {
        if (!reducedMotion) {
          if (this.pointer.active) {
            const dx = p.x - this.pointer.x;
            const dy = p.y - this.pointer.y;
            const distSq = dx * dx + dy * dy;
            const maxRadius = influenceRadius + pulseBoost * 75;
            if (distSq > 1 && distSq < maxRadius * maxRadius) {
              const dist = Math.sqrt(distSq);
              const force = ((maxRadius - dist) / maxRadius) * (8.5 + pulseBoost * 11);
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx += (p.tx - p.x) * 0.068;
          p.vy += (p.ty - p.y) * 0.068;
          p.vx *= 0.84;
          p.vy *= 0.84;
          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawFrame();
    this.root.fonts?.ready?.then(() => {
      bounds = buildTargets();
      if (reducedMotion) {
        drawFrame();
      }
    });
    if (reducedMotion) {
      return;
    }

    let canvasRect = canvas.getBoundingClientRect();
    let resizeTimerId = null;

    const refreshCanvasRect = () => {
      canvasRect = canvas.getBoundingClientRect();
    };

    const updatePointer = (clientX, clientY) => {
      this.pointer.x = clientX - canvasRect.left;
      this.pointer.y = clientY - canvasRect.top;
      this.pointer.active = true;
    };

    canvas.addEventListener('pointerenter', refreshCanvasRect, { passive: true });
    canvas.addEventListener('pointermove', (event) => updatePointer(event.clientX, event.clientY), {
      passive: true,
    });
    canvas.addEventListener(
      'pointerdown',
      (event) => {
        refreshCanvasRect();
        updatePointer(event.clientX, event.clientY);
        this.pointer.pulse = 1;
      },
      { passive: true }
    );
    canvas.addEventListener(
      'pointerleave',
      () => {
        this.pointer.active = false;
      },
      { passive: true }
    );

    const tick = () => {
      if (!this.root.hidden) {
        drawFrame();
        this.rafId = this.windowObj.requestAnimationFrame(tick);
      } else {
        this.rafId = 0;
      }
    };

    this.root.addEventListener('visibilitychange', () => {
      if (!this.root.hidden && !this.rafId) {
        this.rafId = this.windowObj.requestAnimationFrame(tick);
      }
    });

    this.windowObj.addEventListener('scroll', refreshCanvasRect, { passive: true });
    this.windowObj.addEventListener(
      'resize',
      () => {
        if (resizeTimerId !== null) {
          this.windowObj.clearTimeout?.(resizeTimerId);
        }
        const rebuild = () => {
          resizeTimerId = null;
          bounds = buildTargets();
          refreshCanvasRect();
        };
        if (typeof this.windowObj.setTimeout === 'function') {
          resizeTimerId = this.windowObj.setTimeout(rebuild, 150);
        } else {
          rebuild();
        }
      },
      { passive: true }
    );

    this.rafId = this.windowObj.requestAnimationFrame(tick);
  }
}
