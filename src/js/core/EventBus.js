/**
 * Barramento de eventos interno desacoplado da aplicacao `Dula.One`.
 *
 * Responsabilidade: permitir publicacao e assinatura de eventos de dominio
 * e interface (filtros, modal, funil rapido e idioma) sem acoplamento direto
 * entre modulos consumidores como telemetria e apresentacao.
 */

/**
 * Mapa imutavel de eventos oficiais emitidos pela aplicacao.
 */
export const APP_EVENTS = Object.freeze({
  PORTFOLIO_FILTER_CHANGED: 'portfolio:filter-changed',
  PORTFOLIO_SEARCH_CHANGED: 'portfolio:search-changed',
  CASE_MODAL_OPENED: 'case-modal:opened',
  CASE_MODAL_CLOSED: 'case-modal:closed',
  QUICKWIN_OFFER_SELECTED: 'quickwin:offer-selected',
  QUICKWIN_URGENCY_SELECTED: 'quickwin:urgency-selected',
  QUICKWIN_DIAGNOSTIC_SUBMITTED: 'quickwin:diagnostic-submitted',
  QUICKWIN_FOCUS_APPLIED: 'quickwin:focus-applied',
  LOCALE_CHANGED: 'i18n:locale-changed',
  CONSENT_CHANGED: 'privacy:consent-changed',
  CTA_WHATSAPP_CLICKED: 'cta:whatsapp-clicked',
  PROJECTS_BRIDGE_CLICKED: 'navigation:projects-bridge-clicked',
  VISUAL_BRIDGE_CLICKED: 'navigation:visual-bridge-clicked',
  VISUAL_FILTER_CHANGED: 'visual:filter-changed',
  VISUAL_LIGHTBOX_OPENED: 'visual-lightbox:opened',
  VISUAL_LIGHTBOX_CLOSED: 'visual-lightbox:closed',
  VISUAL_MODE_CHANGED: 'ui:visual-mode-changed',
});

/**
 * Gerenciador simples de eventos publish/subscribe em memoria.
 */
export class EventBus {
  /**
   * Inicializa o registro interno de ouvintes por nome de evento.
   */
  constructor() {
    /** @type {Map<string, Set<(payload?: unknown) => void>>} */
    this.listenersByEvent = new Map();
  }

  /**
   * Registra um ouvinte para um evento especifico e devolve funcao de cancelamento.
   *
   * @param {string} eventName Nome canonico do evento (preferencialmente de `APP_EVENTS`).
   * @param {(payload?: unknown) => void} handler Funcao executada quando o evento ocorre.
   * @returns {() => void} Funcao para cancelar a assinatura com seguranca.
   */
  on(eventName, handler) {
    if (typeof eventName !== 'string' || !eventName || typeof handler !== 'function') {
      return () => {};
    }

    let listeners = this.listenersByEvent.get(eventName);
    if (!listeners) {
      listeners = new Set();
      this.listenersByEvent.set(eventName, listeners);
    }
    listeners.add(handler);

    return () => {
      this.off(eventName, handler);
    };
  }

  /**
   * Remove um ouvinte previamente registrado para o evento informado.
   *
   * @param {string} eventName Nome do evento.
   * @param {(payload?: unknown) => void} handler Referencia original da funcao.
   * @returns {void}
   */
  off(eventName, handler) {
    const listeners = this.listenersByEvent.get(eventName);
    if (!listeners) {
      return;
    }
    listeners.delete(handler);
    if (listeners.size === 0) {
      this.listenersByEvent.delete(eventName);
    }
  }

  /**
   * Dispara um evento para todos os ouvintes inscritos no momento da emissao.
   *
   * @param {string} eventName Nome do evento disparado.
   * @param {unknown} [payload] Dados contextuais somente leitura do evento.
   * @returns {void}
   */
  emit(eventName, payload) {
    const listeners = this.listenersByEvent.get(eventName);
    if (!listeners || listeners.size === 0) {
      return;
    }

    for (const handler of [...listeners]) {
      handler(payload);
    }
  }

  /**
   * Remove todas as assinaturas ativas do barramento.
   *
   * @returns {void}
   */
  clear() {
    this.listenersByEvent.clear();
  }
}
