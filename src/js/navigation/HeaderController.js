/**
 * Controlador OOP da barra de navegacao, menu movel acessivel e seletor `PT | EN | ES`.
 *
 * Responsabilidade: gerenciar abertura/fechamento do menu em telas menores (`<= 960px`),
 * controle ARIA e atualizacao dos links do seletor de idiomas preservando `?foco=...`
 * e `?categoria=...` entre as rotas `/projetos/`, `/projetos/en/` e `/projetos/es/`.
 */

import { APP_EVENTS } from '../core/EventBus.js';
import { I18nService } from '../i18n/I18nService.js';

/**
 * Resolve o identificador semantico da secao de origem de um clique para telemetria.
 *
 * @param {Element | null} element Elemento acionado pelo usuario.
 * @returns {string} ID da secao, landmark (`header`/`footer`/`aside`) ou `page`.
 */
function resolveSectionContext(element) {
  const sectionEl = element?.closest?.('section[id]');
  if (sectionEl?.getAttribute) {
    return sectionEl.getAttribute('id') || 'section';
  }
  const landmarkEl = element?.closest?.('header, footer, aside');
  if (landmarkEl?.tagName) {
    return landmarkEl.tagName.toLowerCase();
  }
  return 'page';
}

/**
 * Controlador de navegacao responsiva e alternancia de idiomas do cabecalho.
 */
export class HeaderController {
  /**
   * Inicializa o controlador com botoes, menu e servicos opcionais de idioma/eventos.
   *
   * @param {{
   *   toggleButton: HTMLElement | null,
   *   navMenu: HTMLElement | null,
   *   i18nService?: I18nService | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document,
   *   locationObj?: Location
   * }} dependencies Elementos de controle da navegacao.
   */
  constructor({
    toggleButton,
    navMenu,
    i18nService = null,
    eventBus = null,
    root = document,
    locationObj = window.location,
  }) {
    this.toggleButton = toggleButton;
    this.navMenu = navMenu;
    this.i18nService = i18nService;
    this.eventBus = eventBus;
    this.root = root;
    this.locationObj = locationObj;
    this.activeFocusSlug = null;
  }

  /**
   * Ativa menu movel acessivel e sincroniza links do seletor `PT | EN | ES`.
   *
   * @returns {void}
   */
  init() {
    this.initMobileNavigation();
    this.syncLanguageLinks();
    this.initInteractionTracking();

    this.eventBus?.on(APP_EVENTS.QUICKWIN_OFFER_SELECTED, (payload) => {
      if (payload && typeof payload === 'object' && 'offerSlug' in payload) {
        this.activeFocusSlug = String(payload.offerSlug || '');
        this.syncLanguageLinks(this.activeFocusSlug);
      }
    });

    this.eventBus?.on(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, (payload) => {
      if (payload && typeof payload === 'object' && 'focusSlug' in payload) {
        this.activeFocusSlug = String(payload.focusSlug || '');
        this.syncLanguageLinks(this.activeFocusSlug);
      }
    });
  }

  /**
   * Configura o comportamento responsivo e teclado (`Escape`) do menu movel.
   *
   * @returns {void}
   */
  initMobileNavigation() {
    if (!this.toggleButton || !this.navMenu) {
      return;
    }

    const desktopQuery = window.matchMedia('(min-width: 961px)');

    const syncMenuByViewport = () => {
      if (desktopQuery.matches) {
        this.navMenu.hidden = false;
        this.toggleButton.setAttribute('aria-expanded', 'false');
      } else if (this.toggleButton.getAttribute('aria-expanded') !== 'true') {
        this.navMenu.hidden = true;
      }
    };

    syncMenuByViewport();
    desktopQuery.addEventListener('change', syncMenuByViewport);

    this.toggleButton.addEventListener('click', () => {
      const isExpanded = this.toggleButton.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;
      this.toggleButton.setAttribute('aria-expanded', String(nextState));
      this.navMenu.hidden = !nextState;
    });

    this.navMenu.addEventListener('click', (event) => {
      if (
        !desktopQuery.matches &&
        event.target instanceof HTMLElement &&
        event.target.closest('a')
      ) {
        this.closeMobileMenu();
      }
    });

    this.root.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        !desktopQuery.matches &&
        this.toggleButton.getAttribute('aria-expanded') === 'true'
      ) {
        this.closeMobileMenu();
        this.toggleButton.focus();
      }
    });
  }

  /**
   * Atualiza os links `[data-lang-switch]` com rotas equivalentes e `?foco=` preservado.
   *
   * @param {string | null} [overrideFocusSlug=null] Foco ativo opcional selecionado na sessao.
   * @returns {void}
   */
  syncLanguageLinks(overrideFocusSlug = this.activeFocusSlug) {
    const activeLocale =
      this.i18nService?.getLocale() || I18nService.resolveLocaleFromPath(this.locationObj?.pathname);

    for (const langLink of this.root.querySelectorAll('[data-lang-switch]')) {
      const targetLocale = langLink.getAttribute('data-lang-switch');
      if (!targetLocale) {
        continue;
      }

      langLink.href = I18nService.buildLocaleHref(targetLocale, this.locationObj, overrideFocusSlug);
      if (targetLocale === activeLocale) {
        langLink.setAttribute('aria-current', 'true');
      } else {
        langLink.removeAttribute('aria-current');
      }
    }
  }

  /**
   * Recolhe o menu movel e atualiza o estado ARIA.
   *
   * @returns {void}
   */
  closeMobileMenu() {
    if (!this.toggleButton || !this.navMenu) {
      return;
    }
    this.toggleButton.setAttribute('aria-expanded', 'false');
    this.navMenu.hidden = true;
  }

  /**
   * Emite eventos desacoplados no `EventBus` ao alternar idioma (`PT | EN | ES`),
   * cruzar da Home para `/projetos/` (`data-projects-link`) ou clicar em CTAs de WhatsApp.
   *
   * @returns {void}
   */
  initInteractionTracking() {
    if (!this.eventBus || typeof this.root?.addEventListener !== 'function') {
      return;
    }

    this.root.addEventListener('click', (event) => {
      const target = event?.target;
      if (!target || typeof target.closest !== 'function') {
        return;
      }

      const langLink = target.closest('[data-lang-switch]');
      if (langLink) {
        this.eventBus.emit(APP_EVENTS.LOCALE_CHANGED, {
          locale: langLink.getAttribute('data-lang-switch') || '',
          fromLocale: this.i18nService?.getLocale() || 'pt-BR',
        });
      }

      const projectsBridge = target.closest('[data-projects-link]');
      if (projectsBridge) {
        this.eventBus.emit(APP_EVENTS.PROJECTS_BRIDGE_CLICKED, {
          targetPath: projectsBridge.getAttribute('href') || '',
          sourceSection: resolveSectionContext(projectsBridge),
        });
      }

      const whatsappCta = target.closest('[data-i18n-wa]');
      if (whatsappCta && !whatsappCta.closest('[data-diagnostic-whatsapp]')) {
        this.eventBus.emit(APP_EVENTS.CTA_WHATSAPP_CLICKED, {
          ctaKey: whatsappCta.getAttribute('data-i18n-wa') || '',
          sourceSection: resolveSectionContext(whatsappCta),
        });
      }
    });
  }
}
