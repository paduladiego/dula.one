/**
 * Gestor OOP de consentimento LGPD da `Dula.One` com Google Consent Mode v2
 * e Clarity Consent API.
 *
 * Responsabilidade: inicializar o estado padrao de armazenamento analitico como
 * `denied`, exibir a barra discreta em estilo vidro apenas quando pendente sem
 * bloquear a leitura, persistir a escolha do visitante, permitir revogacao/alteracao
 * permanente pelo rodape (`[data-open-consent]`) e notificar o `EventBus`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

export const CONSENT_STORAGE_KEY = 'dula_one_lgpd_consent_v1';

export const CONSENT_STATES = Object.freeze({
  PENDING: 'pending',
  GRANTED: 'granted',
  DENIED: 'denied',
});

/**
 * Controlador de privacidade e preferencias de cookies em conformidade com a LGPD.
 */
export class ConsentManager {
  /**
   * Inicializa o gestor de consentimento com dependencias opcionais para testabilidade.
   *
   * @param {{
   *   storage?: Storage | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document | null,
   *   windowObj?: Window | null
   * }} [dependencies={}] Dependencias injetadas.
   */
  constructor({ storage = null, eventBus = null, root = null, windowObj = null } = {}) {
    const resolvedWindow = windowObj ?? (typeof window !== 'undefined' ? window : null);
    const resolvedRoot = root ?? (typeof document !== 'undefined' ? document : null);
    let resolvedStorage = storage;

    if (resolvedStorage === null && resolvedWindow) {
      try {
        resolvedStorage = resolvedWindow.localStorage ?? null;
      } catch {
        resolvedStorage = null;
      }
    }

    this.storage = resolvedStorage;
    this.eventBus = eventBus;
    this.root = resolvedRoot;
    this.windowObj = resolvedWindow;
    this.currentDecision = CONSENT_STATES.PENDING;
    this.bannerElement = null;
    this.acceptButton = null;
    this.denyButton = null;
    this.lastPreferencesTrigger = null;
  }

