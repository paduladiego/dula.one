/**
 * Servico OOP de telemetria não-bloqueante da `Dula.One` (GA4 + Microsoft Clarity).
 *
 * Responsabilidade: assinar eventos de dominio no `EventBus` (idioma, `?foco=`,
 * filtros, modal e diagnostico WhatsApp) e carregar os scripts de GA4 (`G-LZFS6811MH`)
 * e Microsoft Clarity (`xnmi1497iy`) exclusivamente apos consentimento LGPD e pintura
 * inicial (pos-LCP), mantendo zero cookies analiticos antes do aceite.
 */

import { APP_EVENTS } from '../core/EventBus.js';

/**
 * Orquestrador de medicao analitica orientada a eventos e privacidade.
 */
export class TelemetryService {
  /**
   * Inicializa o servico com IDs oficiais, gestor LGPD e barramento de eventos.
   *
   * @param {{
   *   ga4MeasurementId: string,
   *   clarityProjectId: string,
   *   consentManager: import('./ConsentManager.js').ConsentManager,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   eventBus: import('../core/EventBus.js').EventBus,
   *   documentObj?: Document | null,
   *   windowObj?: Window | null,
   *   scheduleIdle?: ((cb: () => void) => void) | null
   * }} dependencies Dependencias explicitas.
   */
  constructor({
    ga4MeasurementId,
    clarityProjectId,
    consentManager,
    i18nService,
    eventBus,
    documentObj = null,
    windowObj = null,
    scheduleIdle = null,
  }) {
    this.ga4MeasurementId = ga4MeasurementId;
    this.clarityProjectId = clarityProjectId;
    this.consentManager = consentManager;
    this.i18nService = i18nService;
    this.eventBus = eventBus;
    this.documentObj = documentObj ?? (typeof document !== 'undefined' ? document : null);
    this.windowObj = windowObj ?? (typeof window !== 'undefined' ? window : null);
    this.scheduleIdle = scheduleIdle;

    this.isVendorLoadScheduled = false;
    this.isGa4Loaded = false;
    this.isClarityLoaded = false;
  }

  /**
   * Conecta assinaturas do `EventBus` e agenda carga pos-LCP se ja houver aceite previo.
   *
   * @returns {void}
   */
  init() {
    this.subscribeToEvents();

    if (this.consentManager.isAnalyticsAllowed()) {
      this.scheduleVendorsLoad();
    }
  }

