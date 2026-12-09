/**
 * Suite baseline de contrato comportamental do site atual (`Issue 16.0`).
 *
 * Responsabilidade: blindar o comportamento padrao vigente (Modo Futurista por default)
 * em suas 5 paginas HTML, navegacao de cabecalho, funil `?foco=`, efeitos GPU e
 * animacao de contadores antes da adicao do modo alternativo Minimalista / Engenharia.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus, APP_EVENTS } from '../src/js/core/EventBus.js';
import { DomSanitizer } from '../src/js/core/DomSanitizer.js';
import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { I18nService } from '../src/js/i18n/I18nService.js';
import { HeaderController } from '../src/js/navigation/HeaderController.js';
import { QuickWinFunnelController } from '../src/js/funnel/QuickWinFunnelController.js';
import { MotionEffectsController } from '../src/js/effects/MotionEffectsController.js';
import { CosmicBackdropCanvas } from '../src/js/effects/CosmicBackdropCanvas.js';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');

/**
 * Cria um no DOM minimo em memoria com atributos, classes e ouvintes de eventos.
 *
 * @param {string} [tagName='div'] Nome da tag HTML simulada.
 * @returns {Object} Elemento mock compativel com os controladores OOP.
 */
function createDomNode(tagName = 'div') {
  const attrs = new Map();
  const listeners = new Map();
  const classes = new Set();

  return {
    tagName: tagName.toUpperCase(),
    hidden: false,
    value: '',
    href: '',
    className: '',
    children: [],
    style: {
      vars: new Map(),
      setProperty(name, value) {
        this.vars.set(name, String(value));
      },
      getPropertyValue(name) {
        return this.vars.get(name) || '';
      },
    },
    classList: {
      add: (...names) => names.forEach((n) => classes.add(n)),
      remove: (...names) => names.forEach((n) => classes.delete(n)),
      toggle: (name, force) => {
        if (force === undefined) {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        }
        if (force) {
          classes.add(name);
          return true;
        }
        classes.delete(name);
        return false;
      },
      contains: (name) => classes.has(name),
    },
    setAttribute(name, value) {
      attrs.set(name, String(value));
    },
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null;
    },
    hasAttribute(name) {
      return attrs.has(name);
    },
    removeAttribute(name) {
      attrs.delete(name);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) {
        listeners.set(type, []);
      }
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) {
        return;
      }
      listeners.set(
        type,
        list.filter((item) => item !== fn)
      );
    },
    dispatch(type, eventPayload = {}) {
      for (const fn of listeners.get(type) || []) {
        fn({
          preventDefault: () => {},
          target: this,
          ...eventPayload,
        });
      }
    },
    focus() {
      this.focused = true;
    },
    closest() {
      return null;
    },
    getBoundingClientRect() {
      return { top: 0, left: 0, width: 320, height: 120 };
    },
  };
}