  /**
   * Inicializa imediatamente a fila `dataLayer`/`gtag` e define o Consent Mode v2
   * com armazenamento analitico e publicitario negado por padrao (`denied`).
   *
   * @returns {void}
   */
  initializeDefaultConsentMode() {
    if (!this.windowObj) {
      return;
    }

    if (!Array.isArray(this.windowObj.dataLayer)) {
      this.windowObj.dataLayer = [];
    }

    if (typeof this.windowObj.gtag !== 'function') {
      const targetLayer = this.windowObj.dataLayer;
      this.windowObj.gtag = function gtag() {
        targetLayer.push(arguments);
      };
    }

    this.windowObj.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
      wait_for_update: 500,
    });
  }

  /**
   * Recupera a decisao previamente armazenada pelo visitante, retornando `pending`
   * quando inexistente ou invalida.
   *
   * @returns {'pending' | 'granted' | 'denied'} Estado atual persistido.
   */
  getStoredDecision() {
    if (!this.storage) {
      return CONSENT_STATES.PENDING;
    }

    try {
      const rawValue = this.storage.getItem(CONSENT_STORAGE_KEY);
      if (!rawValue) {
        return CONSENT_STATES.PENDING;
      }

      const parsed = JSON.parse(rawValue);
      if (parsed?.decision === CONSENT_STATES.GRANTED) {
        return CONSENT_STATES.GRANTED;
      }
      if (parsed?.decision === CONSENT_STATES.DENIED) {
        return CONSENT_STATES.DENIED;
      }
      return CONSENT_STATES.PENDING;
    } catch {
      return CONSENT_STATES.PENDING;
    }
  }

  /**
   * Grava a decisao de consentimento no armazenamento local de forma resiliente.
   *
   * @param {'granted' | 'denied'} decision Escolha do usuario.
   * @returns {void}
   */
  persistDecision(decision) {
    if (!this.storage) {
      return;
    }

    try {
      this.storage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({
          decision,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Silencioso quando navegacao privada ou cota impede escrita em localStorage
    }
  }

  /**
   * Indica se metricas analiticas nao essenciais estao autorizadas no momento.
   *
   * @returns {boolean} `true` exclusivamente apos aceite explicito.
   */
  isAnalyticsAllowed() {
    return this.currentDecision === CONSENT_STATES.GRANTED;
  }

  /**
   * Configura o banner discreto, o botao de revogacao no rodape e restaura decisao salva.
   *
   * @returns {void}
   */
  init() {
    this.initializeDefaultConsentMode();

    if (this.root) {
      this.bannerElement = this.root.getElementById('lgpd-consent-bar');
      this.acceptButton = this.root.querySelector('[data-consent-accept]');
      this.denyButton = this.root.querySelector('[data-consent-deny]');

      this.acceptButton?.addEventListener('click', () => {
        this.acceptAnalytics();
      });

      this.denyButton?.addEventListener('click', () => {
        this.denyAnalytics();
      });

      for (const openBtn of this.root.querySelectorAll('[data-open-consent]')) {
        openBtn.addEventListener('click', () => {
          this.lastPreferencesTrigger = openBtn;
          this.openPreferences();
        });
      }

      this.root.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.bannerElement && !this.bannerElement.hidden) {
          this.bannerElement.hidden = true;
          this.restoreTriggerFocus();
        }
      });
    }

    const savedDecision = this.getStoredDecision();
    this.currentDecision = savedDecision;

    if (savedDecision === CONSENT_STATES.PENDING) {
      if (this.bannerElement) {
        this.bannerElement.hidden = false;
      }
      return;
    }

    if (this.bannerElement) {
      this.bannerElement.hidden = true;
    }
    this.syncVendorConsent(savedDecision);
    this.emitConsentChanged(savedDecision);
  }

  /**
   * Registra aceite explicito de metricas analiticas, oculta a barra e libera GA4/Clarity.
   *
   * @returns {void}
   */
  acceptAnalytics() {
    this.currentDecision = CONSENT_STATES.GRANTED;
    this.persistDecision(CONSENT_STATES.GRANTED);
    if (this.bannerElement) {
      this.bannerElement.hidden = true;
    }
    this.syncVendorConsent(CONSENT_STATES.GRANTED);
    this.emitConsentChanged(CONSENT_STATES.GRANTED);
    this.restoreTriggerFocus();
  }

  /**
   * Registra recusa ou revogacao de metricas analiticas, oculta a barra e bloqueia coleta.
   *
   * @returns {void}
   */
  denyAnalytics() {
    this.currentDecision = CONSENT_STATES.DENIED;
    this.persistDecision(CONSENT_STATES.DENIED);
    if (this.bannerElement) {
      this.bannerElement.hidden = true;
    }
    this.syncVendorConsent(CONSENT_STATES.DENIED);
    this.emitConsentChanged(CONSENT_STATES.DENIED);
    this.restoreTriggerFocus();
  }

  /**
   * Reabre a barra discreta de consentimento a partir do rodape para revisao/revogacao.
   *
   * @returns {void}
   */
  openPreferences() {
    if (!this.bannerElement) {
      return;
    }
    this.bannerElement.hidden = false;
    if (this.denyButton && typeof this.denyButton.focus === 'function') {
      this.denyButton.focus();
    } else if (this.acceptButton && typeof this.acceptButton.focus === 'function') {
      this.acceptButton.focus();
    }
  }

  /**
   * Devolve o foco ao botao de privacidade do rodape quando o painel foi reaberto por ele.
   *
   * @returns {void}
   */
  restoreTriggerFocus() {
    if (this.lastPreferencesTrigger && typeof this.lastPreferencesTrigger.focus === 'function') {
      this.lastPreferencesTrigger.focus();
      this.lastPreferencesTrigger = null;
    }
  }

  /**
   * Atualiza o estado do Google Consent Mode v2 e da Clarity Consent API.
   *
   * @param {'granted' | 'denied'} decision Decisao ativa do visitante.
   * @returns {void}
   */
  syncVendorConsent(decision) {
    if (!this.windowObj) {
      return;
    }

    const isGranted = decision === CONSENT_STATES.GRANTED;
    const analyticsState = isGranted ? 'granted' : 'denied';

    if (typeof this.windowObj.gtag === 'function') {
      this.windowObj.gtag('consent', 'update', {
        analytics_storage: analyticsState,
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    }

    if (typeof this.windowObj.clarity === 'function') {
      this.windowObj.clarity('consentv2', {
        analytics_Storage: analyticsState,
        ad_Storage: 'denied',
      });
      this.windowObj.clarity('consent', isGranted);
    }
  }

  /**
   * Publica a mudanca de consentimento no `EventBus` interno.
   *
   * @param {'pending' | 'granted' | 'denied'} decision Estado atualizado.
   * @returns {void}
   */
  emitConsentChanged(decision) {
    this.eventBus?.emit(APP_EVENTS.CONSENT_CHANGED, {
      decision,
      isAnalyticsAllowed: decision === CONSENT_STATES.GRANTED,
    });
  }
}
