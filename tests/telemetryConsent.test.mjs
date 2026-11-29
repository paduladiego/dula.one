/**
 * Suite automatizada de conformidade LGPD (`ConsentManager`) e telemetria
 * não-bloqueante (`TelemetryService` — GA4 `G-LZFS6811MH` + Clarity `xnmi1497iy`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus, APP_EVENTS } from '../src/js/core/EventBus.js';
import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { I18nService } from '../src/js/i18n/I18nService.js';
import {
  CONSENT_STATES,
  CONSENT_STORAGE_KEY,
  ConsentManager,
} from '../src/js/telemetry/ConsentManager.js';
import { TelemetryService } from '../src/js/telemetry/TelemetryService.js';

/**
 * Cria mocks leves em memoria de `storage`, `window` e `document` para testar
 * o ciclo completo de consentimento LGPD sem rede nem navegador.
 *
 * @param {string} [initialDecisionJson=''] Payload inicial opcional salvo em localStorage.
 * @returns {Object} Ambiente simulado pronto para `ConsentManager` e `TelemetryService`.
 */
function createTelemetrySandbox(initialDecisionJson = '') {
  const store = new Map();
  if (initialDecisionJson) {
    store.set(CONSENT_STORAGE_KEY, initialDecisionJson);
  }

  const storage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
  };

  function createMockElement(id = '') {
    const listeners = new Map();
    return {
      id,
      hidden: true,
      async: false,
      src: '',
      focused: false,
      children: [],
      addEventListener: (type, fn) => {
        if (!listeners.has(type)) {
          listeners.set(type, []);
        }
        listeners.get(type).push(fn);
      },
      click: () => {
        for (const fn of listeners.get('click') || []) {
          fn({ preventDefault: () => {} });
        }
      },
      focus() {
        this.focused = true;
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
    };
  }

  const bannerEl = createMockElement('lgpd-consent-bar');
  const acceptBtn = createMockElement('accept');
  const denyBtn = createMockElement('deny');
  const footerOpenBtn = createMockElement('open-consent');
  const headEl = createMockElement('head');
  const docListeners = new Map();

  const documentObj = {
    readyState: 'complete',
    head: headEl,
    documentElement: headEl,
    getElementById: (id) => (id === 'lgpd-consent-bar' ? bannerEl : null),
    querySelector: (selector) => {
      if (selector === '[data-consent-accept]') {
        return acceptBtn;
      }
      if (selector === '[data-consent-deny]') {
        return denyBtn;
      }
      return null;
    },
    querySelectorAll: (selector) => (selector === '[data-open-consent]' ? [footerOpenBtn] : []),
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) {
        docListeners.set(type, []);
      }
      docListeners.get(type).push(fn);
    },
    createElement: (tag) => ({ tagName: tag.toUpperCase(), async: false, src: '' }),
  };

  const windowObj = {
    location: { pathname: '/projetos/en/' },
    localStorage: storage,
  };

  return { storage, bannerEl, acceptBtn, denyBtn, footerOpenBtn, headEl, documentObj, windowObj };
}

test('BrandRepository deve declarar os IDs oficiais aprovados de GA4 e Microsoft Clarity', () => {
  const brandConfig = new BrandRepository().getConfig();
  assert.equal(brandConfig.telemetry.ga4MeasurementId, 'G-LZFS6811MH');
  assert.equal(brandConfig.telemetry.clarityProjectId, 'xnmi1497iy');
});