test('Issue 16.0: Templates HTML e CSS base devem iniciar no modo Futurista padrao sem regressao', async () => {
  const [homeHtml, indexHtml, funnelHtml, visualHtml, notFoundHtml, baseCss, componentsCss] =
    await Promise.all([
      readFile(path.join(SRC_DIR, 'home.html'), 'utf8'),
      readFile(path.join(SRC_DIR, 'index.html'), 'utf8'),
      readFile(path.join(SRC_DIR, 'funnel.html'), 'utf8'),
      readFile(path.join(SRC_DIR, 'visual.html'), 'utf8'),
      readFile(path.join(SRC_DIR, '404.html'), 'utf8'),
      readFile(path.join(SRC_DIR, 'styles', 'base.css'), 'utf8'),
      readFile(path.join(SRC_DIR, 'styles', 'components.css'), 'utf8'),
    ]);

  for (const [name, html] of [
    ['home.html', homeHtml],
    ['index.html', indexHtml],
    ['funnel.html', funnelHtml],
    ['visual.html', visualHtml],
    ['404.html', notFoundHtml],
  ]) {
    assert.doesNotMatch(
      html,
      /<html\b[^>]*data-visual-mode=["']minimal["']/i,
      `src/${name} nao deve abrir travado no modo minimalista`
    );
    assert.ok(
      html.includes('<meta name="theme-color" content="#050617" />'),
      `src/${name} deve preservar theme-color #050617 por padrao`
    );
    assert.ok(
      html.includes('id="lgpd-consent-bar"'),
      `src/${name} deve manter #lgpd-consent-bar presente`
    );
  }

  for (const [name, html] of [
    ['home.html', homeHtml],
    ['index.html', indexHtml],
    ['funnel.html', funnelHtml],
    ['visual.html', visualHtml],
  ]) {
    assert.ok(
      html.includes('href="./assets/backgrounds/bg-hero-d.webp"'),
      `src/${name} deve manter preload do fundo espacial da Hero no modo padrao`
    );
  }

  assert.ok(baseCss.includes('color-scheme: dark;'), 'base.css deve manter color-scheme dark por padrao');
  assert.ok(baseCss.includes('bg-loop.webp'), 'base.css deve preservar bg-loop.webp no modo padrao');
  assert.ok(componentsCss.includes('.glass {'), 'components.css deve preservar classe .glass oficial');
});

test('Issue 16.0: HeaderController deve manter navegacao responsiva, ?foco= nos links de idioma e eventos do EventBus', () => {
  const eventBus = new EventBus();
  const eventsFired = [];
  eventBus.on(APP_EVENTS.LOCALE_CHANGED, (p) => eventsFired.push(['locale', p]));
  eventBus.on(APP_EVENTS.PROJECTS_BRIDGE_CLICKED, (p) => eventsFired.push(['projects', p]));
  eventBus.on(APP_EVENTS.VISUAL_BRIDGE_CLICKED, (p) => eventsFired.push(['visual', p]));
  eventBus.on(APP_EVENTS.CTA_WHATSAPP_CLICKED, (p) => eventsFired.push(['wa', p]));

  const toggleButton = createDomNode('button');
  toggleButton.setAttribute('aria-expanded', 'false');
  const navMenu = createDomNode('nav');

  const ptLink = createDomNode('a');
  ptLink.setAttribute('data-lang-switch', 'pt-BR');
  const enLink = createDomNode('a');
  enLink.setAttribute('data-lang-switch', 'en');
  const esLink = createDomNode('a');
  esLink.setAttribute('data-lang-switch', 'es');

  const projectsLink = createDomNode('a');
  projectsLink.setAttribute('href', './projetos/');
  const visualLink = createDomNode('a');
  visualLink.setAttribute('href', './visual/');
  const waLink = createDomNode('a');
  waLink.setAttribute('data-i18n-wa', 'home.hero.waMessage');

  const docListeners = new Map();
  const root = {
    body: { dataset: { page: 'home' } },
    querySelectorAll: (selector) => {
      if (selector === '[data-lang-switch]') {
        return [ptLink, enLink, esLink];
      }
      return [];
    },
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) {
        docListeners.set(type, []);
      }
      docListeners.get(type).push(fn);
    },
  };

  let mediaChangeHandler = null;
  const previousWindow = globalThis.window;
  globalThis.window = {
    matchMedia: () => ({
      matches: false,
      addEventListener: (_evt, cb) => {
        mediaChangeHandler = cb;
      },
    }),
  };

  try {
    const controller = new HeaderController({
      toggleButton,
      navMenu,
      i18nService: new I18nService({ locale: 'pt-BR', dictionary: {} }),
      eventBus,
      root,
      windowObj: globalThis.window,
      locationObj: { pathname: '/', search: '' },
      storage: null,
    });
    controller.init();

    assert.equal(navMenu.hidden, true, 'Menu movel deve iniciar oculto em viewport <= 960px');
    toggleButton.dispatch('click');
    assert.equal(toggleButton.getAttribute('aria-expanded'), 'true');
    assert.equal(navMenu.hidden, false);

    for (const fn of docListeners.get('keydown') || []) {
      fn({ key: 'Escape' });
    }
    assert.equal(toggleButton.getAttribute('aria-expanded'), 'false');
    assert.equal(navMenu.hidden, true);
    assert.equal(toggleButton.focused, true);

    assert.equal(typeof mediaChangeHandler, 'function');
    assert.equal(enLink.href, './en/');
    eventBus.emit(APP_EVENTS.QUICKWIN_OFFER_SELECTED, { offerSlug: 'rpa-automation' });
    assert.equal(enLink.href, './en/?foco=rpa-automation');

    for (const fn of docListeners.get('click') || []) {
      fn({
        preventDefault: () => {},
        target: {
          closest: (sel) => {
            if (sel === '[data-lang-switch]') {
              return enLink;
            }
            if (sel === '[data-projects-link]') {
              return projectsLink;
            }
            if (sel === '[data-visual-link]') {
              return visualLink;
            }
            if (sel === '[data-i18n-wa]') {
              return waLink;
            }
            return null;
          },
        },
      });
    }

    assert.equal(eventsFired.length, 4);
    assert.deepEqual(eventsFired[0], ['locale', { locale: 'en', fromLocale: 'pt-BR' }]);
  } finally {
    if (previousWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = previousWindow;
    }
  }
});