  /**
   * Assina eventos de consentimento, funil B2B, portfolio e alternancia de idioma.
   *
   * @returns {void}
   */
  subscribeToEvents() {
    if (!this.eventBus) {
      return;
    }

    this.eventBus.on(APP_EVENTS.CONSENT_CHANGED, (payload) => {
      if (payload?.isAnalyticsAllowed) {
        this.scheduleVendorsLoad();
      }
    });

    this.eventBus.on(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, (payload) => {
      const focusSlug = String(payload?.focusSlug || '');
      if (this.consentManager.isAnalyticsAllowed() && typeof this.windowObj?.clarity === 'function') {
        this.windowObj.clarity('set', 'focus_campaign', focusSlug);
      }
      this.trackEvent('quickwin_focus_applied', { focus_slug: focusSlug });
    });

    this.eventBus.on(APP_EVENTS.QUICKWIN_OFFER_SELECTED, (payload) => {
      this.trackEvent('quickwin_offer_selected', {
        offer_slug: String(payload?.offerSlug || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.QUICKWIN_URGENCY_SELECTED, (payload) => {
      this.trackEvent('quickwin_urgency_selected', {
        urgency_id: String(payload?.urgencyId || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.QUICKWIN_DIAGNOSTIC_SUBMITTED, (payload) => {
      this.trackEvent('quickwin_whatsapp_click', {
        offer_slug: String(payload?.offerSlug || ''),
        urgency_id: String(payload?.urgencyId || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.PORTFOLIO_FILTER_CHANGED, (payload) => {
      this.trackEvent('portfolio_filter', {
        category: String(payload?.category || 'all'),
      });
    });

    this.eventBus.on(APP_EVENTS.PORTFOLIO_SEARCH_CHANGED, (payload) => {
      // Privacidade: envia apenas sinalizacao booleana sem expor termos digitados pelo visitante
      this.trackEvent('portfolio_search', {
        has_query: Boolean(payload?.queryLength && Number(payload.queryLength) > 0),
      });
    });

    this.eventBus.on(APP_EVENTS.CASE_MODAL_OPENED, (payload) => {
      this.trackEvent('case_modal_open', {
        project_id: String(payload?.projectId || ''),
        category: String(payload?.category || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.LOCALE_CHANGED, (payload) => {
      this.trackEvent('locale_change', {
        target_locale: String(payload?.locale || this.i18nService.getLocale()),
        from_locale: String(payload?.fromLocale || this.i18nService.getLocale()),
      });
    });

    this.eventBus.on(APP_EVENTS.CTA_WHATSAPP_CLICKED, (payload) => {
      this.trackEvent('whatsapp_cta_click', {
        cta_key: String(payload?.ctaKey || ''),
        source_section: String(payload?.sourceSection || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.PROJECTS_BRIDGE_CLICKED, (payload) => {
      this.trackEvent('home_to_projects_click', {
        target_path: String(payload?.targetPath || ''),
        source_section: String(payload?.sourceSection || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.VISUAL_BRIDGE_CLICKED, (payload) => {
      this.trackEvent('bridge_to_visual_click', {
        target_path: String(payload?.targetPath || ''),
        source_section: String(payload?.sourceSection || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.VISUAL_FILTER_CHANGED, (payload) => {
      this.trackEvent('visual_filter', {
        stage: String(payload?.stage || 'all'),
      });
    });

    this.eventBus.on(APP_EVENTS.VISUAL_LIGHTBOX_OPENED, (payload) => {
      this.trackEvent('visual_lightbox_open', {
        item_id: String(payload?.itemId || ''),
        stage: String(payload?.stage || ''),
      });
    });

    this.eventBus.on(APP_EVENTS.VISUAL_MODE_CHANGED, (payload) => {
      this.trackEvent('visual_mode_change', {
        mode: String(payload?.mode || 'futuristic'),
        source: String(payload?.source || 'unknown'),
      });
    });
  }

  /**
   * Identifica se o contexto ativo pertence a Home (`home`), pagina funil (`funnel`), vitrine visual (`visual`), `not-found` ou `/projetos/` (`projects`).
   *
   * @returns {'home' | 'funnel' | 'visual' | 'not-found' | 'projects'} Classificacao normalizada da pagina ativa.
   */
  resolvePageKind() {
    const pageType = this.documentObj?.body?.dataset?.page;
    if (
      pageType === 'home' ||
      pageType === 'funnel' ||
      pageType === 'visual' ||
      pageType === 'not-found'
    ) {
      return pageType;
    }
    const pathname = String(this.windowObj?.location?.pathname || '/projetos/');
    if (/^\/comecar(?:\/|$)/i.test(pathname)) {
      return 'funnel';
    }
    if (/^\/visual(?:\/|$)/i.test(pathname)) {
      return 'visual';
    }
    if (/^\/(?:(?:en|es)\/)?(?:index\.html)?$/i.test(pathname)) {
      return 'home';
    }
    return 'projects';
  }

  /**
   * Agenda a injecao dos scripts analiticos somente apos a pintura critica inicial (pos-LCP).
   *
   * @returns {void}
   */
  scheduleVendorsLoad() {
    if (this.isVendorLoadScheduled && this.isGa4Loaded && this.isClarityLoaded) {
      return;
    }

    const executeLoad = () => {
      this.loadVendorsPostLcp();
    };

    if (typeof this.scheduleIdle === 'function') {
      this.isVendorLoadScheduled = true;
      this.scheduleIdle(executeLoad);
      return;
    }

    if (!this.windowObj) {
      return;
    }

    this.isVendorLoadScheduled = true;

    const queueIdle = () => {
      if (typeof this.windowObj.requestIdleCallback === 'function') {
        this.windowObj.requestIdleCallback(executeLoad, { timeout: 2500 });
      } else {
        this.windowObj.setTimeout(executeLoad, 1200);
      }
    };

    if (this.documentObj && this.documentObj.readyState !== 'complete') {
      this.windowObj.addEventListener('load', queueIdle, { once: true });
    } else {
      queueIdle();
    }
  }

  /**
   * Carrega GA4 e Microsoft Clarity apenas quando o consentimento permanece concedido.
   *
   * @returns {void}
   */
  loadVendorsPostLcp() {
    if (!this.consentManager.isAnalyticsAllowed() || !this.documentObj || !this.windowObj) {
      return;
    }

    this.loadGoogleAnalytics4();
    this.loadMicrosoftClarity();
  }

  /**
   * Injeta o script oficial da tag Google (`gtag.js`) de forma assincrona e idempotente.
   *
   * @returns {void}
   */
  loadGoogleAnalytics4() {
    if (this.isGa4Loaded || !this.ga4MeasurementId || !this.documentObj || !this.windowObj) {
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

    this.windowObj.gtag('js', new Date());
    this.windowObj.gtag('config', this.ga4MeasurementId, {
      anonymize_ip: true,
      page_locale: this.i18nService.getLocale(),
      page_kind: this.resolvePageKind(),
    });

    const scriptEl = this.documentObj.createElement('script');
    scriptEl.async = true;
    scriptEl.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(this.ga4MeasurementId)}`;
    (this.documentObj.head || this.documentObj.documentElement)?.appendChild(scriptEl);
    this.isGa4Loaded = true;
  }

  /**
   * Injeta o script oficial do Microsoft Clarity respeitando o sinal de consentimento.
   *
   * @returns {void}
   */
  loadMicrosoftClarity() {
    if (this.isClarityLoaded || !this.clarityProjectId || !this.documentObj || !this.windowObj) {
      return;
    }

    if (typeof this.windowObj.clarity !== 'function') {
      this.windowObj.clarity = function clarityStub() {
        (clarityStub.q = clarityStub.q || []).push(arguments);
      };
    }

    this.windowObj.clarity('consentv2', {
      analytics_Storage: 'granted',
      ad_Storage: 'denied',
    });
    this.windowObj.clarity('consent', true);
    this.windowObj.clarity('set', 'locale', this.i18nService.getLocale());
    this.windowObj.clarity('set', 'page_kind', this.resolvePageKind());

    const scriptEl = this.documentObj.createElement('script');
    scriptEl.async = true;
    scriptEl.src = `https://www.clarity.ms/tag/${encodeURIComponent(this.clarityProjectId)}`;
    (this.documentObj.head || this.documentObj.documentElement)?.appendChild(scriptEl);
    this.isClarityLoaded = true;
  }

  /**
   * Envia um evento analitico enriquecido com o idioma ativo exclusivamente sob aceite LGPD.
   *
   * @param {string} eventName Nome canonico do evento GA4/Clarity.
   * @param {Record<string, unknown>} [params={}] Atributos contextuais seguros do evento.
   * @returns {void}
   */
  trackEvent(eventName, params = {}) {
    if (!this.consentManager.isAnalyticsAllowed() || !this.windowObj) {
      return;
    }

    const pageKind = this.resolvePageKind();
    const enrichedParams = {
      ...params,
      locale: this.i18nService.getLocale(),
      page_kind: pageKind,
      page_path: this.windowObj.location?.pathname || (pageKind === 'home' ? '/' : '/projetos/'),
    };

    if (typeof this.windowObj.gtag === 'function') {
      this.windowObj.gtag('event', eventName, enrichedParams);
    }

    if (typeof this.windowObj.clarity === 'function') {
      this.windowObj.clarity('event', eventName);
    }
  }
}