test('LGPD Consent Mode v2 deve iniciar negado e bloquear GA4/Clarity ate aceite explicito', () => {
  const sandbox = createTelemetrySandbox();
  const eventBus = new EventBus();
  const i18nService = new I18nService({ locale: 'en', dictionary: {} });
  const brandConfig = new BrandRepository().getConfig();

  const consentManager = new ConsentManager({
    storage: sandbox.storage,
    eventBus,
    root: sandbox.documentObj,
    windowObj: sandbox.windowObj,
  });

  const telemetryService = new TelemetryService({
    ga4MeasurementId: brandConfig.telemetry.ga4MeasurementId,
    clarityProjectId: brandConfig.telemetry.clarityProjectId,
    consentManager,
    i18nService,
    eventBus,
    documentObj: sandbox.documentObj,
    windowObj: sandbox.windowObj,
    scheduleIdle: (cb) => cb(),
  });

  telemetryService.init();
  consentManager.init();

  // Sem decisao previa: barra exibida, Consent Mode v2 = denied e zero script injetado
  assert.equal(sandbox.bannerEl.hidden, false);
  assert.equal(consentManager.isAnalyticsAllowed(), false);
  assert.equal(sandbox.headEl.children.length, 0);

  const firstDataLayerEntry = Array.from(sandbox.windowObj.dataLayer[0]);
  assert.equal(firstDataLayerEntry[0], 'consent');
  assert.equal(firstDataLayerEntry[1], 'default');
  assert.equal(firstDataLayerEntry[2].analytics_storage, 'denied');

  // Eventos emitidos antes do aceite nao geram eventos analiticos nem injetam scripts
  const lengthBeforeClick = sandbox.windowObj.dataLayer.length;
  eventBus.emit(APP_EVENTS.PORTFOLIO_FILTER_CHANGED, { category: 'industrial' });
  assert.equal(sandbox.windowObj.dataLayer.length, lengthBeforeClick);
  assert.equal(sandbox.headEl.children.length, 0);

  // Aceite do usuario: oculta barra, atualiza consentimento e carrega GA4 + Clarity uma unica vez
  sandbox.acceptBtn.click();
  assert.equal(sandbox.bannerEl.hidden, true);
  assert.equal(consentManager.isAnalyticsAllowed(), true);
  assert.equal(sandbox.headEl.children.length, 2);
  assert.equal(
    sandbox.headEl.children[0].src,
    'https://www.googletagmanager.com/gtag/js?id=G-LZFS6811MH'
  );
  assert.equal(sandbox.headEl.children[1].src, 'https://www.clarity.ms/tag/xnmi1497iy');
  assert.equal(sandbox.headEl.children[0].async, true);
  assert.equal(sandbox.headEl.children[1].async, true);

  // Eventos apos aceite devem ser enviados com locale ativo e sem vazar termo de busca
  eventBus.emit(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, { focusSlug: 'express-page' });
  eventBus.emit(APP_EVENTS.PORTFOLIO_SEARCH_CHANGED, { queryLength: 9 });
  eventBus.emit(APP_EVENTS.QUICKWIN_DIAGNOSTIC_SUBMITTED, {
    offerSlug: 'express-page',
    urgencyId: 'immediate',
  });

  const emittedEvents = sandbox.windowObj.dataLayer
    .map((entry) => Array.from(entry))
    .filter((args) => args[0] === 'event');

  assert.ok(
    emittedEvents.some(
      (args) =>
        args[1] === 'quickwin_focus_applied' &&
        args[2].focus_slug === 'express-page' &&
        args[2].locale === 'en'
    )
  );
  assert.ok(
    emittedEvents.some(
      (args) => args[1] === 'portfolio_search' && args[2].has_query === true && !('query' in args[2])
    )
  );
  assert.ok(
    emittedEvents.some(
      (args) =>
        args[1] === 'quickwin_whatsapp_click' &&
        args[2].offer_slug === 'express-page' &&
        args[2].urgency_id === 'immediate'
    )
  );

  // Revogacao permanente pelo botao do rodape
  sandbox.footerOpenBtn.click();
  assert.equal(sandbox.bannerEl.hidden, false);

  sandbox.denyBtn.click();
  assert.equal(sandbox.bannerEl.hidden, true);
  assert.equal(consentManager.isAnalyticsAllowed(), false);
  assert.equal(consentManager.getStoredDecision(), CONSENT_STATES.DENIED);

  const countAfterRevoke = sandbox.windowObj.dataLayer.length;
  eventBus.emit(APP_EVENTS.CASE_MODAL_OPENED, {
    projectId: 'aeropost-saas-lgpd',
    category: 'systems-rpa',
  });
  assert.equal(sandbox.windowObj.dataLayer.length, countAfterRevoke);
});