test('Issue 16.0: QuickWinFunnelController deve sincronizar diagnostico e preservar edicao manual do usuario', () => {
  const quickWinsRepository = new QuickWinsRepository();
  const brandRepository = new BrandRepository({ domSanitizer: new DomSanitizer() });
  const i18nService = new I18nService({ locale: 'pt-BR', dictionary: {} });
  const eventBus = new EventBus();

  const needButtons = quickWinsRepository.getOffers().map((offer) => {
    const btn = createDomNode('button');
    btn.setAttribute('data-diagnostic-need', offer.slug);
    return btn;
  });
  const urgencyButtons = quickWinsRepository.getUrgencies().map((u) => {
    const btn = createDomNode('button');
    btn.setAttribute('data-diagnostic-urgency', u.id);
    return btn;
  });
  const offerCards = quickWinsRepository.getOffers().map((offer) => {
    const card = createDomNode('article');
    card.setAttribute('data-quickwin-offer', offer.slug);
    return card;
  });

  const textarea = createDomNode('textarea');
  const waAnchor = createDomNode('a');

  const root = {
    querySelector: (sel) => {
      if (sel === '[data-diagnostic-preview]') {
        return textarea;
      }
      if (sel === '[data-diagnostic-whatsapp]') {
        return waAnchor;
      }
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === '[data-diagnostic-need]') {
        return needButtons;
      }
      if (sel === '[data-diagnostic-urgency]') {
        return urgencyButtons;
      }
      if (sel === '[data-quickwin-offer]') {
        return offerCards;
      }
      return [];
    },
  };

  let focusAppliedSlug = null;
  eventBus.on(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, (p) => {
    focusAppliedSlug = p?.focusSlug || null;
  });

  const controller = new QuickWinFunnelController({
    quickWinsRepository,
    brandRepository,
    i18nService,
    eventBus,
    root,
    locationObj: { search: '?foco=admin-panel' },
  });
  controller.init();

  assert.equal(focusAppliedSlug, 'admin-panel');
  assert.ok(waAnchor.href.startsWith('https://wa.me/5511942659089?text='));
  assert.ok(offerCards.some((card) => card.classList.contains('quickwin-card--selected')));

  textarea.value = 'Escopo personalizado pela diretoria';
  textarea.dispatch('input');
  controller.selectUrgency('this-month');
  assert.equal(textarea.value, 'Escopo personalizado pela diretoria');
  assert.ok(waAnchor.href.includes(encodeURIComponent('Escopo personalizado pela diretoria')));
});

test('Issue 16.0: MotionEffectsController e CosmicBackdropCanvas devem iniciar e destruir sem vazamentos no modo padrao', () => {
  const spotCard = createDomNode('article');
  const belowFoldCard = createDomNode('section');
  belowFoldCard.getBoundingClientRect = () => ({ top: 1200, left: 0, width: 320, height: 120 });
  const docElement = createDomNode('html');
  const bodyEl = createDomNode('body');
  const heroEl = createDomNode('section');
  const listeners = new Map();
  let observedTarget = null;
  let disconnected = false;

  const root = {
    readyState: 'complete',
    visibilityState: 'visible',
    documentElement: docElement,
    body: bodyEl,
    querySelector: (sel) => (sel.includes('#inicio') ? heroEl : null),
    querySelectorAll: (sel) => (sel.includes('.section-header') ? [spotCard, belowFoldCard] : []),
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) {
        listeners.set(type, []);
      }
      listeners.get(type).push(fn);
    },
    removeEventListener: (type, fn) => {
      listeners.set(
        type,
        (listeners.get(type) || []).filter((item) => item !== fn)
      );
    },
  };

  class MockObserver {
    observe(target) {
      observedTarget = target;
    }
    disconnect() {
      disconnected = true;
    }
  }

  const queuedFrames = [];
  const windowObj = {
    innerHeight: 900,
    innerWidth: 1440,
    scrollY: 0,
    matchMedia: (q) => ({
      matches: q === '(hover: hover) and (pointer: fine)',
    }),
    IntersectionObserver: MockObserver,
    requestAnimationFrame: (cb) => {
      queuedFrames.push(cb);
      return queuedFrames.length;
    },
    cancelAnimationFrame: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: () => 42,
    clearTimeout: () => {},
  };

  const motion = new MotionEffectsController({ root, windowObj });
  motion.init();

  assert.equal(docElement.classList.contains('motion-ready'), true);
  assert.equal(observedTarget, belowFoldCard);
  assert.equal(spotCard.classList.contains('is-revealed'), true);
  assert.equal(belowFoldCard.classList.contains('is-revealed'), false);

  motion.destroy();
  assert.equal(disconnected, true);

  const canvas = new CosmicBackdropCanvas({ root, windowObj });
  canvas.init();
  assert.ok(queuedFrames.length > 0, 'CosmicBackdropCanvas deve agendar frame via requestAnimationFrame');
  assert.ok(canvas.cleanupCallbacks.length > 0, 'CosmicBackdropCanvas deve registrar ouvintes no modo padrao');
  canvas.destroy();
  assert.equal(canvas.cleanupCallbacks.length, 0, 'CosmicBackdropCanvas.destroy() deve limpar todos os callbacks');
});
